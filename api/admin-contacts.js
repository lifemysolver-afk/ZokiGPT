export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST']);
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
    const { pin, cursor, limit } = req.body || {};
    const adminPin = process.env.ADMIN_PIN;
    if (!adminPin || pin !== adminPin) return res.status(401).json({ error: 'Unauthorized' });

    const redisURL = process.env.UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!redisURL || !redisToken) return res.status(501).json({ error: 'Upstash nije podešen.' });

    const keyList = 'contacts:list';
    const count = Math.min(Number(limit) || 25, 200);
    const start = Number(cursor) || 0;

    // LRANGE list (Upstash REST allows /lrange/{key}/{start}/{stop})
    const stop = start + count - 1;
    const r = await fetch(`${redisURL}/lrange/${encodeURIComponent(keyList)}/${start}/${stop}`, {
      headers: { Authorization: `Bearer ${redisToken}` }
    });
    const data = await r.json();
    const items = Array.isArray(data.result) ? data.result.map(x => {
      try { return JSON.parse(x); } catch { return { raw: x }; }
    }) : [];
    return res.status(200).json({ items, nextCursor: items.length === count ? start + count : null });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server error' });
  }
}