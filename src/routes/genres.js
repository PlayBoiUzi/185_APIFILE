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

module.exports = router;
