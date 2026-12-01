const express = require('express');
const { Author } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  const authors = await Author.findAll({ order: [['name', 'ASC']] });
  return res.json(authors);
});

router.get('/:id', async (req, res) => {
  const author = await Author.findByPk(req.params.id);
  if (!author) return res.status(404).json({ error: 'Author not found' });
  return res.json(author);
});

module.exports = router;
