export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST']);
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
    const { key } = req.body || {};
    if (!key || !/^stats:[a-z]+:views$/.test(key)) {
      return res.status(400).json({ error: 'Invalid key' });
    }
    const redisURL = process.env.UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!redisURL || !redisToken) return res.status(200).json({ ok: true }); // no-op
    const r = await fetch(`${redisURL}/incr/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${redisToken}` }
    });
    const data = await r.json();
    return res.status(200).json({ ok: true, value: data.result });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server error' });
  }
}