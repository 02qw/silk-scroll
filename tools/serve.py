#!/usr/bin/env python3
"""本地预览：始终 no-store，避免改完代码后浏览器还在跑旧 story.js。

用法：
    python tools/serve.py            # 默认 8766
    python tools/serve.py 8080
"""
from __future__ import annotations

import functools
import http.server
import os
import socketserver
import sys


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".webp": "image/webp",
        ".ogg": "audio/ogg",
        ".mp3": "audio/mpeg",
        ".woff2": "font/woff2",
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist")
    handler = functools.partial(Handler, directory=root)
    with socketserver.ThreadingTCPServer(("127.0.0.1", port), handler) as httpd:
        print(f"寻佛西行 · http://127.0.0.1:{port}  (no-store)")
        httpd.serve_forever()


if __name__ == "__main__":
    main()
