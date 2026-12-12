"""Start the two independent services and Vite on loopback only."""

import shutil
import socket
import subprocess
import time

from scripts.setup import PYTHON, ROOT, WEB


def check_ports(ports):
    for port in ports:
        with socket.socket() as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind(("127.0.0.1", port))
            except OSError as exc:
                raise RuntimeError(
                    f"Cannot start on port {port}. Close the conflicting service."
                ) from exc


def start():
    check_ports([8001, 8002, 5173])
    processes = []
    try:
        for name, port in (("inventory", 8001), ("orders", 8002)):
            processes.append(
                subprocess.Popen(
                    [
                        PYTHON,
                        "-m",
                        "uvicorn",
                        f"services.{name}.main:app",
                        "--port",
                        str(port),
                        "--no-access-log",
                    ],
                    cwd=ROOT,
                )
            )
        processes.append(
            subprocess.Popen(
                [shutil.which("node"), "node_modules/vite/bin/vite.js", "--host", "127.0.0.1"],
                cwd=WEB,
            )
        )
        while True:
            for process in processes:
                if process.poll() is not None:
                    raise RuntimeError("A service stopped. Review its startup output above.")
            time.sleep(0.3)
    except KeyboardInterrupt:
        print("Stopping local services.")
    finally:
        for process in processes:
            if process.poll() is None:
                process.terminate()
        for process in processes:
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()
