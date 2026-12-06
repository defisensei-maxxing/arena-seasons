// Points each screen at its soundtrack file on Vercel Blob (music/<name>.mp3).
import { list } from "@vercel/blob";
const NAMES = new Set(["menu", "clash", "warden", "floor"]);
export default async function handler(req, res) {
  const n = String(req.query.n || "");
  if (!NAMES.has(n)) return res.status(400).json({ error: "unknown track" });
  try {
    const r = await list({ prefix: `music/${n}.mp3`, limit: 5 });
    const b = r.blobs.find(x => x.pathname === `music/${n}.mp3`);
    if (!b) return res.status(404).json({ error: "track not uploaded yet" });
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");
    res.redirect(302, b.url);
  } catch (e) { res.status(500).json({ error: "lookup failed" }); }
}
