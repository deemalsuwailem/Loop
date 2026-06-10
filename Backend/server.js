require('dotenv').config();
const app       = require('./src/app');
const connectDB = require('./src/config/db');
const autoSeed  = require('./src/config/autoSeed');

const PORT = process.env.PORT || 5000;

connectDB().then(async () => {
  await autoSeed();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
});
