#!/usr/bin/env python3
"""Serialize one browser job per user across project copies on Linux/WSL2."""
import fcntl
import os
import sys

import run


def main():
    # Ignore per-worker TMPDIR. Never unlink the lock: waiters must all see
    # the same inode, and the kernel releases it even on supervisor exit.
    path = f"/tmp/folketinget-browser-{os.getuid()}.lock"
    fd = os.open(path, os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
    try:
        try:
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("Browser job already running; retry after it finishes.", file=sys.stderr)
            return 75
        os.environ["FOLKETINGET_BROWSER_PARENT"] = str(os.getpid())
        # Keep the lock until the supervisor has reaped even detached children.
        return run.main()
    finally:
        os.close(fd)


if __name__ == "__main__":
    sys.exit(main())
