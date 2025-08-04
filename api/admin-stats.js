export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST']);
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
    const { pin } = req.body || {};
    const adminPin = process.env.ADMIN_PIN;
    if (!adminPin || pin !== adminPin) return res.status(401).json({ error: 'Unauthorized' });

    const redisURL = process.env.UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!redisURL || !redisToken) return res.status(200).json({ stats: {} });

    // Gather simple counters
    const keys = ['stats:index:views', 'stats:protokol:views', 'stats:contact:submit'];
    const pipelineBody = keys.map(k => ['GET', k]);
    const r = await fetch(`${redisURL}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(pipelineBody)
    });
    const data = await r.json();
    const stats = {};
    keys.forEach((k, i) => {
      const v = Array.isArray(data) && data[i] && data[i].result ? Number(data[i].result) : 0;
      stats[k] = v;
    });
    return res.status(200).json({ stats });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server error' });
  }
}