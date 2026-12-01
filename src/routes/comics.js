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

router.post('/', upload.single('cover'), async (req, res, next) => {
  try {
    const { title, synopsis, authorId } = req.body;
    if (typeof title !== 'string' || !title.trim()
        || !Number.isInteger(Number(authorId)) || Number(authorId) < 1) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ error: 'title and a valid authorId are required' });
    }

    const genres = await findGenres(parseGenreIds(req.body.genreIds));
    const comic = await Comic.create({
      title: title.trim(),
      synopsis,
      authorId: Number(authorId),
      coverImage: req.file ? `/uploads/${req.file.filename}` : null,
    });
    if (genres !== undefined) await comic.setGenres(genres);
    return res.status(201).json(comic);
  } catch (error) {
    await removeUploadedFile(req.file);
    return next(error);
  }
});

router.put('/:id', upload.single('cover'), async (req, res, next) => {
  try {
    const comic = await Comic.findByPk(req.params.id);
    if (!comic) {
      await removeUploadedFile(req.file);
      return res.status(404).json({ error: 'Comic not found' });
    }

    const { title, synopsis, authorId } = req.body;
    if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ error: 'title must be a non-empty string' });
    }
    if (authorId !== undefined
        && (!Number.isInteger(Number(authorId)) || Number(authorId) < 1)) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ error: 'authorId must be an integer' });
    }

    const genres = await findGenres(parseGenreIds(req.body.genreIds));
    await comic.update({
      ...(title === undefined ? {} : { title: title.trim() }),
      ...(synopsis === undefined ? {} : { synopsis }),
      ...(authorId === undefined ? {} : { authorId: Number(authorId) }),
      ...(req.file ? { coverImage: `/uploads/${req.file.filename}` } : {}),
    });
    if (genres !== undefined) await comic.setGenres(genres);
    return res.json(comic);
  } catch (error) {
    await removeUploadedFile(req.file);
    return next(error);
  }
});

router.delete('/:id', async (req, res) => {
  const comic = await Comic.findByPk(req.params.id);
  if (!comic) return res.status(404).json({ error: 'Comic not found' });

  if (comic.coverImage) {
    const filename = path.basename(comic.coverImage);
    await fs.unlink(path.join(uploadDirectory, filename)).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
  }
  await comic.destroy();
  return res.status(204).end();
});

module.exports = router;
