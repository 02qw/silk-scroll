#!/usr/bin/env python3
"""把 _raw 里的原图压成页面用的 webp，并生成审阅用 contact sheet。

用法: python tools/build-assets.py [--sheet]
输出: dist/assets/vn/<id>.webp
"""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "_raw"
OUT = ROOT / "dist" / "assets" / "vn"
OUT.mkdir(parents=True, exist_ok=True)

# 背景宽 1600，立绘/道具限制长边 1100，纹理 1200
RULES = {
    "bg-": dict(width=1600, quality=80),
    "char-": dict(long=1000, quality=84),
    "prop-": dict(long=1000, quality=84),
    "fx-": dict(long=1100, quality=82),
    "shop-": dict(long=1000, quality=82),
}


def rule_for(stem: str) -> dict:
    for prefix, rule in RULES.items():
        if stem.startswith(prefix):
            return rule
    return dict(width=1600, quality=80)


def convert(path: Path) -> tuple[int, int, int]:
    im = Image.open(path)
    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    im = im.convert("RGBA" if has_alpha else "RGB")
    rule = rule_for(path.stem)
    if "width" in rule:
        w = rule["width"]
        h = round(im.height * w / im.width)
        im = im.resize((w, h), Image.LANCZOS)
    else:
        longest = max(im.size)
        if longest > rule["long"]:
            scale = rule["long"] / longest
            im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    out = OUT / (path.stem + ".webp")
    im.save(out, "WEBP", quality=rule["quality"], method=6, alpha_quality=90 if has_alpha else 0)
    return out.stat().st_size, im.size[0], im.size[1]


def main() -> None:
    files = sorted(
        p for p in RAW.iterdir()
        if p.suffix.lower() in (".png", ".jpg", ".jpeg") and not p.stem.startswith(("contact", "cards-", "inserts", "draft-props", "draft-sheet", "shop-sheet", "prop-draft-desk", "prop-magnifier", "prop-paper-label", "prop-pen-red", "prop-seal"))
    )
    if not files:
        print("没有原图")
        return
    total = 0
    for path in files:
        size, w, h = convert(path)
        total += size
        print(f"{path.stem:22s} {w}x{h}  {size/1024:7.1f} KB")
    print(f"\n{len(files)} 张，共 {total/1024/1024:.1f} MB -> {OUT}")
    if "--sheet" in sys.argv:
        make_sheet(files)


def make_sheet(files: list[Path]) -> None:
    cols, cell_w = 4, 480
    thumbs = []
    for path in files:
        im = Image.open(path).convert("RGB")
        h = round(im.height * cell_w / im.width)
        thumbs.append((path, im.resize((cell_w, h), Image.LANCZOS)))
    rows = (len(thumbs) + cols - 1) // cols
    cell_h = max(t.height for _, t in thumbs) + 28
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), (18, 24, 23))
    draw = ImageDraw.Draw(sheet)
    for i, (path, im) in enumerate(thumbs):
        x, y = (i % cols) * cell_w, (i // cols) * cell_h
        sheet.paste(im, (x, y))
        draw.text((x + 8, y + im.height + 6), path.stem, fill=(230, 220, 190))
    out = RAW / "contact.jpg"
    sheet.save(out, "JPEG", quality=82)
    print(f"contact sheet -> {out}  ({sheet.width}x{sheet.height})")


if __name__ == "__main__":
    main()
