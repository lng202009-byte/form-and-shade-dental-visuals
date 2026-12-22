"""Compose pre-oriented, deidentified periodontal views from a UTF-8 manifest."""
import argparse
import json
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageCms, ImageDraw, ImageFont, ImageOps


def faces(custom):
    paths = [custom] if custom else [
        'C:/Windows/Fonts/simsun.ttc',
        '/System/Library/Fonts/PingFang.ttc',
        '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc',
        '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc']
    for item in paths:
        if item and Path(item).is_file():
            return [ImageFont.truetype(str(item), n) for n in (57, 37, 32)]
    raise ValueError('Specify a font with Chinese coverage using --font')


def label(value, limit):
    if (not isinstance(value, str) or not value.strip() or
            not value.isprintable() or len(value) > limit):
        raise ValueError('Use a short, non-identifying title and stage labels')
    return value.strip()


def photo(base, name, size):
    if not isinstance(name, str) or not name.strip() or Path(name).is_absolute():
        raise ValueError('Provide a path relative to this case folder')
    p = (base / name).resolve(strict=True)
    if not p.is_relative_to(base) or not p.is_file():
        raise ValueError('Photo outside this case folder')
    with Image.open(p, formats=('JPEG', 'PNG')) as src:
        if getattr(src, 'n_frames', 1) != 1 or src.width * src.height > 50000000:
            raise ValueError('Prepare a single still under 50 MP')
        if src.mode not in ('L', 'RGB') or 'transparency' in src.info:
            raise ValueError('Provide an opaque sRGB photo')
        pic = ImageOps.exif_transpose(src)
        if src.info.get('icc_profile'):
            pic = ImageCms.profileToProfile(pic, ImageCms.ImageCmsProfile(
                BytesIO(src.info['icc_profile'])), ImageCms.createProfile('sRGB'), outputMode='RGB')
        return ImageOps.contain(pic.convert('RGB'), size, Image.Resampling.LANCZOS)


def render(source, target, font=None):
    if target.suffix.lower() not in ('.jpg', '.jpeg', '.png'):
        raise ValueError('Choose JPG or PNG for output')
    data = json.loads(source.read_text(encoding='utf-8-sig'))
    if not isinstance(data, dict) or ('pair' in data) == ('stages' in data):
        raise ValueError('Use exactly one of pair or stages')
    major, sub, small = faces(font)
    base = source.resolve().parent
    cols = 2 if 'pair' in data else 3
    if cols == 2:
        photos = data['pair']
        labels = data.get('labels', ['A', 'B'])
        if any(not isinstance(t, list) or len(t) != 2 for t in (photos, labels)):
            raise ValueError('Two images and two labels required')
        title = label(data.get('title', '洁牙'), 20)
        h = 950
    else:
        stages = data['stages']
        if not isinstance(stages, list) or not 1 <= len(stages) <= 3:
            raise ValueError('Use one to three stages')
        for stage in stages:
            if not isinstance(stage, dict) or not isinstance(stage.get('images'), list) or len(stage['images']) != 9:
                raise ValueError('Each stage requires nine ordered slots. Use null for a missing view.')
            label(stage.get('label'), 5)
            if not any(stage['images']):
                raise ValueError('Remove stages without photos')
        title = label(data.get('title', '牙周治疗'), 20)
        h = 155 + 3 * (100 + 370 * len(stages))
    paper = Image.new('RGB', (1920, h), '#15212a')
    draw = ImageDraw.Draw(paper)
    ink, quiet = '#e9eff1', '#adc1ca'
    draw.text((60, 72), title, fill=ink, font=major, anchor='lm')
    draw.line((60, 135, 1860, 135), fill='#405461', width=2)

    def slot(name, x, y, w, height):
        draw.rectangle((x, y, x+w-1, y+height-1), fill='#0f1922')
        if name is not None:
            tile = photo(base, name, (w, height))
            paper.paste(tile, (x+(w-tile.width)//2, y+(height-tile.height)//2))

    if cols == 2:
        for i, name in enumerate(photos):
            if name is None:
                raise ValueError('Missing member of a two-image pair')
            x = 60 + 908*i
            slot(name, x, 174, 892, 638)
            draw.text((x+446, 871), label(labels[i], 10), fill=quiet, font=sub, anchor='mm')
    else:
        y = 150
        for group, key in enumerate(('上颌腭侧', '正面与两侧咬合', '下颌舌侧')):
            draw.text((225, y+36), key, fill=ink, font=sub, anchor='lm')
            y += 77
            for stage in stages:
                draw.text((127, y+181), label(stage['label'], 5), fill=quiet, font=small, anchor='mm')
                for col in range(3):
                    slot(stage['images'][group*3+col], 225+col*548, y, 540, 362)
                y += 370
            y += 23
    with target.open('xb') as stream:
        if target.suffix.lower() == '.png':
            paper.save(stream, 'PNG')
        else:
            paper.save(stream, 'JPEG', quality=96, subsampling=0)
    return paper.size


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('target', type=Path)
    parser.add_argument('--font')
    args = parser.parse_args()
    try:
        print(render(args.source, args.target, args.font))
    except (OSError, ValueError, ImageCms.PyCMSError) as exc:
        parser.error(str(exc))
