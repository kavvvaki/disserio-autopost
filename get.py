# Открытые снимки Sentinel-2 (Copernicus) и рельеф Copernicus DEM для макетов.
import os; os.makedirs("out", exist_ok=True)
import json, math, os, sys, urllib.request as U
import numpy as np, rasterio
from rasterio.warp import reproject, Resampling, transform_bounds
from rasterio.transform import from_bounds
from rasterio.windows import from_bounds as wb
from PIL import Image
os.environ.update(AWS_NO_SIGN_REQUEST='YES', GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_HTTP_MAX_RETRY='4', GDAL_HTTP_RETRY_DELAY='2')
def stac(b, t, cl, lim=12):
    q = json.dumps({"collections": ["sentinel-2-l2a"], "bbox": b, "datetime": t, "limit": 60, "query": {"eo:cloud_cover": {"lt": cl}}}).encode()
    r = json.load(U.urlopen(U.Request('https://earth-search.aws.element84.com/v1/search', q, {'Content-Type': 'application/json'}), timeout=60))
    return sorted(r['features'], key=lambda f: f['properties']['datetime'])
def grab(items, bands, b, w):
    kx = math.cos(math.radians((b[1] + b[3]) / 2)); h = round(w * (b[3] - b[1]) / ((b[2] - b[0]) * kx)); T = from_bounds(*b, w, h)
    out = np.full((len(bands), h, w), np.nan, 'float32')
    for it in items:
        for i, n in enumerate(bands):
            with rasterio.open(it['assets'][n]['href']) as s:
                d = np.full((h, w), np.nan, 'float32'); reproject(rasterio.band(s, 1), d, src_nodata=0, dst_transform=T, dst_crs='EPSG:4326', dst_nodata=np.nan, resampling=Resampling.bilinear if w > 1200 else Resampling.average)
                m = np.isnan(out[i]) & ~np.isnan(d); out[i][m] = d[m]
    return out
def img(a, lo, hi, g=1.0): return (np.clip(np.nan_to_num((a - lo) / (hi - lo)), 0, 1) ** (1 / g) * 255).astype('uint8')
def save(name, rgb, q=90): Image.fromarray(np.moveaxis(rgb, 0, -1)).save(f'out/{name}.jpg', quality=q)
def dem(name, b, w):
    kx = math.cos(math.radians((b[1] + b[3]) / 2)); h = round(w * (b[3] - b[1]) / ((b[2] - b[0]) * kx)); d = np.zeros((h, w), 'float32'); T = from_bounds(*b, w, h)
    for la in range(math.floor(b[1]), math.floor(b[3]) + 1):
        for lo in range(math.floor(b[0]), math.floor(b[2]) + 1):
            k = f'Copernicus_DSM_COG_10_N{la:02d}_00_E{lo:03d}_00_DEM'
            try:
                with rasterio.open(f'/vsis3/copernicus-dem-30m/{k}/{k}.tif') as s:
                    x = np.full((h, w), np.nan, 'float32'); reproject(rasterio.band(s, 1), x, dst_transform=T, dst_crs='EPSG:4326', dst_nodata=np.nan, resampling=Resampling.bilinear); m = ~np.isnan(x); d[m] = x[m]
            except Exception as e: print('dem', k, e)
    Image.fromarray(d.round().astype('uint16')).save(f'out/{name}-dem.png'); print(name, 'dem', d.min(), d.max(), d.shape)
exec(open('job.py').read())
