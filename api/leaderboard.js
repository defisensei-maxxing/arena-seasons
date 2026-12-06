// Shared leaderboard on Vercel Blob. Each player is one blob whose *name* holds their score,
// so reads come from the list API (always fresh) and no file contents are ever fetched.
// Pathname: lb/<id>/<xp>_<secs>_<updatedMs>_<base64url name>
import { list, put, del } from "@vercel/blob";

const PREFIX = "lb/";
const SECS_PER_XP = 6;

const enc = s => Buffer.from(s, "utf8").toString("base64url");
const dec = s => { try { return Buffer.from(s, "base64url").toString("utf8"); } catch { return "Player"; } };
const cleanName = n => (String(n || "").replace(/[^\p{L}\p{N} _.\-]/gu, "").trim().slice(0, 20)) || "Player";

function parse(b) {
  const [, id, rest] = b.pathname.split("/");
  const [xp, secs, ts, nm] = (rest || "").split("_");
  if (!id || !nm) return null;
  return { id, xp: +xp || 0, secs: +secs || 0, ts: +ts || 0, name: dec(nm), url: b.url };
}

async function all() {
  const out = new Map(); let cursor;
  do {
    const r = await list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const b of r.blobs) {
      const e = parse(b); if (!e || e.id.startsWith("zztest")) continue;   // zztest*: deploy smoke tests
      const cur = out.get(e.id);
      if (!cur || e.ts > cur.ts) out.set(e.id, e);
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

async function mine(id) {
  const r = await list({ prefix: `${PREFIX}${id}/`, limit: 100 });
  const rows = r.blobs.map(parse).filter(Boolean).sort((a, b) => b.ts - a.ts);
  return { latest: rows[0] || null, urls: rows.map(e => e.url) };
}

function ranked(map) {
  return [...map.values()].sort((a, b) => b.xp - a.xp || a.ts - b.ts).map((e, i) => ({ rank: i + 1, id: e.id, name: e.name, xp: e.xp, secs: e.secs }));
}

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  try {
    if (req.method === "GET") {
      const rows = ranked(await all());
      const id = String(req.query.id || "");
      return res.status(200).json({ players: rows.length, top: rows.slice(0, 20), you: rows.find(e => e.id === id) || null });
    }
    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const id = String(body.id || "");
      if (!/^[a-z0-9]{8,32}$/i.test(id)) return res.status(400).json({ error: "bad id" });
      const name = cleanName(body.name);
      const now = Date.now();
      const { latest, urls } = await mine(id);
      // Playtime can only grow as fast as real time: 10 XP a minute, plus a little slack.
      const allowed = latest ? Math.ceil((now - latest.ts) / (SECS_PER_XP * 1000)) + 5 : 100;
      const claimed = Math.max(0, Math.floor(Number(body.xp) || 0));
      const xp = Math.min(claimed, (latest ? latest.xp : 0) + allowed);
      const secs = xp * SECS_PER_XP;
      if (latest && latest.xp === xp && latest.name === name) return res.status(200).json({ ok: true, xp, capped: xp < claimed });
      await put(`${PREFIX}${id}/${xp}_${secs}_${now}_${enc(name)}`, "1", { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "text/plain" });
      if (urls.length) await del(urls).catch(() => {});
      return res.status(200).json({ ok: true, xp, capped: xp < claimed });
    }
    res.setHeader("allow", "GET, POST");
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: "leaderboard unavailable" });
  }
}
