"""Preview 1-9 square, deidentified sRGB JPEG/PNG exports in display order.

Check pixels and filenames manually. ZIP members preserve the descriptive stem
and exact image bytes, so use only release-ready files with neutral names.
"""
import argparse
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import re
from zipfile import ZipFile

from PIL import Image


def standard_segment(tag, payload):
    if tag == "APP0":
        return payload.startswith(b"JFIF\0") and len(payload) == 14
    # The standard sRGB matrix profile embedded by this Canvas JPEG encoder.
    # Allow only this exact public color profile, not free-form ICC payloads.
    if tag == "APP2" and payload.startswith(b"ICC_PROFILE\0\1\1"):
        return sha256(payload[14:]).hexdigest() == (
            "12afb4d9953adee0607d347daee5b78b18d6b3cab2d572b88970703f5edb37bc"
        )
    return False


def prepare(path, number, side):
    data = path.read_bytes()
    with Image.open(BytesIO(data), formats=("JPEG", "PNG")) as im:
        if im.width != im.height or getattr(im, "n_frames", 1) != 1:
            raise ValueError(f"Photo {number} must be one square image")
        im.load()  # PNG text can follow the pixel data.
        if im.format == "JPEG":
            suffix = ".jpg"
            private = any(
                not standard_segment(tag, payload)
                for tag, payload in im.applist
            ) or not data.endswith(b"\xff\xd9")
        else:
            suffix = ".png"
            technical = {"dpi", "aspect", "gamma", "chromaticity", "srgb", "transparency"}
            private = (im.text or im.private_chunks or set(im.info) - technical
                       or not data.endswith(b"\0\0\0\0IEND\xaeB\x60\x82"))
        if private:
            raise ValueError(f"Photo {number} has extra metadata or payload. "
                             "Use a clean sRGB export without embedded metadata.")
        tile = im.convert("RGBA").resize((side, side), Image.Resampling.LANCZOS)

    stem = re.sub(r"^(?:\d+(?:[\s._\u3001-]+|$))+", "", path.stem)
    label = re.sub(r"[^\w-]+", "_", stem).strip("_-")
    name = f"{number:02d}" + ("_" + label if label else "") + suffix
    return tile, name, data


def build(outdir, photos, package):
    count = len(photos)
    if not 1 <= count <= 9:
        raise ValueError("Supply 1-9 photos in display order")
    outputs = [outdir / "proof-large.png", outdir / "proof-phone.png"]
    if package:
        outputs.append(outdir / "series.zip")
    for path in outputs:
        if path.exists() or path.is_symlink():
            raise FileExistsError(f"Refusing to overwrite {path}")

    cols = 2 if count == 4 else min(3, count)
    rows = (count + cols - 1) // cols
    gap = 3
    side = (375 - (cols - 1) * gap) // cols
    members = []
    sheets = []
    for scale in (5, 1):
        size = (375 * scale, (rows * (side + gap) - gap) * scale)
        sheets.append(Image.new("RGB", size, "#eeeeee"))
    for i, path in enumerate(photos):
        try:
            tile, name, data = prepare(path, i + 1, side * 5)
        except (OSError, SyntaxError, Image.DecompressionBombError) as error:
            raise ValueError(f"Photo {i+1} must be a readable JPEG or PNG") from error
        if package:
            members.append((name, data))
        x, y = (i % cols) * (side + gap), (i // cols) * (side + gap)
        sheets[0].paste(tile, (x * 5, y * 5), tile)
        small = tile.resize((side, side), Image.Resampling.LANCZOS)
        sheets[1].paste(small, (x, y), small)

    outdir.mkdir(parents=True, exist_ok=True)
    created = []
    try:
        for sheet, path in zip(sheets, outputs):
            with path.open("xb") as stream:
                created.append(path)
                sheet.save(stream, "PNG")
        if package:
            with ZipFile(outputs[2], "x") as archive:
                created.append(outputs[2])
                for name, data in members:
                    archive.writestr(name, data)
    except Exception:
        for path in created:
            path.unlink(missing_ok=True)
        raise
    print(*outputs, sep="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("outdir", type=Path, metavar="OUTDIR")
    parser.add_argument("photos", nargs="+", type=Path, metavar="PHOTO")
    parser.add_argument("--zip", action="store_true", help="Package numbered originals")
    args = parser.parse_args()
    try:
        build(args.outdir, args.photos, args.zip)
    except (OSError, ValueError) as error:
        parser.error(str(error))
