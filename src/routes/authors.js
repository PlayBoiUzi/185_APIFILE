const express = require('express');
const { Penulis } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  const penulis = await Penulis.findAll({ order: [['nama', 'ASC']] });
  return res.json(penulis);
});

router.get('/:id', async (req, res) => {
  const penulis = await Penulis.findByPk(req.params.id);
  if (!penulis) return res.status(404).json({ error: 'Penulis tidak ditemukan' });
  return res.json(penulis);
});

router.post('/', async (req, res) => {
  const { nama, bio } = req.body;
  if (typeof nama !== 'string' || !nama.trim()) {
    return res.status(400).json({ error: 'nama wajib diisi' });
  }

  const penulis = await Penulis.create({ nama: nama.trim(), bio });
  return res.status(201).json(penulis);
});

router.put('/:id', async (req, res) => {
  const penulis = await Penulis.findByPk(req.params.id);
  if (!penulis) return res.status(404).json({ error: 'Penulis tidak ditemukan' });

  const { nama, bio } = req.body;
  if (nama !== undefined && (typeof nama !== 'string' || !nama.trim())) {
    return res.status(400).json({ error: 'nama tidak boleh kosong' });
  }

  await penulis.update({
    ...(nama === undefined ? {} : { nama: nama.trim() }),
    ...(bio === undefined ? {} : { bio }),
  });
  return res.json(penulis);
});

router.delete('/:id', async (req, res) => {
  const penulis = await Penulis.findByPk(req.params.id);
  if (!penulis) return res.status(404).json({ error: 'Penulis tidak ditemukan' });

  await penulis.destroy();
  return res.status(204).end();
});

module.exports = router;