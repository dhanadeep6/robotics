"""Package only public course assets, excluding local notes and build output."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

FILES = """README.md index.html style.css app.js lessons.js labs.js model.js
guide.js practice.js firmware.js deck.svg wiring.svg workbook.py measure.py
Rover/Rover.ino FirstReply/FirstReply.ino platformio.ini robotics.html
tracking.py uav_inspection.py WEEK1.md""".split()


def pack():
    root = Path(__file__).resolve().parent
    with ZipFile(root / "pocket-rover.zip", "w") as package:
        for name in FILES:
            source = (root / name).read_text(encoding="utf-8")
            if name == "app.js":
                source = source.replace('<a class="btn" href="pocket-rover.zip" download>↓ Offline course &amp; code</a>', "")
            package.writestr(ZipInfo(name), source.encode(), compress_type=ZIP_DEFLATED)


if __name__ == "__main__":
    pack()
