#!/usr/bin/env python3

import argparse
import http.server
import mimetypes
import socket
import threading
import webbrowser
from pathlib import Path
from functools import partial

# Register additional MIME types
mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("text/javascript", ".mjs")
mimetypes.add_type("application/json", ".json")
mimetypes.add_type("image/svg+xml", ".svg")

# Serve files from the directory containing this script
ROOT = Path(__file__).resolve().parent


class LocalhostHandler(http.server.SimpleHTTPRequestHandler):

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        super().end_headers()

    def log_message(self, format, *args):
        print(f"[YEdit] {self.address_string()} - {format % args}")


def find_available_port(start_port):
    for port in range(start_port, start_port + 100):
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
                sock.bind(("127.0.0.1", port))
                return port
        except OSError:
            continue

    raise RuntimeError("Could not find an available port.")


def main():
    parser = argparse.ArgumentParser(
        description="Python localhost hoster for YEdit."
    )

    parser.add_argument(
        "--port",
        type=int,
        default=8000,
        help="Starting port (default: 8000)"
    )

    parser.add_argument(
        "--no-browser",
        action="store_true",
        help="Do not automatically open the browser"
    )

    args = parser.parse_args()

    port = find_available_port(args.port)

    handler = LocalhostHandler

    try:
        server = http.server.ThreadingHTTPServer(
            ("127.0.0.1", port),
            handler
        )
    except OSError as error:
        print(f"Server error: {error}")
        return

    url = f"http://127.0.0.1:{port}/"

    print("=" * 50)
    print("             YEDIT LOCALHOST HOSTER")
    print("=" * 50)
    print(f"Directory : {ROOT}")
    print(f"Address   : {url}")
    print("Status    : Running")
    print("=" * 50)
    print("Press Ctrl+C to stop the server.\n")

    if not args.no_browser:
        threading.Timer(
            1,
            lambda: webbrowser.open(url)
        ).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping YEdit localhost hoster...")
    finally:
        server.shutdown()
        server.server_close()
        print("Server stopped.")


if __name__ == "__main__":
    main()
