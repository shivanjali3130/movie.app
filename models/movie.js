// models/movie.js
const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  releaseDate: {
    type: Date,
    required: true
  },
  imdbRating: {
    type: Number,
    min: 0,
    max: 10,
    default: 0
  },
  genres: {
    type: [String],
    required: true
  },
  director: {
    type: String,
    required: true
  },
  actors: {
    type: [String],
    default: []
  },
  poster: {
    type: String,
    required: true
  },
  trailer: {
    type: String,
    default: ''
  },
  isNewRelease: {
    type: Boolean,
    default: false
  },
  seasons: {
    type: Number,
    default: 0
  },
  creator: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Movie = mongoose.model('Movie', movieSchema);

module.exports = Movie;