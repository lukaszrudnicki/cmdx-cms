const express = require('express');
const router = express.Router();
const fileService = require('../services/fileService');

// Get folder structure
router.get('/', async (req, res) => {
  try {
    const structure = await fileService.getFolderStructure();
    res.json({ success: true, structure });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new folder
router.post('/', async (req, res) => {
  try {
    const { path: folderPath } = req.body;

    if (!folderPath) {
      return res.status(400).json({ success: false, error: 'Folder path is required' });
    }

    const result = await fileService.createFolder(folderPath);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
