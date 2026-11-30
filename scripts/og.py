"""Make one 1200x630 share image per project into public/og/<slug>.png.

Run from the repo root after changing projects in src/data.js:  python scripts/og.py
Needs Python 3 with Pillow, and Node (to read src/data.js). Uses Windows fonts when present.
"""
import json, subprocess, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1200, 630
BG, TEXT, MUTED, PINK, GREEN = '#07070a', '#ececf1', '#9a9aa8', '#ff9fc4', '#7dffa8'

def font(names, size):
    for n in names:
        try:
            return ImageFont.truetype(n, size)
        except OSError:
            pass
    return ImageFont.load_default(size)  # shortcut: fallback font looks plain, install Georgia/Segoe for the real look

serif = lambda s: font(['C:/Windows/Fonts/georgia.ttf', 'DejaVuSerif.ttf'], s)
serif_i = lambda s: font(['C:/Windows/Fonts/georgiai.ttf', 'DejaVuSerif-Italic.ttf'], s)
sans = lambda s: font(['C:/Windows/Fonts/segoeui.ttf', 'DejaVuSans.ttf'], s)
sans_b = lambda s: font(['C:/Windows/Fonts/segoeuib.ttf', 'DejaVuSans-Bold.ttf'], s)

def wrap(d, text, f, width, max_lines):
    lines, cur = [], ''
    for word in text.split():
        trial = f'{cur} {word}'.strip()
        if d.textlength(trial, font=f) <= width:
            cur = trial
        else:
            lines.append(cur); cur = word
    lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]; lines[-1] = lines[-1].rstrip('.,') + '…'
    return lines

def cover(p, size):
    """Screenshot if the project has one, else the same hatched initials cover the site uses."""
    w, h = size
    if p.get('shot'):
        im = Image.open('public' + p['shot']).convert('RGB')
        scale = max(w / im.width, h / im.height)
        im = im.resize((round(im.width * scale), round(im.height * scale)))
        return im.crop((0, 0, w, h))  # keep the top of the page
    import colorsys
    r, g, b = [round(c * 255) for c in colorsys.hls_to_rgb(p['hue'] / 360, 0.16, 0.45)]
    im = Image.new('RGB', size, (r, g, b)); d = ImageDraw.Draw(im)
    for x in range(-h, w, 18):
        d.line([(x, h), (x + h, 0)], fill=(min(r + 18, 255), min(g + 18, 255), min(b + 18, 255)), width=2)
    initials = ''.join(w[0] for w in p['title'].replace('-', ' ').split())[:2]
    r2, g2, b2 = [round(c * 255) for c in colorsys.hls_to_rgb(p['hue'] / 360, 0.82, 0.8)]
    f = serif_i(150); tw = d.textlength(initials, font=f)
    d.text(((w - tw) / 2, h / 2 - 100), initials, font=f, fill=(r2, g2, b2))
    return im

def card(p, site):
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    # right: tilted screenshot with a soft shadow
    cw, ch = 560, 350
    shot = cover(p, (cw, ch))
    frame = Image.new('RGBA', (cw + 20, ch + 20), (255, 255, 255, 255)); frame.paste(shot, (10, 10))
    frame = frame.rotate(-3, expand=True, resample=Image.BICUBIC)
    shadow = Image.new('RGBA', frame.size, (0, 0, 0, 0)); shadow.paste((0, 0, 0, 160), mask=frame.split()[3])
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    pos = (W - frame.width - 40, (H - frame.height) // 2 + 10)
    im.paste(shadow, (pos[0] + 10, pos[1] + 18), shadow); im.paste(frame, pos, frame)
    if p.get('live'):
        st = sans_b(30); label = 'LIVE'
        x0, y0 = pos[0] + frame.width - 150, pos[1] + frame.height - 60
        d.rounded_rectangle([x0, y0, x0 + 118, y0 + 48], radius=8, outline='#c0392b', width=4, fill='#fff7f2')
        d.text((x0 + 22, y0 + 4), label, font=st, fill='#c0392b')
    # left: text
    x, maxw = 64, 500
    d.text((x, 70), 'PRANAV GUPTA  ·  PROJECT', font=sans(22), fill=MUTED)
    y = 112
    for line in wrap(d, p['title'], serif(76), maxw, 2):
        d.text((x, y), line, font=serif(76), fill=TEXT); y += 86
    y += 10
    for line in wrap(d, p['tagline'], sans(30), maxw, 3):
        d.text((x, y), line, font=sans(30), fill='#c4c4cf'); y += 40
    if p.get('award'):
        y += 14
        for line in wrap(d, p['award'], sans(23), maxw, 2):
            d.text((x, y), line, font=sans(23), fill=PINK); y += 31
    tags = '  ·  '.join(p['tags'][:4])
    d.text((x, H - 112), tags, font=sans(22), fill=MUTED)
    d.text((x, H - 70), site.replace('https://', '') + '/p/' + p['slug'], font=sans(22), fill=GREEN if p.get('live') else MUTED)
    return im

if __name__ == '__main__':
    js = "import('./src/data.js').then(m => process.stdout.write(JSON.stringify({site: m.profile.site, projects: m.projects})))"
    data = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
    os.makedirs('public/og', exist_ok=True)
    for p in data['projects']:
        card(p, data['site']).save(f"public/og/{p['slug']}.png", optimize=True)
        print('wrote', p['slug'])
