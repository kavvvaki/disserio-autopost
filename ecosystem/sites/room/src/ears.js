// Слух и зрение зала. Речь: микрофон → куски по паузам → расшифровка. Движение: 33 точки тела считаются в браузере, наружу не уходят.
export function wav(chunks, n) { const b = new ArrayBuffer(44 + n * 2), v = new DataView(b), s = (o, t) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, t.charCodeAt(i)); }; s(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * 2, true); let o = 44; for (const c of chunks) for (let i = 0; i < c.length; i++, o += 2) v.setInt16(o, Math.max(-1, Math.min(1, c[i])) * 32767, true); return b; }
/** Делит поток на фразы: режет на паузе, длинный монолог режет сам. Чистая логика, без браузера. */
export class Cutter {
  constructor({ rate = 16000, gap = .75, least = 5, most = 22, send }) { Object.assign(this, { rate, gap, least, most, send }); this.floor = .006; this.reset(); }
  reset() { this.buf = []; this.n = 0; this.voice = 0; this.quiet = 0; this.stat = { voice: 0, total: 0, first: null, last: 0, pauses: [], quiet: 0 }; }
  push(x) {
    let e = 0; for (let i = 0; i < x.length; i++) e += x[i] * x[i]; const r = Math.sqrt(e / x.length), d = x.length / this.rate, s = this.stat; this.floor = r < this.floor ? this.floor * .9 + r * .1 : Math.min(.03, this.floor * (1 + .02 * d * 10)); const on = r > Math.max(.009, this.floor * 2.6); this.level = r; s.total += d;
    if (on) { if (s.first === null) s.first = s.total; else if (s.quiet > 1.6) s.pauses.push(s.quiet); s.quiet = 0; s.last = s.total; s.voice += d; this.voice += d; this.quiet = 0; } else { s.quiet += d; this.quiet += d; }
    if (!this.voice && !on) { this.buf.push(x); this.n += x.length; while (this.n > this.rate * .4) this.n -= this.buf.shift().length; return on; }
    this.buf.push(x); this.n += x.length; const t = this.n / this.rate; if ((this.quiet > this.gap && t > this.least) || this.quiet > 2.2 || t > this.most) this.flush(); return on;
  }
  flush() { if (this.voice > .25) this.send(this.buf, this.n); this.buf = []; this.n = 0; this.voice = 0; }
}
export async function openMic(stream, onChunk) {
  const C = window.AudioContext || window.webkitAudioContext, ctx = new C(); await ctx.resume(); const src = ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks())), k = ctx.sampleRate / 16000;
  const code = `class P extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const c=i[0][0];if(c){this.b.push(c.slice());this.n+=c.length;if(this.n>=${Math.round(ctx.sampleRate / 20)}){const o=new Float32Array(this.n);let p=0;for(const x of this.b){o.set(x,p);p+=x.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}}registerProcessor("tap",P)`;
  const u = URL.createObjectURL(new Blob([code], { type: "text/javascript" })); await ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u); const n = new AudioWorkletNode(ctx, "tap", { numberOfOutputs: 1 }), mute = ctx.createGain(); mute.gain.value = 0; let rest = 0;
  n.port.onmessage = (e) => { const x = e.data, out = []; let p = rest; for (; p < x.length - k; p += k) { let s = 0, c = 0; for (let i = Math.floor(p); i < p + k; i++) { s += x[i]; c++; } out.push(s / c); } rest = Math.max(0, p - x.length); onChunk(Float32Array.from(out)); }; src.connect(n); n.connect(mute); mute.connect(ctx.destination); return () => { n.port.onmessage = null; src.disconnect(); ctx.close(); };
}
/** Что видно по 33 точкам. Никаких эмоций: только куда повёрнуто лицо, где руки, человек ли в кадре. */
export class Watcher {
  constructor() { this.base = null; this.cal = []; this.reset(); }
  reset() { this.s = { n: 0, eye: 0, hands: 0, move: 0, face: 0, frame: 0, all: 0 }; this.touch = false; this.prev = null; this.now = {}; }
  see(L, t) {
    const s = this.s; s.all++; const ok = L && L[0] && (L[0].visibility ?? 1) > .5 && L[0].x > .04 && L[0].x < .96 && L[0].y > .02 && L[0].y < .98; this.now = { frame: !!ok }; if (!ok) { this.prev = null; return this.now; } s.frame++; s.n++;
    const [no, le, re, ls, rs, lw, rw, li, ri] = [0, 7, 8, 11, 12, 15, 16, 19, 20].map((i) => L[i]), ear = Math.max(.02, Math.abs(le.x - re.x)), yaw = (no.x - (le.x + re.x) / 2) / ear, pit = (no.y - (le.y + re.y) / 2) / ear; if (this.cal.length < 12) { this.cal.push(pit); this.base = [...this.cal].sort((a, b) => a - b)[this.cal.length >> 1]; }
    const eye = Math.abs(yaw) < .3 && pit - this.base < .3 && pit - this.base > -.35, w = Math.max(.05, Math.hypot(ls.x - rs.x, ls.y - rs.y)), seen = (p) => (p.visibility ?? 0) > .5 && p.y < 1.01 && p.x > -.02 && p.x < 1.02, hands = seen(lw) || seen(rw); let sp = 0; if (this.prev && t > this.prev.t) for (const [a, b] of [[lw, this.prev.lw], [rw, this.prev.rw]]) if (seen(a) && seen(b)) sp = Math.max(sp, Math.hypot(a.x - b.x, a.y - b.y) / w / (t - this.prev.t)); this.prev = { t, lw: { ...lw }, rw: { ...rw } };
    const near = [li, ri].some((p) => seen(p) && Math.hypot(p.x - no.x, p.y - no.y) < w * .32); if (near && !this.touch) s.face++; this.touch = near; s.eye += eye; s.hands += hands; s.move += sp > .5; Object.assign(this.now, { eye, hands, near, sp }); return this.now;
  }
  sum() { const s = this.s, p = (x, n) => Math.round(x / n * 100); return s.n < 8 ? null : { eye: p(s.eye, s.n), hands: p(s.hands, s.n), gest: p(s.move, s.n), face: s.face, frame: p(s.frame, s.all) }; }
}
export async function openPose(base) { if (!window.Pose) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = base + "pose.js"; s.onload = ok; s.onerror = no; document.head.append(s); }); const p = new window.Pose({ locateFile: (f) => base + f }); p.setOptions({ modelComplexity: 0, smoothLandmarks: true, enableSegmentation: false, minDetectionConfidence: .5, minTrackingConfidence: .5 }); let last = null; p.onResults((r) => (last = r.poseLandmarks || null)); await p.initialize(); return { async look(v) { await p.send({ image: v }); return last; }, close: () => p.close() }; }
