const express = require('express');
const { Genre } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  const genres = await Genre.findAll({ order: [['nama', 'ASC']] });
  return res.json(genres);
});

router.get('/:id', async (req, res) => {
  const genre = await Genre.findByPk(req.params.id);
  if (!genre) return res.status(404).json({ error: 'Genre tidak ditemukan' });
  return res.json(genre);
});

router.post('/', async (req, res) => {
  const { nama, deskripsi } = req.body;
  if (typeof nama !== 'string' || !nama.trim()) {
    return res.status(400).json({ error: 'nama wajib diisi' });
  }

  const genre = await Genre.create({ nama: nama.trim(), deskripsi });
  return res.status(201).json(genre);
});

router.put('/:id', async (req, res) => {
  const genre = await Genre.findByPk(req.params.id);
  if (!genre) return res.status(404).json({ error: 'Genre tidak ditemukan' });

  const { nama, deskripsi } = req.body;
  if (nama !== undefined && (typeof nama !== 'string' || !nama.trim())) {
    return res.status(400).json({ error: 'nama tidak boleh kosong' });
  }

  await genre.update({
    ...(nama === undefined ? {} : { nama: nama.trim() }),
    ...(deskripsi === undefined ? {} : { deskripsi }),
  });
  return res.json(genre);
});

router.delete('/:id', async (req, res) => {
  const genre = await Genre.findByPk(req.params.id);
  if (!genre) return res.status(404).json({ error: 'Genre tidak ditemukan' });

  await genre.destroy();
  return res.status(204).end();
});

module.exports = router;