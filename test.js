const path = require('path');
console.log('Current directory:', __dirname);
console.log('Looking for .env file at:', path.join(__dirname, '.env'));
require('dotenv').config();
console.log('TMDB_API_KEY:', process.env.TMDB_API_KEY);
console.log('All env variables:', process.env);