from io import BytesIO
def day(b, d, cl=80): return stac(b, f'{d}T00:00:00Z/{d}T23:59:59Z', cl)
def soft(a, hi, g=1.25):  # без выжженных белых
    x = np.nan_to_num(a) / hi; x = np.clip(x, 0, None); x = x * (1 + x / 4.5) / (1 + x); return (np.clip(x / (1 * (1 + 1 / 4.5) / 2) * .62, 0, 1) ** (1 / g) * 255).astype('uint8')
L = [76.90, 42.97, 77.15, 43.12]
for d in ('2026-07-18', '2026-08-17', '2026-08-22', '2026-08-27', '2026-09-06', '2026-09-11'):
    try: v = day(L, d, 25); print(d, [round(x['properties']['eo:cloud_cover']) for x in v]); save(f'tyk-{d}', soft(grab(v, ['red', 'green', 'blue'], L, 2200), 3600))
    except Exception as e: print(d, e)
dem('tyk', L, 1300)
for f in stac(L, '2026-07-01T00:00:00Z/2026-10-10T00:00:00Z', 10): print(f['properties']['datetime'][:10], round(f['properties']['eo:cloud_cover'], 1), f['id'])
def tiles(name, url, z, b, merc, size=256, maxw=6000):
    n = 2 ** z
    if merc: X = lambda lo: (lo + 180) / 360 * n; Y = lambda la: (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n
    x0, x1, y0, y1 = int(X(b[0])), int(X(b[2])), int(Y(b[3])), int(Y(b[1])); im = Image.new('RGB', ((x1 - x0 + 1) * size, (y1 - y0 + 1) * size)); bad = 0
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            try: im.paste(Image.open(BytesIO(U.urlopen(U.Request(url.format(z=z, x=x, y=y), headers={'User-Agent': 'mockup'}), timeout=40).read())).convert('RGB'), ((x - x0) * size, (y - y0) * size))
            except Exception as e:
                bad += 1
                if bad < 3: print(name, e)
    print(name, im.size, 'bad', bad, 'tiles', x0, x1, y0, y1); im.save(f'out/{name}.png')
tiles('kz-dem', 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', 6, [38, 34, 96, 60], True)
print(U.urlopen('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json').read()[-300:])
q = json.load(U.urlopen('https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2026-12-01&minlatitude=39&maxlatitude=56&minlongitude=46&maxlongitude=88&minmagnitude=3'))
for f in q['features']: print(f['properties']['mag'], f['properties']['place'], f['geometry']['coordinates'])
