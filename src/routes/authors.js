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

router.post('/', async (req, res) => {
  const { name, bio } = req.body;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }

  const author = await Author.create({ name: name.trim(), bio });
  return res.status(201).json(author);
});

router.put('/:id', async (req, res) => {
  const author = await Author.findByPk(req.params.id);
  if (!author) return res.status(404).json({ error: 'Author not found' });

  const { name, bio } = req.body;
  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    return res.status(400).json({ error: 'name must be a non-empty string' });
  }

  await author.update({
    ...(name === undefined ? {} : { name: name.trim() }),
    ...(bio === undefined ? {} : { bio }),
  });
  return res.json(author);
});

router.delete('/:id', async (req, res) => {
  const author = await Author.findByPk(req.params.id);
  if (!author) return res.status(404).json({ error: 'Author not found' });

  await author.destroy();
  return res.status(204).end();
});

module.exports = router;
