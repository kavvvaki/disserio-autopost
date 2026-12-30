def look(tag, b, t, cl, w=700, swir=False, every=1):
    seen = {}
    for f in stac(b, t, cl): seen.setdefault(f['properties']['datetime'][:10], []).append(f)
    print(tag, {k: [round(x['properties']['eo:cloud_cover']) for x in v] for k, v in seen.items()})
    for i, (d, v) in enumerate(list(seen.items())[::every][:8]):
        try:
            a = grab(v, ['swir22', 'nir', 'red'] if swir else ['red', 'green', 'blue'], b, w)
            print(tag, d, 'fill', float(np.mean(~np.isnan(a[0]))), np.nanpercentile(a, [2, 98]))
            save(f'look-{tag}-{d}', img(a, 0, 6000 if swir else 3000, 1.3), 80)
        except Exception as e: print(tag, d, e)
look('fire', [79.4, 50.0, 81.6, 51.3], '2023-06-07T00:00:00Z/2023-06-22T00:00:00Z', 70, 900, True)
look('almaty', [76.75, 42.95, 77.25, 43.4], '2026-07-15T00:00:00Z/2026-09-20T00:00:00Z', 12)
look('pivot', [76.3, 52.0, 77.6, 52.8], '2026-06-25T00:00:00Z/2026-08-05T00:00:00Z', 8)
look('makta', [68.0, 40.7, 68.7, 41.1], '2026-07-10T00:00:00Z/2026-08-10T00:00:00Z', 5)
look('kalamkas', [51.6, 45.2, 52.3, 45.55], '2026-05-01T00:00:00Z/2026-07-10T00:00:00Z', 5)
look('kapsh', [76.95, 43.75, 77.6, 44.1], '2026-06-20T00:00:00Z/2026-08-10T00:00:00Z', 5)
dem('almaty', [76.75, 42.95, 77.25, 43.4], 1400)
Image.MAX_IMAGE_PIXELS = None
for n, u in (('bm', 'https://eoimages.gsfc.nasa.gov/images/imagerecords/73000/73751/world.topo.bathy.200407.3x21600x10800.jpg'), ('night', 'https://eoimages.gsfc.nasa.gov/images/imagerecords/144000/144898/BlackMarble_2016_3km.jpg')):
    try:
        U.urlretrieve(u, n + '.jpg'); im = Image.open(n + '.jpg'); print(n, im.size); im.resize((8192, 4096), Image.LANCZOS).save(f'out/{n}-8k.jpg', quality=88)
        W, H = im.size; im.crop((int((35 + 180) / 360 * W), int((90 - 60) / 180 * H), int((100 + 180) / 360 * W), int((90 - 32) / 180 * H))).save(f'out/{n}-kz.jpg', quality=90)
    except Exception as e: print(n, e)
