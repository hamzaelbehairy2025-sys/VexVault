const express  = require('express');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const { v4: uuidv4 } = require('uuid');
const { requireAdmin } = require('../middleware/authMiddleware');
const router   = express.Router();

const PACKS_FILE = './data/resourcepacks.json';
const readPacks  = () => JSON.parse(fs.readFileSync(PACKS_FILE, 'utf8'));
const savePacks  = (p) => fs.writeFileSync(PACKS_FILE, JSON.stringify(p, null, 2));

// ── Multer storage ─────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = file.fieldname === 'zip' ? './uploads/zips' : './uploads/images';
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'zip') {
    cb(null, path.extname(file.originalname).toLowerCase() === '.zip');
  } else if (file.fieldname === 'image') {
    cb(null, /\.(jpg|jpeg|png|gif|webp)$/i.test(file.originalname));
  } else {
    cb(null, false);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 100 * 1024 * 1024 } });

// ── GET /api/resourcepacks ────────────────────────────────────────────────────
router.get('/', (req, res) => {
  res.json(readPacks());
});

// ── POST /api/resourcepacks/upload (admin only) ───────────────────────────────
router.post('/upload', requireAdmin, upload.fields([
  { name: 'zip',   maxCount: 1 },
  { name: 'image', maxCount: 1 }
]), (req, res) => {
  const { name, description } = req.body;
  if (!name || !description)
    return res.status(400).json({ error: 'name_and_description_required' });
  if (!req.files?.zip)
    return res.status(400).json({ error: 'zip_required' });

  const packs = readPacks();
  const newPack = {
    id:           uuidv4(),
    name,
    description,
    zipFile:      req.files.zip[0].filename,
    zipOriginal:  req.files.zip[0].originalname,
    image:        req.files?.image?.[0]?.filename || null,
    downloads:    0,
    uploadedAt:   new Date().toISOString()
  };
  packs.push(newPack);
  savePacks(packs);
  res.json({ success: true, pack: newPack });
});

// ── GET /api/resourcepacks/:id/download ───────────────────────────────────────
router.get('/:id/download', (req, res) => {
  const packs = readPacks();
  const pack  = packs.find(p => p.id === req.params.id);
  if (!pack) return res.status(404).json({ error: 'not_found' });

  pack.downloads = (pack.downloads || 0) + 1;
  savePacks(packs);

  const filePath = path.join(__dirname, '../uploads/zips', pack.zipFile);
  res.download(filePath, pack.zipOriginal || pack.zipFile);
});

// ── DELETE /api/resourcepacks/:id (admin only) ────────────────────────────────
router.delete('/:id', requireAdmin, (req, res) => {
  let packs = readPacks();
  const pack = packs.find(p => p.id === req.params.id);
  if (!pack) return res.status(404).json({ error: 'not_found' });

  const zipPath = path.join(__dirname, '../uploads/zips', pack.zipFile);
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
  if (pack.image) {
    const imgPath = path.join(__dirname, '../uploads/images', pack.image);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  packs = packs.filter(p => p.id !== req.params.id);
  savePacks(packs);
  res.json({ success: true });
});

module.exports = router;
