const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

const Author = sequelize.define('Author', {
  name: {
    type: DataTypes.STRING(120),
    allowNull: false,
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
});

const Genre = sequelize.define('Genre', {
  name: {
    type: DataTypes.STRING(80),
    allowNull: false,
    unique: true,
  },
});

const Comic = sequelize.define('Comic', {
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  synopsis: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  coverImage: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

module.exports = { sequelize, User, Author, Genre, Comic };
