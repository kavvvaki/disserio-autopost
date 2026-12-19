/* bots.disserio.com — модель сценария бота, проверка, симулятор и генерация кода (aiogram 3 и Cloudflare Worker).
   Токен бота сюда не вводится: код запускается у владельца бота, токен — в его переменной окружения. */
(function (root) {
  "use strict";
  // сценарий: { name, start, steps: { id: { title, text, buttons:[{label,to}], input:{var,next}|null, notify:bool } } }
  function validate(sc) {
    const issues = [], ids = Object.keys(sc.steps || {});
    if (!sc.steps || !sc.steps[sc.start]) issues.push({ k: "start" });
    for (const id of ids) {
      const st = sc.steps[id];
      if (!String(st.text || "").trim()) issues.push({ k: "empty", id });
      (st.buttons || []).forEach((b, i) => { if (!String(b.label || "").trim()) issues.push({ k: "label", id, i }); if (b.to && !sc.steps[b.to]) issues.push({ k: "link", id, i }); if (String(b.label || "").length > 64) issues.push({ k: "long", id, i }); });
      if (st.input && (!/^[a-z_][a-z0-9_]{0,30}$/i.test(st.input.var || ""))) issues.push({ k: "var", id });
      if (st.input && st.input.next && !sc.steps[st.input.next]) issues.push({ k: "link", id, i: -1 });
      if (st.input && (st.buttons || []).length) issues.push({ k: "both", id });
    }
    const seen = new Set(), q = sc.steps && sc.steps[sc.start] ? [sc.start] : [];
    while (q.length) { const id = q.shift(); if (seen.has(id)) continue; seen.add(id); const st = sc.steps[id]; for (const b of st.buttons || []) if (b.to && sc.steps[b.to]) q.push(b.to); if (st.input && st.input.next && sc.steps[st.input.next]) q.push(st.input.next); }
    for (const id of ids) if (!seen.has(id)) issues.push({ k: "orphan", id });
    return issues;
  }
  const fill = (text, vars) => String(text || "").replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  // симулятор: возвращает новое состояние и сообщения бота
  function start(sc) { return show(sc, { at: sc.start, vars: {}, log: [] }); }
  function show(sc, state) {
    const st = sc.steps[state.at]; if (!st) return { ...state, out: [] };
    const msg = { from: "bot", text: fill(st.text, state.vars), buttons: (st.buttons || []).map((b) => b.label), notify: !!st.notify };
    return { ...state, out: [msg], log: [...state.log, msg] };
  }
  function press(sc, state, label) {
    const st = sc.steps[state.at]; const b = (st && st.buttons || []).find((x) => x.label === label);
    const user = { from: "user", text: label };
    if (!b || !b.to) return { ...state, out: [], log: [...state.log, user] };
    return show(sc, { ...state, at: b.to, log: [...state.log, user] });
  }
  function type(sc, state, text) {
    const st = sc.steps[state.at]; const user = { from: "user", text };
    if (st && st.input) { const vars = { ...state.vars, [st.input.var]: text }; return st.input.next ? show(sc, { ...state, vars, at: st.input.next, log: [...state.log, user] }) : { ...state, vars, out: [], log: [...state.log, user] }; }
    const b = (st && st.buttons || []).find((x) => x.label.toLowerCase() === String(text).trim().toLowerCase());
    if (b) return press(sc, state, b.label);
    if (/^\/start\b/.test(text)) return show(sc, { ...state, at: sc.start, log: [...state.log, user] });
    return { ...state, out: [], log: [...state.log, user] };
  }
  // раскладка графа по уровням для схемы
  function layout(sc) {
    const lvl = {}, q = [[sc.start, 0]];
    while (q.length) { const [id, d] = q.shift(); if (!sc.steps[id] || id in lvl) continue; lvl[id] = d; const st = sc.steps[id]; for (const b of st.buttons || []) q.push([b.to, d + 1]); if (st.input && st.input.next) q.push([st.input.next, d + 1]); }
    let maxd = Math.max(0, ...Object.values(lvl)); for (const id of Object.keys(sc.steps)) if (!(id in lvl)) lvl[id] = ++maxd;
    const cols = {}; for (const [id, d] of Object.entries(lvl)) (cols[d] = cols[d] || []).push(id);
    const pos = {}; for (const [d, ids] of Object.entries(cols)) ids.forEach((id, i) => { pos[id] = { col: +d, row: i }; });
    return pos;
  }

  // ---------- генерация кода ----------
  const pyStr = (s) => JSON.stringify(String(s)); // JSON-строка — корректный литерал Python
  function toAiogram(sc) {
    const steps = Object.entries(sc.steps);
    const data = "{\n" + steps.map(([id, st]) => `    ${pyStr(id)}: {"text": ${pyStr(st.text || "")}, "buttons": [${(st.buttons || []).map((b) => `(${pyStr(b.label)}, ${pyStr(b.to || "")})`).join(", ")}], "input": ${st.input ? `(${pyStr(st.input.var)}, ${pyStr(st.input.next || "")})` : "None"}, "notify": ${st.notify ? "True" : "False"}}`).join(",\n") + "\n}";
    return `"""Бот «${String(sc.name || "bot").replace(/"/g, "'")}» — сценарий собран на bots.disserio.com.
Запуск: pip install aiogram==3.*  →  BOT_TOKEN=... ADMIN_CHAT_ID=... python bot.py
Токен берите у @BotFather и храните в переменной окружения, не в коде.
Ответы пользователей хранятся в памяти процесса; для работы на сервере подключите базу данных."""
import asyncio, os, re
from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import Message, CallbackQuery, InlineKeyboardMarkup, InlineKeyboardButton

STEPS = ${data}
START = ${pyStr(sc.start)}
bot = Bot(os.environ["BOT_TOKEN"])
dp = Dispatcher()
ADMIN = os.environ.get("ADMIN_CHAT_ID")
state = {}  # chat_id -> {"at": step, "vars": {...}}


def fill(text, vars):
    return re.sub(r"\\{(\\w+)\\}", lambda m: str(vars.get(m.group(1), m.group(0))), text)


async def show(chat_id, step_id):
    st = STEPS[step_id]
    s = state.setdefault(chat_id, {"at": step_id, "vars": {}})
    s["at"] = step_id
    kb = None
    if st["buttons"]:
        kb = InlineKeyboardMarkup(inline_keyboard=[[InlineKeyboardButton(text=label, callback_data=f"b:{i}")] for i, (label, _) in enumerate(st["buttons"])])
    await bot.send_message(chat_id, fill(st["text"], s["vars"]), reply_markup=kb)
    if st["notify"] and ADMIN:
        lines = "\\n".join(f"{k}: {v}" for k, v in s["vars"].items())
        await bot.send_message(int(ADMIN), f"Новая заявка из бота (чат {chat_id}):\\n{lines}")


@dp.message(CommandStart())
async def on_start(m: Message):
    state[m.chat.id] = {"at": START, "vars": {}}
    await show(m.chat.id, START)


@dp.callback_query(F.data.startswith("b:"))
async def on_button(c: CallbackQuery):
    s = state.get(c.message.chat.id) or {"at": START, "vars": {}}
    buttons = STEPS[s["at"]]["buttons"]
    i = int(c.data[2:])
    await c.answer()
    if i < len(buttons) and buttons[i][1]:
        await show(c.message.chat.id, buttons[i][1])


@dp.message(F.text)
async def on_text(m: Message):
    s = state.get(m.chat.id)
    if not s:
        return await on_start(m)
    st = STEPS[s["at"]]
    if st["input"]:
        var, nxt = st["input"]
        s["vars"][var] = m.text
        if nxt:
            await show(m.chat.id, nxt)


async def main():
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
`;
  }
  function toWorker(sc) {
    return `// Бот «${String(sc.name || "bot").replace(/\*\//g, "")}» для Cloudflare Workers (webhook) — сценарий собран на bots.disserio.com.
// 1) wrangler secret put BOT_TOKEN (и при желании ADMIN_CHAT_ID)  2) KV-пространство с привязкой STATE  3) wrangler deploy
// 4) установите webhook: https://api.telegram.org/bot<TOKEN>/setWebhook?url=<адрес воркера>&secret_token=<секрет из WEBHOOK_SECRET>
const STEPS = ${JSON.stringify(Object.fromEntries(Object.entries(sc.steps).map(([id, st]) => [id, { text: st.text || "", buttons: (st.buttons || []).map((b) => [b.label, b.to || ""]), input: st.input ? [st.input.var, st.input.next || ""] : null, notify: !!st.notify }])), null, 1)};
const START = ${JSON.stringify(sc.start)};
const fill = (t, v) => t.replace(/\\{(\\w+)\\}/g, (m, k) => (k in v ? v[k] : m));
async function tg(env, method, body) { return fetch(\`https://api.telegram.org/bot\${env.BOT_TOKEN}/\${method}\`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); }
async function show(env, chat, s, id) {
  const st = STEPS[id]; s.at = id;
  const reply_markup = st.buttons.length ? { inline_keyboard: st.buttons.map(([label], i) => [{ text: label, callback_data: "b:" + i }]) } : undefined;
  await tg(env, "sendMessage", { chat_id: chat, text: fill(st.text, s.vars), reply_markup });
  if (st.notify && env.ADMIN_CHAT_ID) await tg(env, "sendMessage", { chat_id: env.ADMIN_CHAT_ID, text: "Новая заявка из бота (чат " + chat + "):\\n" + Object.entries(s.vars).map(([k, v]) => k + ": " + v).join("\\n") });
}
export default {
  async fetch(req, env) {
    if (req.method !== "POST") return new Response("ok");
    if (env.WEBHOOK_SECRET && req.headers.get("x-telegram-bot-api-secret-token") !== env.WEBHOOK_SECRET) return new Response("forbidden", { status: 403 });
    const u = await req.json(), msg = u.message, cb = u.callback_query, chat = (msg || cb?.message)?.chat?.id;
    if (!chat) return new Response("ok");
    let s = JSON.parse((await env.STATE.get("s:" + chat)) || "null") || { at: START, vars: {} };
    if (msg && /^\\/start\\b/.test(msg.text || "")) { s = { at: START, vars: {} }; await show(env, chat, s, START); }
    else if (cb) { await tg(env, "answerCallbackQuery", { callback_query_id: cb.id }); const b = STEPS[s.at].buttons[+cb.data.slice(2)]; if (b && b[1]) await show(env, chat, s, b[1]); }
    else if (msg && msg.text && STEPS[s.at].input) { const [v, nx] = STEPS[s.at].input; s.vars[v] = msg.text; if (nx) await show(env, chat, s, nx); }
    await env.STATE.put("s:" + chat, JSON.stringify(s), { expirationTtl: 60 * 60 * 24 * 30 });
    return new Response("ok");
  },
};
`;
  }
  let n = 0; const newId = (sc) => { let id; do id = "step" + (++n); while (sc.steps[id]); return id; };

  const api = { validate, start, press, type, fill, layout, toAiogram, toWorker, newId };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BotsEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
