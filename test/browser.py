#!/usr/bin/env python3
"""Bound browser jobs across project copies for the same Linux/WSL2 user."""
from contextlib import ExitStack
import fcntl
import os
import sys

import run


def lock(stack, suffix, mode):
    # Ignore per-worker TMPDIR. Never unlink locks: every checkout must see
    # the same inodes, released by the kernel on supervisor exit.
    path = f"/tmp/folketinget-browser-{os.getuid()}{suffix}.lock"
    fd = os.open(path, os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
    stack.callback(os.close, fd)
    try:
        fcntl.flock(fd, mode | fcntl.LOCK_NB)
        return True
    except BlockingIOError:
        return False


def reserve(stack, slots):
    # Exclusive by default, including older copies using the original lock.
    # Shared jobs take the same gate plus exactly one numbered slot.
    if slots == 1:
        return lock(stack, "", fcntl.LOCK_EX)
    return lock(stack, "", fcntl.LOCK_SH) and any(
        lock(stack, f"-{i}", fcntl.LOCK_EX) for i in range(slots))


def main():
    value = os.environ.get("FOLKETINGET_BROWSER_SLOTS", "1")
    if value not in ("1", "2", "3", "4", "5"):
        print("FOLKETINGET_BROWSER_SLOTS must be 1 through 5", file=sys.stderr)
        return 2
    with ExitStack() as stack:
        if not reserve(stack, int(value)):
            print("Browser capacity busy; defer this job.", file=sys.stderr)
            return 75
        os.environ["FOLKETINGET_BROWSER_PARENT"] = str(os.getpid())
        # Keep the reservation until even detached children have been reaped.
        return run.main()


if __name__ == "__main__":
    sys.exit(main())
