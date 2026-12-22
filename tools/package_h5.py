"""Build and check a portable ZIP with forward slashes and index.html at its root."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import re

base = Path(__file__).resolve().parent.parent
dist = base / "dist"
target = base / "release" / "咕噜镇的奇妙修理铺-六章主线-H5.zip"
target.parent.mkdir(exist_ok=True)
html = (dist / "index.html").read_text(encoding="utf-8")
references = set(re.findall(r'(?:src|href)="\./([^"]+)"', html))
assert references and any(f.endswith(".js") for f in references)
assets = {"index.html", "third-party.txt"} | references
assets.update(f"art/{name}.webp" for name in (
    "mobile", "hero", "items", "clock", "tallClock", "treats",
    "bakery", "tallBakery", "station", "tallStation", "feast",
    "factory", "tallFactory", "library", "tallLibrary",
    "atelier", "tallAtelier", "relics", "homecoming"
))
for path in assets:
    assert not path.startswith("/") and ".." not in path
    assert (dist / path).stat().st_size
with ZipFile(target, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
    for path in sorted(assets):
        archive.write(dist / path, path)
with ZipFile(target) as archive:
    assert archive.testzip() is None
    assert set(archive.namelist()) == assets
    for path in assets:
        assert archive.read(path) == (dist / path).read_bytes()
print(f"H5 ZIP verified - {len(assets)} files, {target.stat().st_size} bytes")
