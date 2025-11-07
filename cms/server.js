const express = require('express');
const cors = require('cors');
const path = require('path');
const filesRouter = require('./routes/files');
const foldersRouter = require('./routes/folders');
const mediaRouter = require('./routes/media');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from cms-ui
app.use(express.static(path.join(__dirname, '../cms-ui')));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// API Routes
app.use('/api/files', filesRouter);
app.use('/api/folders', foldersRouter);
app.use('/api/media', mediaRouter);

// Root route - serve CMS UI
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../cms-ui/index.html'));
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CMS is running' });
});

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🚀 CMDX CMS Server is running!      ║
╠════════════════════════════════════════╣
║   📍 URL: http://localhost:${PORT}       ║
║   📁 Working dir: ${process.cwd()}
╚════════════════════════════════════════╝
  `);
});

module.exports = app;
