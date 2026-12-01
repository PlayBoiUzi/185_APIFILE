const express = require('express');
const { Genre } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  const genres = await Genre.findAll({ order: [['name', 'ASC']] });
  return res.json(genres);
});

router.get('/:id', async (req, res) => {
  const genre = await Genre.findByPk(req.params.id);
  if (!genre) return res.status(404).json({ error: 'Genre not found' });
  return res.json(genre);
});

router.post('/', async (req, res) => {
  const { name } = req.body;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }

  const genre = await Genre.create({ name: name.trim() });
  return res.status(201).json(genre);
});

router.put('/:id', async (req, res) => {
  const genre = await Genre.findByPk(req.params.id);
  if (!genre) return res.status(404).json({ error: 'Genre not found' });

  const { name } = req.body;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name must be a non-empty string' });
  }

  await genre.update({ name: name.trim() });
  return res.json(genre);
});

router.delete('/:id', async (req, res) => {
  const genre = await Genre.findByPk(req.params.id);
  if (!genre) return res.status(404).json({ error: 'Genre not found' });

  await genre.destroy();
  return res.status(204).end();
});

module.exports = router;
