from io import BytesIO
def day(b, d, cl=80): return stac(b, f'{d}T00:00:00Z/{d}T23:59:59Z', cl)
def soft(a, hi, g=1.25):  # без выжженных белых
    x = np.nan_to_num(a) / hi; x = np.clip(x, 0, None); x = x * (1 + x / 4.5) / (1 + x); return (np.clip(x / (1 * (1 + 1 / 4.5) / 2) * .62, 0, 1) ** (1 / g) * 255).astype('uint8')
F = [80.4, 50.35, 81.35, 50.8]
for d in ('2023-06-09', '2023-06-14'):
    a = grab(day(F, d), ['swir22', 'nir', 'red'], F, 2400); save(f'fire-{d}', img(a, 0, 6000, 1.3)); print(d, np.mean(~np.isnan(a[0])))
    r = grab(day(F, d), ['red', 'green', 'blue'], F, 2400); save(f'fire-rgb-{d}', soft(r, 2600))
    nbr = (a[1] - a[0]) / (a[1] + a[0]); Image.fromarray((np.clip(np.nan_to_num(nbr) * .5 + .5, 0, 1) * 255).astype('uint8')).save(f'out/fire-nbr-{d}.png')
    hot = np.nan_to_num(a[0]) > 9000; print('hot', hot.sum())
    ys, xs = np.nonzero(hot); json.dump([[int(x), int(y)] for x, y in list(zip(xs, ys))[::max(1, len(xs) // 600)]], open(f'out/fire-hot-{d}.json', 'w'))
A = [76.75, 42.95, 77.25, 43.4]; save('almaty', soft(grab(day(A, '2026-07-18'), ['red', 'green', 'blue'], A, 3200), 2800))
L = [76.93, 42.99, 77.13, 43.1]; save('tuyuksu', soft(grab(day(L, '2026-08-02') + day(L, '2026-07-18'), ['red', 'green', 'blue'], L, 2200), 3600)); dem('tuyuksu', L, 1100)
M = [68.28, 40.78, 68.5, 40.92]; a = grab(day(M, '2026-07-17'), ['red', 'green', 'blue', 'nir', 'swir16'], M, 2600); save('makta', soft(a[:3], 2600)); nd = (a[3] - a[0]) / (a[3] + a[0]); Image.fromarray((np.clip(nd, 0, 1) * 255).astype('uint8')).save('out/makta-ndvi.png'); nw = (a[3] - a[4]) / (a[3] + a[4]); Image.fromarray((np.clip(nw * .5 + .5, 0, 1) * 255).astype('uint8')).save('out/makta-ndmi.png')
K = [51.72, 45.26, 52.12, 45.5]; save('kalamkas', soft(grab(day(K, '2026-07-03'), ['red', 'green', 'blue'], K, 2800), 4200))
K2 = [51.86, 45.33, 51.98, 45.4]; save('kalamkas-close', soft(grab(day(K2, '2026-07-03'), ['red', 'green', 'blue'], K2, 1800), 4600))
P = [76.95, 43.75, 77.6, 44.1]; save('kapsh', soft(grab(day(P, '2026-07-18'), ['red', 'green', 'blue'], P, 2800), 3000)); dem('kapsh', P, 1400)
D = [77.05, 43.885, 77.15, 43.95]; save('kapsh-dam', soft(grab(day(D, '2026-07-18'), ['red', 'green', 'blue'], D, 1600), 3000)); dem('kapshdam', D, 800)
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
    print(name, im.size, 'bad', bad, 'tiles', x0, x1, y0, y1); im.save(f'out/{name}.jpg', quality=88)
KZ = [38, 34, 96, 60]
tiles('kz-s2', 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg', 6, KZ, True)
tiles('kz-bm', 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/default/2004-08-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg', 6, KZ, True)
tiles('kz-night', 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png', 6, KZ, True)
tiles('kz-cloud', 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default/2026-07-18/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg', 6, KZ, True)
tiles('kz-dem', 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', 6, KZ, True)
tiles('world', 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/default/2004-08-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg', 4, [-180, -80, 179.9, 80], True)
for u in ('https://api.open-meteo.com/v1/forecast?latitude=43.24&longitude=76.9&current=temperature_2m', 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2026-12-01&minlatitude=39&maxlatitude=56&minlongitude=46&maxlongitude=88&minmagnitude=3', 'https://firms.modaps.eosdis.nasa.gov/data/active_fire/suomi-npp-viirs-c2/csv/SUOMI_VIIRS_C2_Russia_Asia_7d.csv'):
    try: t = U.urlopen(U.Request(u, headers={'User-Agent': 'mockup'}), timeout=40).read(); print('OK', u[:60], len(t), t[-400:] if 'swpc' in u else t[:200])
    except Exception as e: print('NO', u[:60], e)
