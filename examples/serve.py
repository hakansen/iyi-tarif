from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

ROOT = Path(__file__).parent
SPEC_PATH = ROOT / "openapi.json"
DOCS_PATH = ROOT / "docs.html"


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path in ("/", "/docs"):
            self._send(DOCS_PATH.read_bytes(), "text/html; charset=utf-8")
        elif self.path == "/openapi.json":
            self._send(SPEC_PATH.read_bytes(), "application/json; charset=utf-8")
        else:
            self.send_response(404)
            self.end_headers()

    def _send(self, body: bytes, content_type: str):
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    addr = ("127.0.0.1", 8080)
    print(f"Serving Tarif docs at http://{addr[0]}:{addr[1]}/docs")
    HTTPServer(addr, Handler).serve_forever()
