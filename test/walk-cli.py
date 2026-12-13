"""Run all walk checks under one deadline, including npm and Chromium."""

import argparse
import os
from pathlib import Path
import sys


LIMITS = {"smoke": 900, "doors": 1200, "full": 2700}


def main():
    parser = argparse.ArgumentParser(
        prog="npm run test:walk --", description=__doc__, allow_abbrev=False,
        epilog="Setup on Linux/WSL2: npm ci && npx playwright install chromium")
    parser.add_argument("--suite", choices=LIMITS, default="smoke",
                        help="smoke (default), doors or full; doors and full include CPU ray checks")
    parser.add_argument("--device", choices=["mobile", "desktop", "both"], default="mobile",
                        help="browser profile (default: mobile)")
    parser.add_argument("--out", metavar="DIR", help="results.json and PNGs (default: fresh temp directory)")
    parser.add_argument("--timeout", metavar="SECONDS", type=float,
                        help="total limit (default: 900/1200/2700 by suite; doubled for both)")
    parser.add_argument("--skip-unit", action="store_true", help="skip npm test, still rebuild")
    args = parser.parse_args()
    timeout = args.timeout
    if timeout is None:
        timeout = LIMITS[args.suite] * (2 if args.device == "both" else 1)

    worker = ["--suite", args.suite, "--device", args.device]
    if args.out is not None:
        if not args.out.strip():
            parser.error("--out requires a directory")
        worker.extend(["--out", str(Path(args.out).absolute())])

    # The shell sees user values only as positional arguments. Both execs keep
    # SIGINT/SIGTERM flowing from npm to the supervisor and on to the worker.
    stages = [] if args.skip_unit else ["npm test"]
    if args.suite in ("doors", "full"):
        stages.append("node test/doors.mjs")
    stages.append("npm run build")
    stages.append("""node -e '
  const { chromium } = require("playwright");
  if (!require("node:fs").existsSync(chromium.executablePath())) {
    console.error("Chromium mangler. Kør: npx playwright install chromium");
    process.exit(1);
  }
'""")
    stages.append('FOLKETINGET_WALK_SUPERVISED=1 exec node test/walk.mjs "$@"')
    os.execv(sys.executable, [
        sys.executable, "test/run.py", "--timeout", str(timeout), "--",
        "sh", "-ec", "\n".join(stages), "test:walk", *worker,
    ])


if __name__ == "__main__":
    main()
