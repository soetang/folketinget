#!/usr/bin/env python3
"""Smoke-test the adjacent run.py: python3 test/test_run.py (Linux/WSL2)."""

import os
from pathlib import Path
import subprocess
import sys
import unittest

RUNNER = Path(__file__).with_name("run.py")

# Every sleeper also expires independently. Only the test leader keeps stdio.
DUMMY = r"""
import os
import signal
import sys
import time

mode, literal, separator = sys.argv[1:]
assert literal == "one argument" and separator == "--"
assert os.getsid(0) == os.getpid()

# Leave one exited child for the supervisor to reap.
expired = os.fork()
if not expired:
    os._exit(0)
os.waitid(os.P_PID, expired, os.WEXITED | os.WNOWAIT)

# Keep an intermediate child alive with a detached grandchild. Wait for
# setsid() to complete before exiting, so this cannot pass by winning a race.
read_fd, write_fd = os.pipe()
child = os.fork()
if not child:
    os.close(read_fd)
    os.close(1)
    os.close(2)
    if not os.fork():
        os.setsid()
        os.write(write_fd, str(os.getpid()).encode())
    os.close(write_fd)
    time.sleep(6)
    os._exit(0)
os.close(write_fd)
grandchild = int(os.read(read_fd, 64))
os.close(read_fd)
print(os.getpid(), expired, child, grandchild, flush=True)
if mode == "exception":
    raise RuntimeError("controlled failure")
if mode == "timeout":
    # Acknowledge the graceful stop but force escalation.
    signal.signal(signal.SIGTERM, lambda *_: print("TERM", file=sys.stderr, flush=True))
    time.sleep(6)
"""


class CleanupTest(unittest.TestCase):
    def check_tree(self, mode, expected):
        result = subprocess.run(
            [sys.executable, str(RUNNER), "--timeout", "2", "--",
             sys.executable, "-c", DUMMY, mode, "one argument", "--"],
            capture_output=True, text=True, timeout=10)
        self.assertEqual(result.returncode, expected, result.stderr)
        if mode == "exception":
            self.assertIn("RuntimeError: controlled failure", result.stderr)
        if mode == "timeout":
            self.assertIn("TERM", result.stderr)
        pids = [int(value) for value in result.stdout.split()]
        self.assertEqual(len(set(pids)), 4, result.stderr)
        # A zombie still has a proc entry. Check immediately, without retries.
        remaining = [pid for pid in pids if os.path.exists(f"/proc/{pid}")]
        self.assertEqual(remaining, [], f"unreaped processes after {mode}")

    def test_success(self):
        self.check_tree("success", 0)

    def test_exception(self):
        self.check_tree("exception", 1)

    def test_timeout(self):
        self.check_tree("timeout", 124)


if __name__ == "__main__":
    unittest.main()
