const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs/promises');
const { Comic, Author, Genre } = require('../models');

const router = express.Router();
const uploadDirectory = path.resolve(__dirname, '..', '..', 'uploads');
const allowedImageTypes = new Set(['image/jpeg', 'image/png']);

const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, uploadDirectory),
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${require('crypto').randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!allowedImageTypes.has(file.mimetype)) {
      const error = new Error('Only JPG and PNG images are allowed');
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

function parseGenreIds(value) {
  if (value === undefined) return undefined;
  let ids = value;
  if (typeof value === 'string') {
    try {
      ids = JSON.parse(value);
    } catch (error) {
      const invalidInput = new Error('genreIds must be a valid JSON array');
      invalidInput.status = 400;
      throw invalidInput;
    }
  }

  if (!Array.isArray(ids) || ids.some((id) => !Number.isInteger(Number(id)) || Number(id) < 1)) {
    const invalidInput = new Error('genreIds must be an array of positive integer IDs');
    invalidInput.status = 400;
    throw invalidInput;
  }
  return ids.map(Number);
}

async function removeUploadedFile(file) {
  if (file) await fs.unlink(file.path);
}

async function findGenres(ids) {
  if (ids === undefined) return undefined;
  const genres = await Genre.findAll({ where: { id: ids } });
  if (genres.length !== new Set(ids).size) {
    const error = new Error('One or more genres were not found');
    error.status = 400;
    throw error;
  }
  return genres;
}

router.get('/', async (req, res) => {
  const comics = await Comic.findAll({
    include: [
      { model: Author, as: 'author' },
      { model: Genre, as: 'genres', through: { attributes: [] } },
    ],
    order: [['title', 'ASC']],
  });
  return res.json(comics);
});

router.get('/:id', async (req, res) => {
  const comic = await Comic.findByPk(req.params.id, {
    include: [
      { model: Author, as: 'author' },
      { model: Genre, as: 'genres', through: { attributes: [] } },
    ],
  });
  if (!comic) return res.status(404).json({ error: 'Comic not found' });
  return res.json(comic);
});

module.exports = router;
