// First access list for Ngoma na Marafiki (added 21 Dec 2026): people leave a name and WhatsApp number to get tickets first.
//   POST /api/firstaccess {name, phone, party, email, news, web}  -> joins the list (the same number again just updates its row)
//   GET  /api/firstaccess  (header x-admin-key)      -> the whole list, for the team's inbox page
//   POST /api/firstaccess {key, remove: phone}       -> takes a number off the list (inbox page)
// Lives in the D1 database bound as DB, table "first_access". The list is only ever shown with the ADMIN_KEY.
// email is optional; news = 1 means they ticked "Tell me about other Flavor shows too" (both added 23 Dec 2026).
// Only people with news = 1 may be contacted about anything other than Ngoma na Marafiki.
// "web" is a hidden box people never see; only bots fill it in.
const H = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: H });
const LAST_DAY = "2026-12-23"; // first access ended 24 Dec 2026 when tickets opened to everyone; the list stays for the inbox
const PARTY = ["1", "2", "3-5", "6+"];

async function hash(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function isAdmin(key, env) {
  const want = String(env.ADMIN_KEY || "").trim(); // a stray space or line break when saving it does not count
  key = String(key || "");
  if (want.length < 16 || key.length !== want.length) return false;
  let d = 0;
  for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ key.charCodeAt(i);
  return d === 0;
}
const clean = (s, max) => String(s || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

// 0712 345 678, 712345678, 254712345678 and +254 712 345 678 all become 254712345678; other countries need their code
export function number(raw) {
  const s = String(raw || "").trim();
  if (!/^[+\d][\d\s().-]*$/.test(s)) return null;
  let d = s.replace(/\D/g, "");
  if (s[0] === "+" || d.startsWith("00")) d = d.replace(/^00/, "");
  else if (/^0[17]\d{8}$/.test(d)) return "254" + d.slice(1);
  else if (/^[17]\d{8}$/.test(d)) return "254" + d;
  else if (d[0] === "0") return null;
  else if (d.length < 11) return null;
  if (d.startsWith("254")) { d = d.replace(/^2540/, "254"); return /^254[17]\d{8}$/.test(d) ? d : null; }
  return /^[1-9]\d{7,14}$/.test(d) ? d : null;
}

// optional: empty is fine (""), a wrong-looking one is null
export function mail(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "";
  return s.length <= 120 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;.]{2,}$/.test(s) ? s : null;
}

let ready = false; // table checked once per running copy
async function setup(db) {
  if (ready) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS first_access (phone TEXT PRIMARY KEY, name TEXT NOT NULL, party TEXT NOT NULL, ip TEXT, at TEXT NOT NULL)").run();
  const cols = ((await db.prepare("PRAGMA table_info(first_access)").all()).results || []).map((c) => c.name);
  if (!cols.includes("email")) { try { await db.prepare("ALTER TABLE first_access ADD COLUMN email TEXT NOT NULL DEFAULT ''").run(); } catch (e) {} }
  if (!cols.includes("news")) { try { await db.prepare("ALTER TABLE first_access ADD COLUMN news INTEGER NOT NULL DEFAULT 0").run(); } catch (e) {} }
  ready = true;
}

export async function onRequest({ request, env }) {
  const db = env.DB;
  if (!db) return out({ ok: false, error: "not-ready" }, 503);
  try {
    await setup(db);
    if (request.method === "GET") {
      if (!isAdmin(request.headers.get("x-admin-key"), env)) return out({ ok: false, error: "locked" }, 403);
      const list = (await db.prepare("SELECT phone, name, party, email, news, at FROM first_access ORDER BY at DESC LIMIT 20000").all()).results || [];
      return out({ ok: true, list });
    }
    if (request.method !== "POST") return out({ ok: false, error: "method" }, 405);
    let body = {};
    try { body = (await request.json()) || {}; } catch (e) {}
    if (body.remove !== undefined) {
      if (!isAdmin(body.key, env)) return out({ ok: false, error: "locked" }, 403);
      await db.prepare("DELETE FROM first_access WHERE phone = ?").bind(String(body.remove)).run();
      return out({ ok: true });
    }
    const day = new Date(Date.now() + 108e5).toISOString().slice(0, 10);
    if (day > LAST_DAY) return out({ ok: false, error: "closed" }, 403);
    if (body.web) return out({ ok: true });
    const name = clean(body.name, 60), phone = number(body.phone), email = mail(body.email), news = body.news === true ? 1 : 0, party = PARTY.includes(body.party) ? body.party : null;
    if (!name) return out({ ok: false, error: "name" }, 400);
    if (!phone) return out({ ok: false, error: "phone" }, 400);
    if (email === null) return out({ ok: false, error: "email" }, 400);
    if (!party) return out({ ok: false, error: "party" }, 400);
    // many phones share one mobile connection, so the daily cap per connection is generous
    const ip = await hash((request.headers.get("cf-connecting-ip") || "") + "|" + day);
    const used = await db.prepare("SELECT COUNT(*) AS n FROM first_access WHERE ip = ?").bind(ip).first();
    if (used && used.n >= 150) return out({ ok: false, error: "busy" }, 429);
    await db.prepare("INSERT INTO first_access (phone, name, party, ip, at, email, news) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7) ON CONFLICT(phone) DO UPDATE SET name = ?2, party = ?3, email = CASE WHEN ?6 = '' THEN email ELSE ?6 END, news = ?7")
      .bind(phone, name, party, ip, new Date().toISOString(), email, news).run();
    return out({ ok: true });
  } catch (e) {
    return out({ ok: false, error: "failed" }, 500);
  }
}
