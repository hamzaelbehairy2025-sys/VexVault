const express  = require('express');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const { v4: uuidv4 } = require('uuid');
const { requireAdmin } = require('../middleware/authMiddleware');
const router   = express.Router();

const PLUGINS_FILE = './data/plugins.json';
const readPlugins  = () => JSON.parse(fs.readFileSync(PLUGINS_FILE, 'utf8'));
const savePlugins  = (p) => fs.writeFileSync(PLUGINS_FILE, JSON.stringify(p, null, 2));

// ── Multer storage ─────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = file.fieldname === 'jar' ? './uploads/jars' : './uploads/images';
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext  = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'jar') {
    cb(null, path.extname(file.originalname).toLowerCase() === '.jar');
  } else if (file.fieldname === 'image') {
    cb(null, /\.(jpg|jpeg|png|gif|webp)$/i.test(file.originalname));
  } else {
    cb(null, false);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 50 * 1024 * 1024 } });

// ── GET /api/plugins ──────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  res.json(readPlugins());
});

// ── POST /api/plugins/upload (admin only) ────────────────────────────────────
router.post('/upload', requireAdmin, upload.fields([
  { name: 'jar',   maxCount: 1 },
  { name: 'image', maxCount: 1 }
]), (req, res) => {
  const { name, description } = req.body;
  if (!name || !description)
    return res.status(400).json({ error: 'name_and_description_required' });
  if (!req.files?.jar)
    return res.status(400).json({ error: 'jar_required' });

  const plugins = readPlugins();
  const newPlugin = {
    id:          uuidv4(),
    name,
    description,
    jarFile:     req.files.jar[0].filename,
    jarOriginal: req.files.jar[0].originalname,
    image:       req.files?.image?.[0]?.filename || null,
    downloads:   0,
    uploadedAt:  new Date().toISOString()
  };
  plugins.push(newPlugin);
  savePlugins(plugins);
  res.json({ success: true, plugin: newPlugin });
});

// ── GET /api/plugins/:id/download ─────────────────────────────────────────────
router.get('/:id/download', (req, res) => {
  const plugins = readPlugins();
  const plugin  = plugins.find(p => p.id === req.params.id);
  if (!plugin) return res.status(404).json({ error: 'not_found' });

  // Increment download counter
  plugin.downloads = (plugin.downloads || 0) + 1;
  savePlugins(plugins);

  const filePath = path.join(__dirname, '../uploads/jars', plugin.jarFile);
  res.download(filePath, plugin.jarOriginal || plugin.jarFile);
});

// ── DELETE /api/plugins/:id (admin only) ─────────────────────────────────────
router.delete('/:id', requireAdmin, (req, res) => {
  let plugins = readPlugins();
  const plugin = plugins.find(p => p.id === req.params.id);
  if (!plugin) return res.status(404).json({ error: 'not_found' });

  // Remove files
  const jarPath = path.join(__dirname, '../uploads/jars', plugin.jarFile);
  if (fs.existsSync(jarPath)) fs.unlinkSync(jarPath);
  if (plugin.image) {
    const imgPath = path.join(__dirname, '../uploads/images', plugin.image);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  plugins = plugins.filter(p => p.id !== req.params.id);
  savePlugins(plugins);
  res.json({ success: true });
});

module.exports = router;
