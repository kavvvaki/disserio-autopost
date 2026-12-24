// Refreshes the climate numbers and the table of United States volcanoes. Usage: node tools/pulsaterra/data.mjs
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
// curl, because the NASA server closes connections opened by node
const get = async (u) => execFileSync('curl', ['-sSf', '-m', '60', u], { encoding: 'utf8', maxBuffer: 2e7 }), D = new URL('../../sites/pulsaterra/data/', import.meta.url);
const co2 = (await get('https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.csv')).split('\n').filter((l) => /^\d{4},/.test(l)).map((l) => l.split(',').slice(0, 2).map(Number));
const mm = (await get('https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.csv')).split('\n').filter((l) => /^\d{4},/.test(l)).at(-1).split(',');
const temp = (await get('https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv')).split('\n').filter((l) => /^\d{4},/.test(l)).map((l) => l.split(',')).map((c) => [+c[0], +c[13]]).filter((c) => Number.isFinite(c[1]));
if (co2.length < 60 || temp.length < 140) throw Error('the tables look cut');
writeFileSync(new URL('climate.json', D), JSON.stringify({ asked: new Date().toISOString().slice(0, 10), co2, month: [+mm[0], +mm[1], +mm[3]], temp }));
const v = JSON.parse(await get('https://volcanoes.usgs.gov/hans-public/api/volcano/getUSVolcanoes')), t = {}; for (const x of v) if (Number.isFinite(+x.latitude) && x.vnum) t[x.vnum] = [+(+x.latitude).toFixed(3), +(+x.longitude).toFixed(3)]; writeFileSync(new URL('volcanoes.json', D), JSON.stringify(t)); console.log(co2.at(-1), mm.slice(0, 4), temp.at(-1), Object.keys(t).length, 'volcanoes');
