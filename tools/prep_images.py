"""Cut the gingerbread sheets into sprites and split the cottage painting into layers.
Run: python tools/prep_images.py <project-root>
"""
import sys, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter

root = sys.argv[1]
art, out = os.path.join(root, 'art'), os.path.join(root, 'img')
os.makedirs(out, exist_ok=True)


def trim(im):
    return im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())


def save(im, name, maxw, q=86):
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, name), 'WEBP', quality=q, method=6)
    print(name, im.size)
    return im


s1 = Image.open(os.path.join(art, '1.webp')).convert('RGBA')
s2 = Image.open(os.path.join(art, '2.webp')).convert('RGBA')
s3 = Image.open(os.path.join(art, '3.webp')).convert('RGBA')


def cut(sheet, x, y, w, h):
    return trim(sheet.crop((x, y, x + w, y + h)))


# ---- small cookies (star = the button, others decorate the tray corners)
save(cut(s1, 61, 29, 426, 412), 'star.webp', 260)
save(cut(s1, 1076, 449, 417, 553), 'tree.webp', 220)
save(cut(s1, 562, 490, 421, 488), 'canes.webp', 220)
save(cut(s1, 26, 478, 501, 521), 'horse.webp', 240)
save(cut(s1, 549, 106, 437, 309), 'letter.webp', 240)
save(cut(s3, 1007, 582, 513, 398), 'flakes.webp', 300)

# ---- characters: standing + waving boy share one canvas so they swap in place
boy = np.array(s3.crop((84, 10, 84 + 345, 10 + 500)))
wav = np.array(s3.crop((584, 8, 584 + 361, 8 + 502)))
head = cv2.cvtColor(boy[20:200, 60:260, :3], cv2.COLOR_RGB2GRAY)
res = cv2.matchTemplate(cv2.cvtColor(wav[:, :, :3], cv2.COLOR_RGB2GRAY), head, cv2.TM_CCOEFF_NORMED)
_, score, _, (mx, my) = cv2.minMaxLoc(res)
dx, dy = mx - 60, my - 20
print('wave offset', dx, dy, round(score, 3))
CW, CH = 420, 520
cb = Image.new('RGBA', (CW, CH)); cw = Image.new('RGBA', (CW, CH))
cb.paste(Image.fromarray(boy), (20, 10))
cw.paste(Image.fromarray(wav), (20 - dx, 10 - dy))
bbox = cb.getchannel('A').getbbox()
bw = cw.getchannel('A').getbbox()
box = (min(bbox[0], bw[0]), min(bbox[1], bw[1]), max(bbox[2], bw[2]), max(bbox[3], bw[3]))
print('boy box', box)
save(cb.crop(box), 'boy.webp', 340)
save(cw.crop(box), 'boy-wave.webp', 340)
save(cut(s3, 1111, 0, 324, 509), 'girl.webp', 320)

# ---- cottage painting → background with open doorway + separate door
bg = Image.open(os.path.join(art, '4.webp')).convert('RGB')
W, H = bg.size
DX0, DX1, DY0, DY1 = 334, 603, 882, 1302           # door leaf, arched top
R = (DX1 - DX0) / 2
mask = Image.new('L', (W, H), 0)
md = ImageDraw.Draw(mask)
md.ellipse((DX0, DY0, DX1, DY0 + 2 * R), fill=255)
md.rectangle((DX0, DY0 + R, DX1, DY1), fill=255)
mask_s = mask.filter(ImageFilter.GaussianBlur(1.2))

door = Image.new('RGBA', (W, H))
door.paste(bg, (0, 0), mask_s)
door = door.crop((DX0 - 2, DY0 - 2, DX1 + 2, DY1 + 2))
save(door, 'door.webp', 400, q=90)

# warm interior inside the doorway
ix, iy = DX1 - DX0, DY1 - DY0
yy, xx = np.mgrid[0:iy, 0:ix]
cx, cy = ix / 2, iy * 0.62
d = np.sqrt(((xx - cx) / (ix * .62)) ** 2 + ((yy - cy) / (iy * .7)) ** 2)
k = np.clip(1 - d, 0, 1) ** 1.3
deep = np.array([92, 38, 12]); hot = np.array([255, 196, 92])
inter = (deep + (hot - deep) * k[..., None]).astype(np.uint8)
inter = Image.fromarray(inter, 'RGB')
glow = trim(s2.crop((135, 672, 539, 1240))).resize((int(ix * .78), int(iy * .9)), Image.LANCZOS)
g = np.array(glow).astype(float)
g[..., 0] *= 1.0; g[..., 1] *= .80; g[..., 2] *= .42; g[..., 3] *= .85
glow = Image.fromarray(g.clip(0, 255).astype(np.uint8), 'RGBA')
inter.paste(glow, (int(ix * .11), int(iy * .12)), glow)
# a little inner shadow under the arch so the doorway has depth
sh = Image.new('L', (ix, iy), 0)
ImageDraw.Draw(sh).rectangle((0, 0, ix, iy), outline=255, width=14)
sh = sh.filter(ImageFilter.GaussianBlur(10))
inter = Image.composite(Image.new('RGB', (ix, iy), (60, 22, 6)), inter, sh.point(lambda v: int(v * .75)))
room = bg.copy()
room.paste(inter, (DX0, DY0), mask_s.crop((DX0, DY0, DX1, DY1)))

# remove the painted gingerbread couple (live sprites stand there instead)
arr = cv2.cvtColor(np.array(room), cv2.COLOR_RGB2BGR)
pm = np.zeros((H, W), np.uint8)
cv2.ellipse(pm, (210, 1256), (90, 110), 0, 0, 360, 255, -1)
cv2.ellipse(pm, (726, 1256), (90, 114), 0, 0, 360, 255, -1)
arr = cv2.inpaint(arr, pm, 9, cv2.INPAINT_TELEA)
room = Image.fromarray(cv2.cvtColor(arr, cv2.COLOR_BGR2RGB))
save(room, 'cottage.webp', 941, q=84)

# plain village for the desktop side areas, and the og preview
save(Image.open(os.path.join(art, '7.webp')).convert('RGB'), 'village.webp', 941, q=78)
og = Image.open(os.path.join(art, '4.webp')).convert('RGB').crop((0, 340, 941, 340 + 494))
og.resize((1200, 630), Image.LANCZOS).save(os.path.join(root, 'og-cookie.jpg'), 'JPEG', quality=84)
