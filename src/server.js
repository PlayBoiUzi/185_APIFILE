require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

const port = Number(process.env.PORT || 3000);

async function startServer() {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
  app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start the API:', error.message);
  process.exitCode = 1;
});
