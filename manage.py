"""Local developer commands for Summit Supply."""

import argparse
import subprocess

from scripts.setup import check, database, setup
from scripts.start import start
from scripts.test import test


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = {
        "check": check,
        "start": start,
        "test": test,
        "setup": setup,
        "inspect": lambda: database("inspect"),
        "reset": lambda: database("reset"),
    }
    parser.add_argument("command", choices=commands)
    args = parser.parse_args()
    try:
        commands[args.command]()
    except (OSError, RuntimeError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"{args.command} failed: {error}\n")


if __name__ == "__main__":
    main()
