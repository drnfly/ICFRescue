const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/api/lead', (req, res) => {
  const { name, email, phone, location, sqft, buildType, build, source, timestamp } = req.body;
  if (!name || !email) return res.status(400).json({ success: false, error: 'Missing required fields' });

  const lead = {
    name, email, phone: phone || '', location: location || '',
    sqft: sqft || '', buildType: buildType || build || '',
    source: source || 'icfrescue.com',
    ts: timestamp || new Date().toISOString()
  };

  const d = path.join(__dirname, 'leads');
  if (!fs.existsSync(d)) fs.mkdirSync(d);
  fs.writeFileSync(path.join(d, `${Date.now()}.json`), JSON.stringify(lead, null, 2));
  console.log('✅ LEAD:', name, '-', location, '-', sqft, 'sqft');
  res.json({ success: true, message: 'Got it! I\'ll review your project and get back to you with a free takeoff estimate within 24 hours.' });
});

app.get('/api/leads', (req, res) => {
  const d = path.join(__dirname, 'leads');
  if (!fs.existsSync(d)) return res.json([]);
  const files = fs.readdirSync(d).sort().reverse().slice(0, 50);
  res.json(files.map(f => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))));
});

app.listen(PORT, () => {
  console.log(`\n🏗️  ICF Rescue running at http://localhost:${PORT}`);
  console.log(`   📧 Lead capture: POST http://localhost:${PORT}/api/lead`);
  console.log(`   📋 View leads:   GET  http://localhost:${PORT}/api/leads\n`);
});