#!/usr/bin/env python3
"""
Simple HTTP server for the Slack Vision demo.
Opens the app automatically in your browser.
"""

import http.server
import socketserver
import webbrowser
import os
import sys
from pathlib import Path

# Configuration
PORT = 54321
DIRECTORY = Path(__file__).parent / "dist"

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIRECTORY), **kwargs)

    def end_headers(self):
        # Add CORS headers for local development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

def find_free_port(start_port):
    """Find a free port starting from start_port"""
    port = start_port
    while port < start_port + 100:
        try:
            with socketserver.TCPServer(("", port), None) as s:
                return port
        except OSError:
            port += 1
    return None

def main():
    # Change to dist directory
    if not DIRECTORY.exists():
        print(f"❌ Error: {DIRECTORY} does not exist!")
        print("   Run 'npm run build:preview' first")
        sys.exit(1)

    # Find a free port
    port = find_free_port(PORT)
    if port is None:
        print(f"❌ Could not find a free port between {PORT} and {PORT + 100}")
        sys.exit(1)

    # Start server
    try:
        with socketserver.TCPServer(("", port), MyHTTPRequestHandler) as httpd:
            url = f"http://localhost:{port}"
            print(f"\n🚀 Slack Vision Demo Server Starting...")
            print(f"   URL: {url}")
            print(f"   Directory: {DIRECTORY}")
            print(f"\n✅ Server is running!")
            print(f"   Opening browser automatically...")
            print(f"\n   Press Ctrl+C to stop the server\n")

            # Open browser
            webbrowser.open(url)

            # Serve forever
            httpd.serve_forever()
    except PermissionError:
        print(f"\n❌ Permission denied on port {port}")
        print("   Your system is blocking network access.")
        print("\n   Please open this file directly in your browser:")
        print(f"   {DIRECTORY / 'index.html'}")
        sys.exit(1)
    except KeyboardInterrupt:
        print("\n\n👋 Server stopped. Goodbye!")
        sys.exit(0)

if __name__ == "__main__":
    main()
