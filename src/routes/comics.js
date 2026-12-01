const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs/promises');
const { Komik, Penulis, Genre } = require('../models');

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
      const error = new Error('Hanya gambar JPG dan PNG yang diperbolehkan');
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
      const invalidInput = new Error('genre_ids harus berupa array JSON yang valid');
      invalidInput.status = 400;
      throw invalidInput;
    }
  }

  if (!Array.isArray(ids) || ids.some((id) => !Number.isInteger(Number(id)) || Number(id) < 1)) {
    const invalidInput = new Error('genre_ids harus berupa array ID integer positif');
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
    const error = new Error('Satu atau lebih genre tidak ditemukan');
    error.status = 400;
    throw error;
  }
  return genres;
}

router.get('/', async (req, res) => {
  const komik = await Komik.findAll({
    include: [
      { model: Penulis, as: 'penulis' },
      { model: Genre, as: 'genre', through: { attributes: [] } },
    ],
    order: [['judul', 'ASC']],
  });
  return res.json(komik);
});

router.get('/:id', async (req, res) => {
  const komik = await Komik.findByPk(req.params.id, {
    include: [
      { model: Penulis, as: 'penulis' },
      { model: Genre, as: 'genre', through: { attributes: [] } },
    ],
  });
  if (!komik) return res.status(404).json({ error: 'Komik tidak ditemukan' });
  return res.json(komik);
});

router.post('/', upload.single('gambar'), async (req, res, next) => {
  try {
    const { judul, sinopsis, tahun_terbit, penulis_id } = req.body;
    if (typeof judul !== 'string' || !judul.trim()
        || !Number.isInteger(Number(penulis_id)) || Number(penulis_id) < 1) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ error: 'judul dan penulis_id wajib diisi' });
    }

    const genres = await findGenres(parseGenreIds(req.body.genre_ids));
    const komik = await Komik.create({
      judul: judul.trim(),
      sinopsis,
      tahun_terbit: tahun_terbit !== undefined ? Number(tahun_terbit) : null,
      penulis_id: Number(penulis_id),
      gambar: req.file ? `/uploads/${req.file.filename}` : null,
    });
    if (genres !== undefined) await komik.setGenre(genres);

    const result = await Komik.findByPk(komik.id, {
      include: [
        { model: Penulis, as: 'penulis' },
        { model: Genre, as: 'genre', through: { attributes: [] } },
      ],
    });
    return res.status(201).json(result);
  } catch (error) {
    await removeUploadedFile(req.file);
    return next(error);
  }
});

router.put('/:id', upload.single('gambar'), async (req, res, next) => {
  try {
    const komik = await Komik.findByPk(req.params.id);
    if (!komik) {
      await removeUploadedFile(req.file);
      return res.status(404).json({ error: 'Komik tidak ditemukan' });
    }

    const { judul, sinopsis, tahun_terbit, penulis_id } = req.body;
    if (judul !== undefined && (typeof judul !== 'string' || !judul.trim())) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ error: 'judul tidak boleh kosong' });
    }
    if (penulis_id !== undefined
        && (!Number.isInteger(Number(penulis_id)) || Number(penulis_id) < 1)) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ error: 'penulis_id harus berupa integer' });
    }

    const genres = await findGenres(parseGenreIds(req.body.genre_ids));
    await komik.update({
      ...(judul === undefined ? {} : { judul: judul.trim() }),
      ...(sinopsis === undefined ? {} : { sinopsis }),
      ...(tahun_terbit === undefined ? {} : { tahun_terbit: Number(tahun_terbit) }),
      ...(penulis_id === undefined ? {} : { penulis_id: Number(penulis_id) }),
      ...(req.file ? { gambar: `/uploads/${req.file.filename}` } : {}),
    });
    if (genres !== undefined) await komik.setGenre(genres);

    const result = await Komik.findByPk(komik.id, {
      include: [
        { model: Penulis, as: 'penulis' },
        { model: Genre, as: 'genre', through: { attributes: [] } },
      ],
    });
    return res.json(result);
  } catch (error) {
    await removeUploadedFile(req.file);
    return next(error);
  }
});

router.delete('/:id', async (req, res) => {
  const komik = await Komik.findByPk(req.params.id);
  if (!komik) return res.status(404).json({ error: 'Komik tidak ditemukan' });

  if (komik.gambar) {
    const filename = path.basename(komik.gambar);
    await fs.unlink(path.join(uploadDirectory, filename)).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
  }
  await komik.destroy();
  return res.status(204).end();
});

module.exports = router;