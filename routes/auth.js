const express  = require('express');
const bcrypt   = require('bcryptjs');
const fs       = require('fs');
const { v4: uuidv4 } = require('uuid');
const { sendVerificationCode } = require('../mailer');
const router   = express.Router();

const USERS_FILE   = './data/users.json';
const PENDING_FILE = './data/pending.json';

const readUsers   = () => JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
const saveUsers   = (u) => fs.writeFileSync(USERS_FILE, JSON.stringify(u, null, 2));
const readPending = () => {
  if (!fs.existsSync(PENDING_FILE)) fs.writeFileSync(PENDING_FILE, '[]');
  return JSON.parse(fs.readFileSync(PENDING_FILE, 'utf8'));
};
const savePending = (p) => fs.writeFileSync(PENDING_FILE, JSON.stringify(p, null, 2));

const ALLOWED_DOMAINS = ['gmail.com','yahoo.com','hotmail.com','outlook.com','icloud.com','proton.me','protonmail.com','live.com'];

function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email); }
function isAllowedDomain(email) { return ALLOWED_DOMAINS.includes(email.split('@')[1]?.toLowerCase()); }
function generateCode() { return String(Math.floor(100000 + Math.random() * 900000)); }

// Step 1 — send code
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ error: 'all_fields_required' });
  if (!isValidEmail(email))             return res.status(400).json({ error: 'invalid_email' });
  if (!isAllowedDomain(email))          return res.status(400).json({ error: 'invalid_domain' });
  if (password.length < 6)              return res.status(400).json({ error: 'password_too_short' });

  const users = readUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase()))
    return res.status(409).json({ error: 'already_registered' });

  const code    = generateCode();
  const hash    = await bcrypt.hash(password, 10);
  const expires = Date.now() + 10 * 60 * 1000;

  let pending = readPending().filter(p => p.email.toLowerCase() !== email.toLowerCase());
  pending.push({ username, email: email.toLowerCase(), password: hash, code, expires });
  savePending(pending);

  try { await sendVerificationCode(email, code, username); }
  catch { return res.status(500).json({ error: 'email_send_failed' }); }

  return res.json({ success: true, message: 'code_sent' });
});

// Step 2 — verify code
router.post('/verify', async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: 'all_fields_required' });

  let pending = readPending();
  const entry = pending.find(p => p.email === email.toLowerCase());

  if (!entry)                    return res.status(404).json({ error: 'no_pending' });
  if (Date.now() > entry.expires) return res.status(410).json({ error: 'code_expired' });
  if (entry.code !== code.trim()) return res.status(401).json({ error: 'wrong_code' });

  const users = readUsers();
  if (users.find(u => u.email === entry.email)) return res.status(409).json({ error: 'already_registered' });

  const newUser = { id: uuidv4(), username: entry.username, email: entry.email, password: entry.password, isAdmin: false, verified: true, createdAt: new Date().toISOString() };
  users.push(newUser);
  saveUsers(users);
  savePending(pending.filter(p => p.email !== entry.email));

  return res.json({ success: true, user: { id: newUser.id, username: newUser.username, email: newUser.email, isAdmin: newUser.isAdmin } });
});

// Resend code
router.post('/resend', async (req, res) => {
  const { email } = req.body;
  let pending = readPending();
  const entry = pending.find(p => p.email === email.toLowerCase());
  if (!entry) return res.status(404).json({ error: 'no_pending' });

  entry.code    = generateCode();
  entry.expires = Date.now() + 10 * 60 * 1000;
  savePending(pending);

  try { await sendVerificationCode(email, entry.code, entry.username); }
  catch { return res.status(500).json({ error: 'email_send_failed' }); }

  return res.json({ success: true });
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'all_fields_required' });

  const users = readUsers();
  const user  = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return res.status(404).json({ error: 'not_found' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ error: 'wrong_password' });

  return res.json({ success: true, user: { id: user.id, username: user.username, email: user.email, isAdmin: user.isAdmin } });
});

module.exports = router;
