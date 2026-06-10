// app.config.js overrides app.json and allows environment variable injection.
// The Google Maps API key is read from .env so it's never committed to git.
const base = require('./app.json');

module.exports = () => ({
  ...base.expo,
  android: {
    ...base.expo.android,
    config: {
      googleMaps: {
        apiKey: process.env.GOOGLE_MAPS_API_KEY || '',
      },
    },
  },
});
