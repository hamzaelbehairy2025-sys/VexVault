const fs = require('fs');
const bcrypt = require('bcryptjs');

const USERS_FILE = './data/users.json';

/**
 * Simple header-based auth middleware.
 * Expects: Authorization: Basic base64(email:password)
 */
async function requireAdmin(req, res, next) {
  const header = req.headers['authorization'] || '';
  if (!header.startsWith('Basic '))
    return res.status(401).json({ error: 'unauthorized' });

  try {
    const decoded  = Buffer.from(header.slice(6), 'base64').toString('utf8');
    const [email, ...rest] = decoded.split(':');
    const password = rest.join(':');

    const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    const user  = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || !user.isAdmin)
      return res.status(403).json({ error: 'forbidden' });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(403).json({ error: 'forbidden' });

    req.adminUser = user;
    next();
  } catch {
    return res.status(401).json({ error: 'unauthorized' });
  }
}

module.exports = { requireAdmin };
