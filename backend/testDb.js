require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to database:', mongoose.connection.name);
    process.exit(0);
  })
  .catch((e) => {
    console.error(e.name, e.message);
    process.exit(1);
  });