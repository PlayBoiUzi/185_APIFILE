const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (typeof username !== 'string' || !username.trim()
      || typeof email !== 'string' || !email.trim()
      || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({
      error: 'username and email are required; password must be at least 8 characters',
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    username: username.trim(),
    email: email.trim().toLowerCase(),
    passwordHash,
  });

  return res.status(201).json({
    id: user.id,
    username: user.username,
    email: user.email,
  });
});

module.exports = router;
