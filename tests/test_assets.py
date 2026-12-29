"""Validate all relative resource URLs and exercise them under a project subpath."""
from pathlib import Path
from urllib.parse import urlsplit, urljoin
from urllib.request import urlopen, Request
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import re

root = Path(__file__).resolve().parents[1]
public = root / "public"
refs = []
for path in public.rglob("*"):
    if not path.is_file() or path.suffix not in (".html", ".js", ".css"):
        continue
    text = path.read_text(encoding="utf-8")
    assert "data:image/" not in text and "data:audio/" not in text
    # In CSS, relative URLs are relative to the stylesheet itself.
    if path.suffix == ".css":
        values = re.findall(r'url\(["\']?([^)"\']+)["\']?\)', text)
        origin = path.relative_to(root).as_posix()
    else:
        values = re.findall(r'["\'](\./(?:assets|css|js|cards)/[^"\']+)["\']', text)
        # HTML and asset strings used by JS resolve against the document.
        origin = "public/index.html"
    for value in values:
        clean = urlsplit(value).path
        target = ((root / origin).parent / clean).resolve()
        assert target.is_relative_to(public), (path, value)
        assert target.is_file() and target.stat().st_size, (path, value)
        refs.append((origin, value))
assert len(refs) >= 12, refs

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=root.parent))
Thread(target=server.serve_forever, daemon=True).start()
try:
    base = f"http://127.0.0.1:{server.server_port}/{root.name}/"
    for origin, value in refs:
        url = urljoin(urljoin(base, origin), value)
        with urlopen(Request(url, method="HEAD"), timeout=5) as response:
            assert response.status == 200 and int(response.headers["Content-Length"]) > 0, url
    print(f"PASS: {len(refs)} relative URLs respond under a project subpath")
finally:
    server.shutdown()
    server.server_close()
