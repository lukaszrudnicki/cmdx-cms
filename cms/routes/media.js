const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs-extra');
const upload = require('../middleware/upload');

const uploadDir = path.join(process.cwd(), 'public/uploads');

// Get all media files
router.get('/', async (req, res) => {
  try {
    await fs.ensureDir(uploadDir);
    const files = await fs.readdir(uploadDir);

    const mediaFiles = await Promise.all(
      files
        .filter(file => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file))
        .map(async (file) => {
          const filePath = path.join(uploadDir, file);
          const stats = await fs.stat(filePath);

          return {
            name: file,
            url: `/uploads/${file}`,
            size: stats.size,
            modified: stats.mtime
          };
        })
    );

    res.json({ success: true, files: mediaFiles });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Upload media
router.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    res.json({
      success: true,
      file: {
        name: req.file.filename,
        url: `/uploads/${req.file.filename}`,
        size: req.file.size,
        originalName: req.file.originalname
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete media
router.delete('/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(uploadDir, filename);

    if (!await fs.pathExists(filePath)) {
      return res.status(404).json({ success: false, error: 'File not found' });
    }

    await fs.remove(filePath);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
