#!/usr/bin/env python3
"""بيبني أيقونة الموقع: favicon.svg + أيقونات PNG (32 / 192 / 512 / apple-touch).
شغّله من جذر المشروع:  python3 tools/make-icons.py
"""
from PIL import Image, ImageDraw
import pathlib

CLAY = (166, 91, 62, 255)
CREAM = (251, 244, 236, 255)
SS = 1024  # نرسم بحجم كبير وبعدين نصغّر

def rounded(size, radius_ratio=0.22):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = int(size * radius_ratio)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=CLAY)
    return img, d

def draw_mark(img, d, size):
    w = int(size * 0.105)          # عرض الخيط
    top, bottom = int(size * 0.30), int(size * 0.70)
    left, right = int(size * 0.32), int(size * 0.68)
    d.rounded_rectangle([left - w // 2, top, left + w // 2, bottom], radius=w // 2, fill=CREAM)
    d.rounded_rectangle([right - w // 2, top, right + w // 2, bottom], radius=w // 2, fill=CREAM)
    d.line([(left, top + w // 2), (right, bottom - w // 2)], fill=CREAM, width=w, joint="curve")

base, d = rounded(SS)
draw_mark(base, d, SS)

out = pathlib.Path("assets")
for name, px in {
    "icon-512.png": 512,
    "icon-192.png": 192,
    "apple-touch-icon.png": 180,
    "icon-32.png": 32,
}.items():
    base.resize((px, px), Image.LANCZOS).save(out / name)

# نسخة مربعة تمامًا للـ maskable
mask = Image.new("RGBA", (SS, SS), CLAY)
dm = ImageDraw.Draw(mask)
draw_mark(mask, dm, int(SS * 0.78))
mask = Image.new("RGBA", (SS, SS), CLAY)
dm = ImageDraw.Draw(mask)
inner = Image.new("RGBA", (SS, SS), (0, 0, 0, 0))
di = ImageDraw.Draw(inner)
draw_mark(inner, di, int(SS * 0.76))
inner = inner.resize((SS, SS))
mask.alpha_composite(inner)
mask.resize((512, 512), Image.LANCZOS).save(out / "icon-maskable-512.png")

# favicon.svg بنفس الهندسة
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <rect width="100" height="100" rx="22" fill="#A65B3E"/>
  <g stroke="#FBF4EC" stroke-width="10.5" stroke-linecap="round">
    <line x1="32" y1="30" x2="32" y2="70"/>
    <line x1="68" y1="30" x2="68" y2="70"/>
    <line x1="32" y1="35" x2="68" y2="65"/>
  </g>
</svg>
'''
(out / "favicon.svg").write_text(svg, encoding="utf-8")
print("icons:", sorted(p.name for p in out.glob("icon-*")), "favicon.svg")
