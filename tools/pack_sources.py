"""Hourly owner bundle: all tracked source files under 1 MB (no raw data dumps, fonts, wasm, 3D/texture binaries) + master status.
Usage: python3 tools/pack_sources.py out.zip"""
import subprocess, sys, zipfile, os
out = sys.argv[1]
skip_ext = ('.tar.xz', '.ttf', '.otf', '.woff2', '.wasm', '.glb', '.webp', '.png', '.jpg', '.jpeg', '.pdf', '.mp3', '.mp4')
files = subprocess.run(['git', 'ls-files', '-z'], capture_output=True, text=True).stdout.split('\0')
n = 0
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        if not f or f.endswith(skip_ext) or not os.path.isfile(f) or os.path.getsize(f) > 1_000_000: continue
        z.write(f); n += 1
print(n, 'files', round(os.path.getsize(out) / 1e6, 1), 'MB')
