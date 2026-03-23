const express  = require('express');
const path     = require('path');
const fs       = require('fs');
const bcrypt   = require('bcryptjs');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Ensure data & upload dirs exist ───────────────────────────────────────────
const dirs = [
  './data',
  './uploads/jars',
  './uploads/zips',
  './uploads/images'
];
dirs.forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

// ── Ensure data JSON files exist ──────────────────────────────────────────────
const FILES = {
  users:         './data/users.json',
  plugins:       './data/plugins.json',
  resourcepacks: './data/resourcepacks.json'
};
if (!fs.existsSync(FILES.users))         fs.writeFileSync(FILES.users,         '[]');
if (!fs.existsSync(FILES.plugins))       fs.writeFileSync(FILES.plugins,       '[]');
if (!fs.existsSync(FILES.resourcepacks)) fs.writeFileSync(FILES.resourcepacks, '[]');

// ── Seed admin account ────────────────────────────────────────────────────────
(async () => {
  const users = JSON.parse(fs.readFileSync(FILES.users, 'utf8'));
  const adminEmail = 'hamza.elbehairy2025@gmail.com';
  if (!users.find(u => u.email === adminEmail)) {
    const hash = await bcrypt.hash('hamza2025@2025', 10);
    users.push({
      id:        'admin-001',
      username:  'Hamza',
      email:     adminEmail,
      password:  hash,
      isAdmin:   true,
      createdAt: new Date().toISOString()
    });
    fs.writeFileSync(FILES.users, JSON.stringify(users, null, 2));
    console.log('✔ Admin account seeded.');
  }
})();

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/plugins',      require('./routes/plugins'));
app.use('/api/resourcepacks',require('./routes/resourcepacks'));

// ── SPA fallback ──────────────────────────────────────────────────────────────
app.get('*', (req, res) => {
  // Only serve HTML pages we have, else 404
  const page = req.path === '/' ? 'index' : req.path.replace('/', '').replace('.html','');
  const file = path.join(__dirname, 'public', `${page}.html`);
  if (fs.existsSync(file)) {
    res.sendFile(file);
  } else {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
});

app.listen(PORT, () => {
  console.log(`\n🔴 VexVault running at http://localhost:${PORT}\n`);
});
