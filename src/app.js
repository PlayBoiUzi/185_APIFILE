require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const authenticateToken = require('./middleware/auth');

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in the environment');
}

const app = express();
const uploadDirectory = path.resolve(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

app.use(express.json());
app.use('/uploads', express.static(uploadDirectory));
app.use('/api', require('./routes/auth'));
app.use('/api/authors', authenticateToken, require('./routes/authors'));
app.use('/api/genres', authenticateToken, require('./routes/genres'));
app.use('/api/comics', authenticateToken, require('./routes/comics'));

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'A record with the same unique value already exists' });
  }
  if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({ error: error.message });
  }
  if (error.name === 'MulterError') {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({ error: error.message });
  }

  return res.status(error.status || 500).json({
    error: error.status ? error.message : 'Internal server error',
  });
});

module.exports = app;
