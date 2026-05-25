// ICF Rescue - Lead Capture API (V2 - Drop Service Model)
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { name, email, phone, location, sqft, buildType, build, source, timestamp } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email required' });
    }

    const lead = {
      name, email, phone: phone || '', location: location || '',
      sqft: sqft || '', buildType: buildType || build || '',
      source: source || 'icfrescue.com',
      timestamp: timestamp || new Date().toISOString(),
      ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent']
    };

    console.log('NEW LEAD:', JSON.stringify(lead, null, 2));

    // Forward via email if configured
    const mailgunKey = process.env.MAILGUN_API_KEY;
    if (mailgunKey) {
      const notifyEmail = process.env.NOTIFY_EMAIL || 'cojo0290@gmail.com';
      try {
        const text = Object.entries(lead).filter(([k]) => k !== 'ip' && k !== 'userAgent').map(([k, v]) => `${k}: ${v}`).join('\n');
        const fd = new URLSearchParams();
        fd.append('from', 'ICF Rescue <leads@icfrescue.com>');
        fd.append('to', notifyEmail);
        fd.append('subject', `ICF Rescue Lead: ${name} - ${location || 'no location'}`);
        fd.append('text', text);
        await fetch('https://api.mailgun.net/v3/icfrescue.com/messages', {
          method: 'POST',
          headers: { 'Authorization': `Basic ${Buffer.from(`api:${mailgunKey}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
          body: fd
        });
      } catch (e) { console.error('Email failed:', e.message); }
    }

    return res.status(200).json({
      success: true,
      message: 'Got it! I\'ll review your project and get back to you with a free takeoff estimate within 24 hours.'
    });

  } catch (err) {
    console.error('API Error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}