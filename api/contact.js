export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST']);
      return res.status(405).json({ error: 'Method Not Allowed' });
    }

    // Basic validation & honeypot
    const { name, email, subject, message, company } = req.body || {};
    if (company) return res.status(200).json({ ok: true }); // honeypot triggered (pretend success)
    if (!name || !email || !message) return res.status(400).json({ error: 'Nedostaju obavezna polja.' });
    if (String(message).length > 5000) return res.status(413).json({ error: 'Poruka preduga.' });

    // Rate limit (Upstash Redis if configured)
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    const redisURL = process.env.UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (redisURL && redisToken) {
      try {
        const key = `rl:contact:${ip}`;
        const windowSec = 60; // 1 min window
        const maxReq = 5;     // 5 requests/min/IP
        const r = await fetch(`${redisURL}/pipeline`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify([
            ['INCR', key],
            ['EXPIRE', key, windowSec]
          ])
        });
        const data = await r.json();
        const count = Array.isArray(data) && data[0] && data[0].result ? Number(data[0].result) : 1;
        if (count > maxReq) return res.status(429).json({ error: 'Previše zahteva. Pokušaj kasnije.' });
      } catch (e) {
        console.warn('Rate limit error (ignored):', e.message);
      }
    }

    // Persist contact in Upstash list (optional)
    if (redisURL && redisToken) {
      try {
        const keyList = 'contacts:list';
        const payload = JSON.stringify({ name, email, subject, message, ip, ts: Date.now() });
        await fetch(`${redisURL}/lpush/${encodeURIComponent(keyList)}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${redisToken}`,
                     'Content-Type': 'application/json' },
          body: JSON.stringify([payload])
        });
      } catch (e) { console.warn('Persist error (ignored):', e.message); }
    }

    // Send email via Resend
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    const TO_EMAIL = process.env.TO_EMAIL;
    const FROM_EMAIL = process.env.FROM_EMAIL || 'no-reply@zoki-reset.dev';

    if (!RESEND_API_KEY || !TO_EMAIL) {
      return res.status(501).json({ error: 'Email slanje nije podešeno.' });
    }

    const payload = {
      from: `Zoki Reset <${FROM_EMAIL}>`,
      to: [TO_EMAIL],
      subject: subject ? `[Kontakt] ${subject}` : '[Kontakt] Nova poruka',
      html: `<p><strong>Ime:</strong> ${escapeHtml(name)}</p>
             <p><strong>Email:</strong> ${escapeHtml(email)}</p>
             <p><strong>Poruka:</strong><br>${escapeHtml(message).replace(/\\n/g,'<br>')}</p>
             <p><small>IP: ${escapeHtml(ip)}</small></p>`,
      reply_to: email
    };

    const send = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify(payload)
    });
    const result = await send.json();
    if (!send.ok) {
      console.error('Resend error:', result);
      return res.status(502).json({ error: 'Greška pri slanju emaila.' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}

// Basic HTML escaping to prevent injection
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[m]);
}
