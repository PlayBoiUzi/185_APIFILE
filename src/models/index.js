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

const Penulis = sequelize.define('Penulis', {
  nama: {
    type: DataTypes.STRING(120),
    allowNull: false,
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
});

const Genre = sequelize.define('Genre', {
  nama: {
    type: DataTypes.STRING(80),
    allowNull: false,
    unique: true,
  },
});

const Komik = sequelize.define('Komik', {
  judul: {
    type: DataTypes.STRING(200),
    allowNull: false,
  },
  sinopsis: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  tahun_terbit: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  gambar: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

Penulis.hasMany(Komik, { foreignKey: { name: 'penulis_id', allowNull: false }, as: 'komik' });
Komik.belongsTo(Penulis, { foreignKey: { name: 'penulis_id', allowNull: false }, as: 'penulis' });
Komik.belongsToMany(Genre, { through: 'KomikGenre', foreignKey: 'komik_id', otherKey: 'genre_id', as: 'genres' });
Genre.belongsToMany(Komik, { through: 'KomikGenre', foreignKey: 'genre_id', otherKey: 'komik_id', as: 'komik' });

module.exports = { sequelize, User, Penulis, Genre, Komik };