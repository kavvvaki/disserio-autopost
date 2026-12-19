/* cad.disserio.com — расчёты по сетке и разбор DXF в отрезки. Чистые функции (браузер и Node). */
(function (root) {
  "use strict";
  // pos — плоский массив вершин (x,y,z...) по треугольникам; index — необязательный
  function meshStats(pos, index) {
    const tri = index ? index.length / 3 : pos.length / 9;
    let vol = 0, area = 0; const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { const v = pos[i + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
    const g = (t, j) => { const n = index ? index[t * 3 + j] : t * 3 + j; return [pos[n * 3], pos[n * 3 + 1], pos[n * 3 + 2]]; };
    for (let t = 0; t < tri; t++) {
      const a = g(t, 0), b = g(t, 1), c = g(t, 2);
      vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      area += Math.hypot(cr[0], cr[1], cr[2]) / 2;
    }
    const size = tri ? mx.map((v, k) => v - mn[k]) : [0, 0, 0];
    return { triangles: tri, volume: Math.abs(vol), area, size, min: mn, max: mx };
  }
  // замкнутость: каждое ребро должно принадлежать ровно двум треугольникам (по совпадению вершин с допуском)
  function watertight(pos, index, eps = 1e-5) {
    const key = (n) => `${Math.round(pos[n * 3] / eps)},${Math.round(pos[n * 3 + 1] / eps)},${Math.round(pos[n * 3 + 2] / eps)}`;
    const tri = index ? index.length / 3 : pos.length / 9, edges = new Map();
    for (let t = 0; t < tri; t++) {
      const v = [0, 1, 2].map((j) => key(index ? index[t * 3 + j] : t * 3 + j));
      for (let j = 0; j < 3; j++) { const a = v[j], b = v[(j + 1) % 3]; if (a === b) continue; const e = a < b ? a + "|" + b : b + "|" + a; edges.set(e, (edges.get(e) || 0) + 1); }
    }
    let open = 0; for (const c of edges.values()) if (c !== 2) open++;
    return { closed: open === 0, openEdges: open };
  }
  // плотность, г/см³ — справочные значения
  const DENSITY = { pla: 1.24, petg: 1.27, abs: 1.04, nylon: 1.14, resin: 1.15, steel: 7.85, alu: 2.7, brass: 8.5 };
  const mass = (volMm3, mat, fill = 1) => volMm3 / 1000 * DENSITY[mat] * fill;
  // единицы: STL/OBJ не хранят единиц; угадываем по габариту
  function guessUnit(size) { const m = Math.max(...size); return m > 0 && m < 2 ? "m" : m > 5000 ? "mm?" : "mm"; }

  // ---------- DXF → отрезки ----------
  function arcPts(cx, cy, r, a0, a1, seg) {
    let da = a1 - a0; while (da <= 0) da += Math.PI * 2;
    const n = Math.max(4, Math.ceil(seg * da / (Math.PI * 2))), out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + da * i / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  function bulgePts(p0, p1, b, seg) {
    if (!b) return [p0, p1];
    const th = 4 * Math.atan(b), d = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (!d) return [p0, p1];
    const r = d / (2 * Math.sin(th / 2)), mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    const h = Math.sqrt(Math.max(0, r * r - (d / 2) * (d / 2))) * Math.sign(b) * (Math.abs(th) > Math.PI ? -1 : 1);
    const nx = -(p1[1] - p0[1]) / d, ny = (p1[0] - p0[0]) / d, c = [mid[0] + nx * h, mid[1] + ny * h];
    const a0 = Math.atan2(p0[1] - c[1], p0[0] - c[0]); let a1 = Math.atan2(p1[1] - c[1], p1[0] - c[0]);
    const pts = []; let da = a1 - a0; if (b > 0) { while (da <= 0) da += Math.PI * 2; } else { while (da >= 0) da -= Math.PI * 2; }
    const n = Math.max(2, Math.ceil(seg * Math.abs(da) / (Math.PI * 2))); const R = Math.abs(r);
    for (let i = 0; i <= n; i++) { const a = a0 + da * i / n; pts.push([c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)]); }
    return pts;
  }
  // dxf — результат dxf-parser; возвращает {polylines:[[[x,y],...]], layers:Set, skipped:{type:n}}
  function dxfToPolylines(dxf, seg = 64) {
    const out = [], layers = new Set(), skipped = {};
    for (const e of (dxf && dxf.entities) || []) {
      layers.add(e.layer || "0");
      const v = (p) => [p.x, p.y];
      switch (e.type) {
        case "LINE": out.push({ layer: e.layer, pts: e.vertices.map(v) }); break;
        case "LWPOLYLINE": case "POLYLINE": {
          const vs = e.vertices || [], pts = []; const n = vs.length + (e.shape || e.closed ? 0 : -1);
          for (let i = 0; i < n; i++) { const a = vs[i], b = vs[(i + 1) % vs.length]; const seg2 = bulgePts(v(a), v(b), a.bulge || 0, seg); if (pts.length) seg2.shift(); pts.push(...seg2); }
          if (vs.length === 1) pts.push(v(vs[0]));
          out.push({ layer: e.layer, pts }); break;
        }
        case "CIRCLE": out.push({ layer: e.layer, pts: arcPts(e.center.x, e.center.y, e.radius, 0, Math.PI * 2, seg) }); break;
        case "ARC": out.push({ layer: e.layer, pts: arcPts(e.center.x, e.center.y, e.radius, e.startAngle, e.endAngle, seg) }); break;
        case "SPLINE": if (e.controlPoints) out.push({ layer: e.layer, pts: (e.fitPoints && e.fitPoints.length ? e.fitPoints : e.controlPoints).map(v) }); break;
        default: skipped[e.type] = (skipped[e.type] || 0) + 1;
      }
    }
    return { polylines: out, layers, skipped };
  }
  function bounds2d(polys) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of polys) for (const [x, y] of p.pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
  }

  const api = { meshStats, watertight, DENSITY, mass, guessUnit, arcPts, bulgePts, dxfToPolylines, bounds2d };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.CadEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
