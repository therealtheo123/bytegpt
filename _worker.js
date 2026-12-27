const PAGE = String.raw`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content"><title>ByteGPT</title><style>
*{box-sizing:border-box}html,body{height:100%;margin:0}
body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#212121;color:#ececec;display:flex;height:100dvh;overflow:hidden}
#bg{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
aside{width:260px;flex:none;background:#171717;display:flex;flex-direction:column;gap:8px;padding:10px;overflow-y:auto}
.item{display:flex;border-radius:10px;flex:none}.item.on,.item:hover{background:#2f2f2f}
.item button{background:none;border:0;color:#ececec;font:14px system-ui,sans-serif;cursor:pointer;padding:9px 10px}
.item .open{flex:1;min-width:0;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.item .del{color:#9b9b9b}
.app{flex:1;min-width:0;display:flex;flex-direction:column}
header{display:flex;align-items:center;gap:8px;padding:10px 12px;flex-wrap:wrap}
header strong{font-size:18px;margin-right:4px}
select,.btn{background:#2f2f2f;color:#ececec;border:1px solid #424242;border-radius:999px;padding:7px 12px;font:14px system-ui,sans-serif;text-decoration:none;cursor:pointer}
.right{margin-left:auto}
#menu{display:none}
#test{background:#5a4300;text-align:center;padding:8px;font-size:14px}#test a{color:#fff}#test[hidden]{display:none}
@media(max-width:700px){#menu{display:block}aside{position:fixed;inset:0 auto 0 0;z-index:5;display:none;box-shadow:0 0 0 100vmax rgba(0,0,0,.5)}body.open aside{display:flex}}
#chat{flex:1;overflow-y:auto;padding:16px}
.col{max-width:768px;margin:0 auto;width:100%}
#empty{text-align:center;font-size:28px;margin-top:22vh}
.msg{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;margin:0 0 24px}
.bot{background:rgba(33,33,33,.85);border-radius:16px;padding:6px 10px}
.user{background:#303030;border-radius:22px;padding:10px 18px;width:fit-content;max-width:80%;margin-left:auto}
footer{padding:0 12px 10px}
form{display:flex;align-items:flex-end;gap:8px;background:#303030;border-radius:28px;padding:8px 8px 8px 18px}
textarea{flex:1;background:none;border:0;outline:0;resize:none;color:#ececec;font:16px/1.5 system-ui,sans-serif;max-height:160px;padding:8px 0}
form button{width:40px;height:40px;flex:none;border:0;border-radius:50%;background:#fff;color:#000;font-size:20px;cursor:pointer}
form button:disabled{opacity:.35;cursor:default}
small{display:block;text-align:center;color:#9b9b9b;font-size:12px;margin-top:8px}
</style></head><body>
<canvas id="bg" aria-hidden="true"></canvas>
<aside id="side"><button type="button" class="btn" id="new">+ New chat</button><div id="history"></div></aside>
<div class="app">
<header><button type="button" class="btn" id="menu">Chats</button><strong>ByteGPT</strong>
<select id="personality" aria-label="Personality"><option value="normal">Normal</option><option value="funny">Funny</option><option value="dark">Dark</option><option value="hacker">Hacker</option><option value="npc">NPC</option></select>
<select id="bot" aria-label="Bot"><option value="fast">Fast Bot</option><option value="smart">Smart Bot</option></select>
<span class="right"><a class="btn" href="/admin">Admin</a></span></header>
<div id="test" hidden>Fallback test mode: replies come from the built-in bot. <a href="/">Exit test</a></div>
<main id="chat"><div class="col" id="list"><div id="empty">What can I help with?</div></div></main>
<footer><div class="col"><form id="form"><textarea id="message" rows="1" placeholder="Ask ByteGPT" aria-label="Message"></textarea><button id="send" aria-label="Send">&#8593;</button></form>
<small>Chats are saved in this browser, logged, and visible to the site admin.</small></div></footer>
</div>
<script>
function offlineReply(message, personality) {
  const t = String(message).toLowerCase().trim();
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const has = (re) => re.test(t);
  let out;
  const math = t.replace(/^(what is|what's|whats|calculate|solve)\s+/, "").replace(/[?=]+$/, "").replace(/(\d)\s*x\s*(?=\d)/g, "$1*").replace(/plus/g, "+").replace(/minus/g, "-").replace(/times/g, "*").replace(/divided by/g, "/").trim();
  if (/^[\d\s.+\-*\/()]+$/.test(math) && /\d\s*\)*\s*[+\-*\/]/.test(math)) {
    try {
      const n = Function('"use strict"; return (' + math + ")")();
      out = Number.isFinite(n) ? math + " = " + Math.round(n * 1e10) / 1e10 : "That one has no number answer.";
    } catch (e) { out = "I couldn't read that sum."; }
  }
  else if (has(/\b(your name|who are you)\b/)) out = "I'm ByteGPT.";
  else if (has(/\b(time)\b.*\?|what time/)) out = "It's " + new Date().toLocaleTimeString() + " on your device.";
  else if (has(/\b(what day|date|today)\b/)) out = "Today is " + new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }) + ".";
  else if (has(/\bjoke\b/)) out = pick(["Why do programmers prefer dark mode? Because light attracts bugs.", "There are 10 kinds of people: those who read binary and those who don't.", "I would tell you a UDP joke, but you might not get it."]);
  else if (has(/\b(flip|coin)\b/)) out = "The coin landed on " + pick(["heads", "tails"]) + ".";
  else if (has(/\b(dice|die|roll)\b/)) out = "You rolled a " + (1 + Math.floor(Math.random() * 6)) + ".";
  else if (has(/^(hi|hello|hey|yo|sup)\b/)) out = pick(["Hello! What can I do for you?", "Hi there!", "Hey! Ask me something."]);
  else if (has(/how are you/)) out = "Running fine, thanks. How are you?";
  else if (has(/\b(thanks|thank you)\b/)) out = "You're welcome!";
  else if (has(/\b(bye|goodbye)\b/)) out = "Goodbye!";
  else if (has(/\bhelp\b|what can you do/)) out = "Offline, I can do sums, tell the time and date, flip a coin, roll a die, tell jokes and chat a little.";
  else out = "I can't answer that offline. Try a sum, the time, a joke, a coin flip or a dice roll.";
  const style = { funny: ["", " (ba dum tss)"], dark: ["From the shadows... ", ""], hacker: ["> ", " [OK]"], npc: ["Greetings, traveler. ", " Now, about that quest..."] };
  const s = style[personality] || ["", ""];
  return s[0] + out + s[1];
}
const $ = (id) => document.getElementById(id);
const box = $("message"), list = $("list"), chat = $("chat"), btn = $("send"), empty = $("empty");
const testing = new URLSearchParams(location.search).has("fallbacktest");
$("test").hidden = !testing;
let chats = [], current = null, busy = false;
try { const s = JSON.parse(localStorage.getItem("chats")); if (Array.isArray(s)) chats = s; } catch (e) {}
function save() { try { localStorage.setItem("chats", JSON.stringify(chats.slice(0, 50))); } catch (e) {} }
function add(text, type) {
  const d = document.createElement("div");
  d.className = "msg " + type;
  d.textContent = text;
  list.appendChild(d);
  chat.scrollTop = chat.scrollHeight;
  return d;
}
function show() {
  list.querySelectorAll(".msg").forEach((m) => m.remove());
  empty.hidden = !!current;
  if (current) current.msgs.forEach((m) => add(m.text, m.type));
  const h = $("history");
  h.textContent = "";
  chats.forEach((c) => {
    const row = document.createElement("div");
    row.className = "item" + (c === current ? " on" : "");
    const open = document.createElement("button");
    open.className = "open"; open.textContent = c.title;
    open.onclick = () => { current = c; document.body.classList.remove("open"); show(); };
    const del = document.createElement("button");
    del.className = "del"; del.textContent = "\u00d7"; del.setAttribute("aria-label", "Delete chat");
    del.onclick = () => { if (!confirm("Delete this chat from your browser?")) return; chats = chats.filter((x) => x !== c); if (current === c) current = null; save(); show(); };
    row.append(open, del);
    h.appendChild(row);
  });
}
function size() { box.style.height = "auto"; box.style.height = box.scrollHeight + "px"; }
async function send() {
  const text = box.value.trim();
  if (!text || busy) return;
  busy = true; btn.disabled = true;
  if (!current) { current = { title: text.slice(0, 40), msgs: [] }; chats.unshift(current); }
  const c = current;
  c.msgs.push({ type: "user", text: text });
  const reply = { type: "bot", text: "Thinking..." };
  c.msgs.push(reply);
  box.value = ""; size(); save(); show();
  const personality = $("personality").value;
  try {
    const r = await fetch(testing ? "/api/fallback-test" : "/api/chat", { method: "POST", body: JSON.stringify({ message: text, personality: personality, model: $("bot").value }) });
    if (!r.ok) throw new Error("unavailable");
    reply.text = await r.text();
  } catch (e) { reply.text = "(Offline reply) " + offlineReply(text, personality); }
  busy = false; btn.disabled = false; save(); show();
}
$("form").addEventListener("submit", (e) => { e.preventDefault(); send(); });
box.addEventListener("input", size);
box.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
$("new").addEventListener("click", () => { current = null; document.body.classList.remove("open"); show(); box.focus(); });
$("menu").addEventListener("click", (e) => { e.stopPropagation(); document.body.classList.toggle("open"); });
$("chat").addEventListener("click", () => document.body.classList.remove("open"));
show();

const canvas = $("bg"), ctx = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let w = 0, h = 0, dots = [];
function reset() {
  const scale = window.devicePixelRatio || 1;
  w = innerWidth; h = innerHeight;
  canvas.width = w * scale; canvas.height = h * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const n = Math.min(90, Math.floor(w * h / 14000));
  dots = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5 }));
}
function draw() {
  ctx.clearRect(0, 0, w, h);
  for (let i = 0; i < dots.length; i++) {
    const a = dots[i];
    a.x += a.vx; a.y += a.vy;
    if (a.x < 0 || a.x > w) a.vx *= -1;
    if (a.y < 0 || a.y > h) a.vy *= -1;
    ctx.fillStyle = "rgba(0,255,170,.7)";
    ctx.beginPath(); ctx.arc(a.x, a.y, 1.8, 0, 7); ctx.fill();
    for (let j = i + 1; j < dots.length; j++) {
      const b = dots[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) {
        ctx.strokeStyle = "rgba(0,255,170," + (0.25 * (1 - d / 130)) + ")";
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
  }
  if (!still) requestAnimationFrame(draw);
}
addEventListener("resize", () => { reset(); if (still) draw(); });
reset(); draw();
</script></body></html>`;
const P = {
  normal: "You are helpful and intelligent.",
  funny: "You are sarcastic and funny.",
  dark: "You are mysterious and dramatic.",
  hacker: "You speak like an elite hacker.",
  npc: "You are a video game NPC with quests."
};
const DAY = 86400000;
const LIMIT = 200;
const usedToday = async (env) => (await env.DB.prepare("SELECT COUNT(*) AS n FROM chats WHERE at >= ?").bind(Math.floor(Date.now() / DAY) * DAY).first()).n;
const say = (t, status = 200) => new Response(t, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
const enc = new TextEncoder();
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const sha = async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
async function sign(value, secret) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(value)));
}
const NAME = /^[a-z0-9_-]{3,32}$/;
const isAdmin = async (env, u) => !!(await env.DB.prepare("SELECT 1 AS x FROM admins WHERE username = ?").bind(u).first());
function page(body, status = 200, centered = false) {
  const css = 'body{font-family:system-ui,sans-serif;background:#212121;color:#ececec;margin:0;padding:16px}main{max-width:900px;margin:auto}main.center{max-width:320px;min-height:calc(100vh - 32px);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}main.center form{display:flex;flex-direction:column;gap:8px;width:100%}input,button,a.btn{font:16px system-ui,sans-serif;padding:10px 16px;margin:4px 0;box-sizing:border-box;border-radius:999px;border:1px solid #424242;background:#303030;color:#ececec}button{cursor:pointer}main.center button{background:#fff;color:#000}a.btn{display:inline-block;text-decoration:none}.usage{background:#303030;border-radius:16px;padding:16px;margin:12px 0}.usage b{display:block;font-size:32px}table{width:100%;border-collapse:collapse;margin-bottom:24px}td,th{border:1px solid #424242;padding:6px;text-align:left;vertical-align:top;white-space:pre-wrap;word-break:break-word}';
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ByteGPT Admin</title><style>' + css + '</style></head><body><main' + (centered ? ' class="center"' : '') + '>' + body + '</main></body></html>';
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'", "referrer-policy": "same-origin", "x-content-type-options": "nosniff" } });
}
const HOME = '<a class="btn" href="/">Home</a>';
const form = (note) => page('<h1>Admin sign in</h1><p>' + note + '</p><form method="post" action="/admin/login"><input name="username" placeholder="Username" required autocomplete="username" autocapitalize="none" spellcheck="false"><input type="password" name="password" placeholder="Password" required autocomplete="current-password"><button>Sign in</button></form><p>' + HOME + '</p>', note ? 401 : 200, true);
const go = (cookie) => new Response(null, { status: 303, headers: { location: "/admin", "set-cookie": cookie, "cache-control": "no-store" } });
const cookie = (v, age) => "admin=" + v + "; Path=/admin; Max-Age=" + age + "; HttpOnly; Secure; SameSite=Strict";

async function session(request, env) {
  const m = (request.headers.get("cookie") || "").match(/(?:^|; )admin=([0-9]+)[.]([a-z0-9_-]+)[.]([0-9a-f]+)/);
  if (!m || Number(m[1]) < Date.now() || !same(m[3], await sign(m[1] + "." + m[2], env.ADMIN_PASSWORD))) return null;
  return await isAdmin(env, m[2]) ? m[2] : null;
}

async function admin(request, env, url) {
  const pass = env.ADMIN_PASSWORD;
  if (!pass || pass.length < 12 || !env.DB) return page("<h1>Admin is not set up</h1><p>Add a secret named ADMIN_PASSWORD with at least 12 characters, then redeploy.</p><p>" + HOME + "</p>", 200, true);
  if (request.method === "POST") {
    if (request.headers.get("origin") !== url.origin) return say("Forbidden", 403);
    if (url.pathname === "/admin/logout") return go(cookie("", 0));
    if (url.pathname === "/admin/users") {
      const me = await session(request, env);
      if (!me) return form("Please sign in again.");
      const data = await request.formData().catch(() => null);
      const name = String(data?.get("username") ?? "").trim().toLowerCase();
      if (data?.get("action") === "remove") {
        if (name !== me) await env.DB.prepare("DELETE FROM admins WHERE username = ?").bind(name).run();
      } else {
        if (!NAME.test(name)) return page("<h1>Username not added</h1><p>Use 3 to 32 letters, numbers, dashes or underscores.</p><p><a class=\"btn\" href=\"/admin\">Back</a></p>", 400, true);
        await env.DB.prepare("INSERT OR IGNORE INTO admins (username) VALUES (?)").bind(name).run();
      }
      return new Response(null, { status: 303, headers: { location: "/admin" } });
    }
    if (url.pathname !== "/admin/login") return say("Not found", 404);
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const now = Date.now();
    const fails = await env.DB.prepare("SELECT COUNT(*) AS n FROM logins WHERE ip = ? AND ok = 0 AND at > ?").bind(ip, now - 900000).first();
    if (fails.n >= 5) return page("<h1>Too many attempts</h1><p>Wait 15 minutes and try again.</p><p>" + HOME + "</p>", 429, true);
    const data = await request.formData().catch(() => null);
    const user = String(data?.get("username") ?? "").trim().toLowerCase().slice(0, 32);
    const passOk = same(await sha(String(data?.get("password") ?? "")), await sha(pass));
    const ok = passOk && NAME.test(user) && await isAdmin(env, user);
    await env.DB.prepare("INSERT INTO logins (at, ip, ok, username) VALUES (?, ?, ?, ?)").bind(now, ip, ok ? 1 : 0, user).run();
    if (!ok) return form("Wrong username or password.");
    const value = (now + 3600000) + "." + user;
    return go(cookie(value + "." + await sign(value, pass), 3600));
  }
  if (url.pathname !== "/admin") return say("Not found", 404);
  const me = await session(request, env);
  if (!me) return form("");
  const old = Date.now() - 30 * DAY;
  await env.DB.batch([env.DB.prepare("DELETE FROM chats WHERE at < ?").bind(old), env.DB.prepare("DELETE FROM logins WHERE at < ?").bind(old)]);
  const used = await usedToday(env);
  const usage = '<div class="usage">Messages left today<b>' + Math.max(0, LIMIT - used) + ' of ' + LIMIT + '</b>' + used + ' used. Resets at 00:00 UTC.</div>';
  const chats = (await env.DB.prepare("SELECT * FROM chats ORDER BY id DESC LIMIT 100").all()).results;
  const logins = (await env.DB.prepare("SELECT * FROM logins ORDER BY id DESC LIMIT 50").all()).results;
  const admins = (await env.DB.prepare("SELECT username FROM admins ORDER BY username").all()).results;
  const users = '<h2>Allowed users</h2><table>' + admins.map((a) => '<tr><td>' + esc(a.username) + '</td><td>' + (a.username === me ? 'You' : '<form method="post" action="/admin/users"><input type="hidden" name="action" value="remove"><input type="hidden" name="username" value="' + esc(a.username) + '"><button>Remove</button></form>') + '</td></tr>').join("") + '</table><form method="post" action="/admin/users"><input name="username" placeholder="New username" required autocapitalize="none" spellcheck="false"> <button>Add user</button></form>';
  const when = (t) => new Date(t).toISOString().slice(0, 19).replace("T", " ") + " UTC";
  const table = (heads, rows) => "<table><tr>" + heads.map((h) => "<th>" + h + "</th>").join("") + "</tr>" + rows.map((r) => "<tr>" + r.map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>").join("") + "</table>";
  return page('<h1>Logs</h1><p>' + HOME + ' <a class="btn" href="/?fallbacktest=1">Test fallback</a></p><form method="post" action="/admin/logout"><button>Sign out</button></form>' + usage + users + '<h2>Chats (latest 100)</h2>' + table(["Time", "Mode", "Message", "Reply", "Worked"], chats.map((c) => [when(c.at), c.personality, c.message, c.reply, c.ok ? "yes" : "no"])) + "<h2>Sign-in attempts (latest 50)</h2>" + table(["Time", "Username", "IP address", "Result"], logins.map((l) => [when(l.at), l.username, l.ip, l.ok ? "signed in" : "failed"])));
}

async function chat(request, env, ctx) {
  if (request.method !== "POST") return say("Use POST.", 405);
  const body = await request.json().catch(() => ({}));
  const message = String(body.message ?? "").trim().slice(0, 2000);
  if (!message) return say("Please send a message.", 400);
  const key = env.OPENAI_API_KEY || env.OPENAI_KEY;
  if (!key) return say("No OpenAI key is set for this site.", 500);
  if (env.DB && await usedToday(env).catch(() => 0) >= LIMIT) return say("The daily message limit has been reached. Please try again tomorrow.", 429);
  const mode = Object.hasOwn(P, String(body.personality).toLowerCase()) ? String(body.personality).toLowerCase() : "normal";
  const smart = /smart/i.test(String(body.model));
  const done = (reply, ok, status = 200) => {
    if (env.DB) ctx.waitUntil(env.DB.prepare("INSERT INTO chats (at, personality, message, reply, ok) VALUES (?, ?, ?, ?, ?)").bind(Date.now(), mode, message, reply, ok ? 1 : 0).run().catch((e) => console.error(e)));
    return say(reply, status);
  };
  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + key },
      body: JSON.stringify({ model: "gpt-6-luna", reasoning_effort: smart ? "low" : "none", max_completion_tokens: smart ? 1500 : 500, messages: [{ role: "system", content: "Your name is ByteGPT. " + P[mode] }, { role: "user", content: message }] })
    });
    if (!r.ok) {
      const e = await r.json().catch(() => ({}));
      return done("OpenAI refused the request (error " + r.status + (e.error?.code ? ", " + e.error.code : "") + ").", false, 502);
    }
    const data = await r.json();
    return done(data.choices?.[0]?.message?.content || "No reply received.", true);
  } catch { return done("Could not reach OpenAI.", false, 502); }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/chat") return chat(request, env, ctx);
    if (url.pathname === "/api/fallback-test") return say("Test failure.", 503);
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) return admin(request, env, url);
    if (url.pathname === "/" || url.pathname === "/index.html") return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
    return env.ASSETS.fetch(request);
  }
};
