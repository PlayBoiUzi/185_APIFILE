const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    defaultValue: () => `user_${Date.now()}`,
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
    defaultValue: 'default_hash',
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

Author.hasMany(Comic, { foreignKey: { name: 'authorId', allowNull: false }, as: 'comics' });
Comic.belongsTo(Author, { foreignKey: { name: 'authorId', allowNull: false }, as: 'author' });
Comic.belongsToMany(Genre, { through: 'ComicGenre', as: 'genres' });
Genre.belongsToMany(Comic, { through: 'ComicGenre', as: 'comics' });

module.exports = { sequelize, User, Author, Genre, Comic };