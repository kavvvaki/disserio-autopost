"""Свой значок у каждого сайта услуг и инструментов (владелец, 25.12.2026: «у каждого сайта свой значок в Google»).
Рисует units/<id>.svg и собирает из него units/<id>.ico (16/32/48) и units/<id>-180.png (экран телефона).
Для сайтов портфеля делает то же из portfolio/sites/<сайт>/brand/favicon.svg → brand/favicon.ico и brand/apple-touch-icon.png.
Запуск: python3 DISSERIO/BRAND/make_unit_icons.py   (нужны rsvg-convert и Pillow). Готовые файлы лежат в git, сборка сайтов их только копирует."""
import io, os, subprocess, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); SITES = os.path.join(ROOT, "portfolio", "sites")
S = 'fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
def st(c, w=5): return S.format(c=c, w=w)
# id: (фон, рисунок на поле 64×64)
ICONS = {
 "science": ("#7a2e1e", f'<path d="M26 12v15L13 48a4 4 0 0 0 3.500 6h31a4 4 0 0 0 3.500-6L38 27V12" {st("#fff4e6")}/><path d="M21 42h22l5 8H16z" fill="#ffb648"/><path d="M22 12h20" {st("#fff4e6")}/>'),
 "engineering": ("#1f3f78", f'<circle cx="32" cy="14" r="5" {st("#fff",4.500)}/><path d="M29.500 19 17 52M34.500 19 47 52" {st("#fff")}/><path d="M14 40c11 8 25 8 36 0" {st("#8fd0ff",4.500)}/>'),
 "software": ("#0b7a5c", '<rect x="10" y="13" width="44" height="38" rx="6" fill="#eafff6"/><path d="M10 19a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v5H10z" fill="#5ee0b6"/><path d="m30 30 16 7-7 2.500L36.500 47z" fill="#0b3b2d"/>'),
 "automation": ("#f0b429", f'<path d="M32 10v44M10 32h44M16.500 16.500l31 31M47.500 16.500l-31 31" {st("#241a00",8)}/><circle cx="32" cy="32" r="15" fill="#241a00"/><circle cx="32" cy="32" r="7" fill="#f0b429"/>'),
 "social": ("#d6295f", '<path d="M18 12h28a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8H31L19 56V46h-1a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z" fill="#fff"/><path d="M32 40c-7-5-10.500-8.500-10.500-13 0-5.500 7.500-7.500 10.500-2 3-5.500 10.500-3.500 10.500 2 0 4.500-3.500 8-10.500 13z" fill="#d6295f"/>'),
 "business": ("#14507c", '<rect x="11" y="36" width="10" height="17" rx="2" fill="#8cc3ea"/><rect x="27" y="25" width="10" height="28" rx="2" fill="#d9eefc"/><rect x="43" y="12" width="10" height="41" rx="2" fill="#ffd166"/>'),
 "3d": ("#ea580c", '<path d="M32 9 53 21 32 33 11 21z" fill="#fff"/><path d="M11 21l21 12v23L11 44z" fill="#ffd0ad"/><path d="M53 21 32 33v23l21-12z" fill="#6b2402"/>'),
 "technical": ("#b42318", '<path d="M43 10a14 14 0 0 0-14.500 18.500L11 46a5 5 0 0 0 7 7l17.500-17.500A14 14 0 0 0 53.500 20l-8 8-7-1.500L37 19.500l8.500-8.500A14 14 0 0 0 43 10z" fill="#fff"/>'),
 "write": ("#23201c", '<path d="M32 8 47 32 38 52H26L17 32z" fill="#ffb36b"/><path d="M32 8v24" stroke="#23201c" stroke-width="3.500"/><circle cx="32" cy="34" r="4" fill="#23201c"/><rect x="24" y="52" width="16" height="5" rx="2" fill="#fff"/>'),
 "images": ("#2563eb", '<rect x="9" y="12" width="46" height="40" rx="7" fill="#fff"/><circle cx="41" cy="24" r="5" fill="#ffb020"/><path d="m13 47 14-19 10 13 5-6 9 12z" fill="#1741a6"/>'),
 "video": ("#ffb020", '<rect x="9" y="26" width="46" height="28" rx="5" fill="#1a1206"/><path d="M8 19 50 8a3 3 0 0 1 4 2l1.500 6L10 28z" fill="#1a1206"/><path d="m17 17 7 6M29 14l7 6M41 11l7 6" stroke="#ffb020" stroke-width="4.500"/><path d="M27 33v14l13-7z" fill="#fff"/>'),
 "convert": ("#fff1e0", f'<path d="M12 24h34M36 13l11 11-11 11" {st("#c8211a",7)}/><path d="M52 42H18M28 31 17 42l11 11" {st("#1b1b1b",7)}/>'),
 "cad": ("#0c7285", f'<path d="M12 52V14l40 38z" fill="#d5f6fb"/><path d="M21 43V34l10 9z" fill="#0c7285"/><path d="M34 12h18v18" {st("#ffd43b",4.500)}/>'),
 "seo": ("#047857", f'<circle cx="28" cy="28" r="16" {st("#fff",6)}/><path d="m40 40 13 13" {st("#ffd43b",8)}/><path d="m21 29 5 5 9-10" {st("#a7f3d0",4.500)}/>'),
 "post": ("#6d28d9", '<path d="M8 30 56 9 45 54 30 41z" fill="#fff"/><path d="M8 30l22 11v13l7-8-7-5 26-32z" fill="#c9a8ff"/>'),
 "shop": ("#0f766e", '<path d="M11 14a4 4 0 0 1 4-4h16l23 23a5 5 0 0 1 0 7L40 54a5 5 0 0 1-7 0L11 31z" fill="#fff3c4"/><circle cx="22" cy="21" r="4.500" fill="#0f766e"/><path d="m30 38 9-9M32 29.500h.1M38 37.500h.1" stroke="#0f766e" stroke-width="4.500" stroke-linecap="round"/>'),
 "dev": ("#0d1117", f'<path d="M25 11c-9 0-9 4-9 10s0 8-6 11c6 3 6 5 6 11s0 10 9 10" {st("#3fb950",6)}/><path d="M39 11c9 0 9 4 9 10s0 8 6 11c-6 3-6 5-6 11s0 10-9 10" {st("#e6edf3",6)}/><circle cx="32" cy="32" r="4" fill="#3fb950"/>'),
 "plant": ("#4a4038", '<path d="M9 53V30l14 9v-9l14 9V11h12v42z" fill="#ffb84d"/><path d="M16 45h6v8h-6zM28 45h6v8h-6zM40 45h6v8h-6z" fill="#4a4038"/>'),
 "study": ("#3b5bdb", f'<path d="M32 12 58 25 32 38 6 25z" fill="#fff"/><path d="M17 34v12c8 7 22 7 30 0V34l-15 7.500z" fill="#bfd0ff"/><path d="M53 27v17" {st("#ffd43b",4.500)}/>'),
 "bots": ("#0a84ff", '<rect x="11" y="20" width="42" height="32" rx="11" fill="#fff"/><circle cx="24" cy="35" r="5" fill="#0a3d7a"/><circle cx="40" cy="35" r="5" fill="#0a3d7a"/><path d="M32 20v-7" stroke="#fff" stroke-width="5"/><circle cx="32" cy="11" r="4.500" fill="#ffd43b"/>'),
 "store": ("#8a2fa3", '<path d="M13 30h38v22H13z" fill="#fff"/><path d="M12 12h40l5 14a6 6 0 0 1-12 0 6 6 0 0 1-13 0 6 6 0 0 1-13 0 6 6 0 0 1-12 0z" fill="#ffcf5c"/><path d="M27 38h10v14H27z" fill="#8a2fa3"/>'),
 "studio": ("#ff5d8f", '<rect x="10" y="10" width="20" height="26" rx="5" fill="#fff"/><rect x="34" y="10" width="20" height="16" rx="5" fill="#2b0a18"/><rect x="10" y="40" width="20" height="14" rx="5" fill="#2b0a18"/><rect x="34" y="30" width="20" height="24" rx="5" fill="#ffe08a"/>'),
 "room": ("#2a1d4d", f'<rect x="23" y="8" width="18" height="30" rx="9" fill="#ffb648"/><path d="M14 30c0 24 36 24 36 0M32 48v8M23 56h18" {st("#fff",5)}/>'),
 "passport": ("#1257c7", '<rect x="13" y="8" width="38" height="48" rx="6" fill="#fff"/><path d="M20 16h10v10H20zM34 16h10v10H34zM20 30h10v10H20z" fill="#0b2f70"/><path d="M34 30h5v5h-5zM39 35h5v5h-5z" fill="#1257c7"/><path d="M20 47h24" stroke="#9dbdf5" stroke-width="4"/>'),
 "visibility": ("#0b3f4a", '<path d="M5 32c13-22 41-22 54 0-13 22-41 22-54 0z" fill="#dffcf7"/><circle cx="32" cy="32" r="11" fill="#0f8f82"/><path d="m32 24 2.500 5.500L40 32l-5.500 2.500L32 40l-2.500-5.500L24 32l5.500-2.500z" fill="#fff"/>'),
 "grow": ("#a3e635", f'<path d="M32 55V27" {st("#1a2e05",6)}/><path d="M32 34C16 35 10 26 10 15c14 0 22 6 22 19z" fill="#1a2e05"/><path d="M32 27c0-12 8-18 22-18 0 13-8 19-22 18z" fill="#3f6212"/>'),
}
def tile(bg, art): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="{bg}"/>{art}</svg>\n'
def png(svg, n): return Image.open(io.BytesIO(subprocess.run(["rsvg-convert", "-w", str(n), "-h", str(n)], input=svg.encode(), capture_output=True, check=True).stdout)).convert("RGBA")
def ico(svg, path):
    ims = [png(svg, n) for n in (48, 32, 16)]; ims[0].save(path, sizes=[(48, 48), (32, 32), (16, 16)], append_images=ims[1:])
def touch(svg, path, bg=None):
    # Телефон сам скругляет углы, поэтому фон на всю площадь; значку без плитки фон задан явно.
    im = png(svg, 180); flat = Image.new("RGBA", im.size, bg or im.getpixel((90, 8))[:3] + (255,)); flat.alpha_composite(im); flat.convert("RGB").save(path, optimize=True)
LOOSE = {"orbiddle": "#ffc629", "animal-atlas": "#0b100e", "gamenexus": "#14122a"}   # значок не занимает весь квадрат
def main():
    for uid, (bg, art) in ICONS.items():
        svg = tile(bg, art); base = os.path.join(HERE, "units", uid)
        open(base + ".svg", "w", encoding="utf-8", newline="\n").write(svg); ico(svg, base + ".ico"); touch(svg, base + "-180.png", bg)
    n = 0
    for s in sorted(os.listdir(SITES)):
        b = os.path.join(SITES, s, "brand"); f = os.path.join(b, "favicon.svg")
        if not os.path.exists(f): continue
        svg = open(f, encoding="utf-8").read(); n += 1
        for name, make in (("favicon.ico", lambda p: ico(svg, p)), ("apple-touch-icon.png", lambda p: touch(svg, p, LOOSE.get(s)))):
            p = os.path.join(b, name)
            if not os.path.exists(p) or "--force" in sys.argv: make(p)
    print(f"услуги и инструменты: {len(ICONS)}, портфель: {n}")
if __name__ == "__main__": main()
