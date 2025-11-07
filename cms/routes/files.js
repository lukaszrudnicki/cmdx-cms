const express = require('express');
const router = express.Router();
const fileService = require('../services/fileService');
const mdxParser = require('../services/mdxParser');

// Get all files
router.get('/', async (req, res) => {
  try {
    const files = await fileService.getAllFiles();
    res.json({ success: true, files });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get specific file
router.get('/*', async (req, res) => {
  try {
    const filePath = req.params[0];
    const file = await fileService.readFile(filePath);
    res.json({ success: true, file });
  } catch (error) {
    res.status(404).json({ success: false, error: error.message });
  }
});

// Create new file
router.post('/', async (req, res) => {
  try {
    const { path: filePath, frontmatter, content } = req.body;

    if (!filePath) {
      return res.status(400).json({ success: false, error: 'File path is required' });
    }

    const result = await fileService.createFile(filePath, frontmatter || {}, content || '');
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update file
router.put('/*', async (req, res) => {
  try {
    const filePath = req.params[0];
    const { frontmatter, content } = req.body;

    const result = await fileService.writeFile(filePath, frontmatter || {}, content || '');
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete file
router.delete('/*', async (req, res) => {
  try {
    const filePath = req.params[0];
    const result = await fileService.deleteFile(filePath);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Preview MDX
router.post('/preview', async (req, res) => {
  try {
    const { content } = req.body;
    const result = await mdxParser.parse(content);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
