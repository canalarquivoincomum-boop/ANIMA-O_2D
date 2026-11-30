"""sheet_h.py DIR OUT.jpg [cols] — folha de contato horizontal (16:9) a partir de t*.png"""
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
fs = sorted(glob.glob(os.path.join(d, "t*.png"))); W, H = 480, 270; rows = (len(fs) + cols - 1) // cols
im = Image.new("RGB", (cols * W, rows * H), (20, 20, 20))
for i, f in enumerate(fs):
    a = Image.open(f).convert("RGB").resize((W, H)); ImageDraw.Draw(a).text((6, 6), os.path.basename(f)[1:-4], fill=(255, 255, 0)); im.paste(a, ((i % cols) * W, (i // cols) * H))
im.save(out, quality=82); print(out, im.size)
