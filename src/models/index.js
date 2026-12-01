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

module.exports = { sequelize, User, Author, Genre };
