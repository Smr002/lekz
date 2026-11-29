"""Writes simple placeholder app icons (white "L" on the accent color) into public/.

Replace the PNGs with real artwork whenever a logo exists; the manifest only references the file names.
"""
import struct
import zlib
from pathlib import Path

BACKGROUND = (0, 122, 255, 255)
FOREGROUND = (255, 255, 255, 255)
SIZES = {"icon-192.png": 192, "icon-512.png": 512, "apple-touch-icon.png": 180}


def letter_l(size: int):
    unit = size / 100
    vertical = (30 * unit, 22 * unit, 42 * unit, 76 * unit)
    horizontal = (30 * unit, 64 * unit, 72 * unit, 76 * unit)

    def inside(x: int, y: int, box) -> bool:
        return box[0] <= x < box[2] and box[1] <= y < box[3]

    return lambda x, y: inside(x, y, vertical) or inside(x, y, horizontal)


def png_bytes(size: int) -> bytes:
    is_foreground = letter_l(size)
    rows = bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            rows.extend(FOREGROUND if is_foreground(x, y) else BACKGROUND)

    def chunk(kind: bytes, data: bytes) -> bytes:
        body = kind + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)

    header = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(bytes(rows), 9)) + chunk(b"IEND", b"")


if __name__ == "__main__":
    target = Path(__file__).resolve().parent.parent / "public"
    for name, size in SIZES.items():
        (target / name).write_bytes(png_bytes(size))
        print("wrote", name)
