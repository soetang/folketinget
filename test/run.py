#!/usr/bin/env python3
"""Run one QA command in a fresh session and reap its entire process tree.

Requires Python 3.9+ and Linux 5.4+ (including WSL2) with procfs, pidfds and
child subreapers enabled. No packages or elevated privileges are needed.
Example: python3 test/run.py --timeout 120 -- node test/verify.mjs

Inherits cwd, environment and stdio. The command's exit ends the test, even
if it left detached children running. On timeout or interruption the command
gets SIGTERM (SIGINT for Ctrl-C) and up to one second to exit. Survivors
are killed and reaped.
Exit: command status, 128+signal, 124 timeout, 125 supervisor error,
126 cannot execute, 127 not found, 2 usage error. Run as a standalone CLI.
"""

import argparse
import ctypes
import os
from pathlib import Path
import signal
import subprocess
import sys
import time

CHILDREN = Path("/proc/thread-self/children")
PR_SET_CHILD_SUBREAPER = 36
WALL = 0x40000000  # Linux __WALL: also wait for clone children.
REQUIRES = "Python 3.9+ on Linux 5.4+ (WSL2 OK) with procfs, pidfds and child subreapers"


def prepare():
    if sys.platform != "linux" or sys.version_info < (3, 9):
        raise RuntimeError("unsupported platform or Python version")
    if not (hasattr(os, "P_PIDFD") and hasattr(os, "pidfd_open")
            and hasattr(signal, "pidfd_send_signal")):
        raise RuntimeError("missing Python pidfd support")
    # Fail before spawning if the kernel or sandbox lacks the necessary APIs.
    if CHILDREN.read_text().strip() or len(os.listdir("/proc/self/task")) != 1:
        raise RuntimeError("run as a dedicated single-threaded supervisor")
    fd = os.pidfd_open(os.getpid())
    try:
        signal.pidfd_send_signal(fd, 0)  # Permission check only.
        try:
            os.waitid(os.P_PIDFD, fd, os.WEXITED | os.WNOHANG | WALL)
        except ChildProcessError:
            pass  # Expected: this process is not its own child.
    finally:
        os.close(fd)
    libc = ctypes.CDLL(None, use_errno=True)
    if libc.prctl(PR_SET_CHILD_SUBREAPER, 1, 0, 0, 0) != 0:
        err = ctypes.get_errno()
        raise OSError(err, os.strerror(err), "PR_SET_CHILD_SUBREAPER")
    signal.signal(signal.SIGCHLD, signal.SIG_DFL)


def signal_child(pid, sig):
    try:
        fd = os.pidfd_open(pid)
        try:
            # Verify parentage on the exact handle used for the signal.
            flags = os.WEXITED | os.WNOHANG | os.WNOWAIT | WALL
            if os.waitid(os.P_PIDFD, fd, flags) is None:
                signal.pidfd_send_signal(fd, sig)
        finally:
            os.close(fd)
    except (ProcessLookupError, ChildProcessError):
        pass  # Gone or not our child.


def reap_tree():
    # Each parent exit brings the next layer here, even across double forks
    # and setsid(). Only ECHILD proves completion, not an empty proc snapshot.
    while True:
        try:
            pid, _ = os.waitpid(-1, os.WNOHANG | WALL)
        except ChildProcessError:
            return
        if pid:
            continue
        for child in CHILDREN.read_text().split():
            signal_child(int(child), signal.SIGKILL)
        time.sleep(0.005)


def supervise(argv, timeout):
    stop = (signal.SIGALRM, signal.SIGINT, signal.SIGTERM, signal.SIGHUP, signal.SIGQUIT)

    def interrupt(sig, frame):
        signal.pthread_sigmask(signal.SIG_BLOCK, stop)
        raise SystemExit(124 if sig == signal.SIGALRM else 128 + sig)

    for sig in stop:
        signal.signal(sig, interrupt)
    signal.pthread_sigmask(signal.SIG_UNBLOCK, stop)
    proc = None
    try:
        signal.setitimer(signal.ITIMER_REAL, timeout)
        try:
            proc = subprocess.Popen(argv, start_new_session=True)
        except OSError as exc:
            print(f"run.py: {exc}", file=sys.stderr)
            return 127 if isinstance(exc, FileNotFoundError) else 126
        status = proc.wait()
        return status if status >= 0 else 128 - status
    except SystemExit as exc:
        if proc is not None and proc.returncode is None:
            sig = signal.SIGINT if exc.code == 128 + signal.SIGINT else signal.SIGTERM
            signal_child(proc.pid, sig)
            try:
                proc.wait(timeout=1)
            except subprocess.TimeoutExpired:
                pass  # The final sweep also handles an uncooperative leader.
        raise
    finally:
        try:
            signal.pthread_sigmask(signal.SIG_BLOCK, stop)
            signal.setitimer(signal.ITIMER_REAL, 0)
        finally:
            reap_tree()
            if proc is not None and proc.returncode is None:
                proc.poll()  # Synchronize Popen after a raw waitpid on interruption.


def main():
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("-t", "--timeout", type=float, default=60, metavar="SECONDS",
                        help="wall time in seconds (default 60, max 86400)")
    parser.add_argument("argv", nargs=argparse.REMAINDER, help="-- PROGRAM [ARG ...]")
    args = parser.parse_args()
    argv = args.argv[1:] if args.argv[:1] == ["--"] else args.argv
    if not argv or not 0 < args.timeout <= 86400:
        parser.error("provide a command and a timeout in (0, 86400] seconds")

    try:
        prepare()
    except (OSError, RuntimeError, AttributeError) as exc:
        print(f"run.py: requires {REQUIRES}: {exc}", file=sys.stderr)
        return 125
    try:
        return supervise(argv, args.timeout)
    except OSError as exc:
        print(f"run.py: supervision failed: {exc}", file=sys.stderr)
        return 125


if __name__ == "__main__":
    sys.exit(main())
