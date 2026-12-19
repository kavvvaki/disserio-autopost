/* studio.disserio.com — один пост под пять площадок: правила длины, ссылок и хештегов, проверка по бренду,
   кадрирование картинки под форматы, ссылки «поделиться» (официальные окна площадок, публикует сам пользователь). */
(function (root) {
  "use strict";
  const NETS = {
    telegram: { name: "Telegram", limit: 4096, media: 1024, tags: 5, links: true, ratio: [16, 9] },
    instagram: { name: "Instagram", limit: 2200, tags: 30, links: false, ratio: [4, 5] },
    x: { name: "X", limit: 280, tags: 2, links: true, url: 23, ratio: [16, 9] },
    linkedin: { name: "LinkedIn", limit: 3000, tags: 5, links: true, ratio: [191, 100] },
    threads: { name: "Threads", limit: 500, tags: 1, links: true, ratio: [4, 5] },
    vk: { name: "VK", limit: 15895, tags: 10, links: true, ratio: [1, 1] },
    facebook: { name: "Facebook", limit: 63206, tags: 3, links: true, ratio: [191, 100] },
    stories: { name: "Stories / Reels", limit: 0, tags: 0, links: false, ratio: [9, 16] },
  };
  const TAG_RE = /(^|\s)#[\p{L}\p{N}_]+/gu, URL_RE = /https?:\/\/[^\s]+/g;
  const len = (t, net) => { const n = NETS[net]; let L = [...t].length; if (n.url) for (const u of t.match(URL_RE) || []) L += n.url - [...u].length; return L; };
  function split(text) { const tags = [...new Set((text.match(TAG_RE) || []).map((x) => x.trim()))]; const body = text.replace(TAG_RE, " ").replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").trim(); return { body, tags }; }
  function cut(s, max) { const a = [...s]; if (a.length <= max) return s; let t = a.slice(0, Math.max(0, max - 1)).join(""); const sp = t.search(/\s\S*$/); if (sp > max * 0.6) t = t.slice(0, sp); return t.replace(/[\s,.;:—-]+$/, "") + "…"; }
  // адаптация текста: хештеги в конец и в пределах нормы площадки, ссылки для Instagram — «в профиле», обрезка по словам
  function adapt(text, net, { link = "", linkNote = "", extraTags = [], hasMedia = false } = {}) {
    const n = NETS[net], { body, tags } = split(String(text || "")); let b = body;
    const all = [...new Set([...tags, ...extraTags.map((t) => (t.startsWith("#") ? t : "#" + t))])].slice(0, n.tags);
    if (!n.links) { b = b.replace(URL_RE, "").replace(/[ \t]{2,}/g, " ").trim(); if (link && linkNote) b += "\n\n" + linkNote; }
    else if (link && !b.includes(link)) b += "\n\n" + link;
    if (!n.limit) return { text: cut(b.split("\n")[0], 90), tags: [], len: 0, limit: 0, cut: false };
    const limit = hasMedia && n.media ? n.media : n.limit, tail = all.length ? "\n\n" + all.join(" ") : "";
    let out = b + tail; let was = false;
    if (len(out, net) > limit) { was = true; const room = limit - len(tail, net); out = cut(b, Math.max(20, room)) + tail; if (len(out, net) > limit) out = cut(out, limit); }
    return { text: out, tags: all, len: len(out, net), limit, cut: was };
  }
  // проверка по бренду: запрещённые слова, обязательный призыв, длина первой строки
  function check(text, brand) {
    const low = String(text).toLowerCase(), out = [];
    for (const w of (brand.banned || []).map((x) => x.trim().toLowerCase()).filter(Boolean)) if (new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^\\p{L}])`, "u").test(low)) out.push({ k: "banned", w });
    if (brand.cta && !low.includes(brand.cta.toLowerCase().slice(0, 12))) out.push({ k: "cta" });
    const first = String(text).split("\n")[0]; if ([...first].length > 125) out.push({ k: "hook", n: [...first].length });
    if (/[!?]{3,}|[A-ZА-ЯЁ]{8,}/u.test(text)) out.push({ k: "shout" });
    return out;
  }
  // кадр под пропорцию с точкой интереса (fx, fy в долях)
  function crop(w, h, [rw, rh], fx = 0.5, fy = 0.5) {
    const r = rw / rh; let cw = w, ch = Math.round(w / r); if (ch > h) { ch = h; cw = Math.round(h * r); }
    const x = Math.round(Math.min(w - cw, Math.max(0, fx * w - cw / 2))), y = Math.round(Math.min(h - ch, Math.max(0, fy * h - ch / 2)));
    return { x, y, w: cw, h: ch };
  }
  // официальные окна «поделиться»: пользователь сам подтверждает публикацию на площадке
  function share(net, text, link) {
    const e = encodeURIComponent;
    if (net === "x") return `https://x.com/intent/post?text=${e(text)}`;
    if (net === "telegram") return link ? `https://t.me/share/url?url=${e(link)}&text=${e(text.replace(link, "").trim())}` : null;
    if (net === "linkedin") return link ? `https://www.linkedin.com/sharing/share-offsite/?url=${e(link)}` : null;
    if (net === "facebook") return link ? `https://www.facebook.com/sharer/sharer.php?u=${e(link)}` : null;
    if (net === "threads") return `https://www.threads.net/intent/post?text=${e(text)}`;
    if (net === "vk") return link ? `https://vk.com/share.php?url=${e(link)}` : null;
    return null;
  }
  const STAGES = ["draft", "review", "approved", "published"];
  function move(post, to, who, at) { if (!STAGES.includes(to)) return post; return { ...post, stage: to, log: [...(post.log || []), { at, who, to }] }; }

  const api = { NETS, len, split, cut, adapt, check, crop, share, STAGES, move };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.StudioEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
