require('dotenv').config(); // Load environment variables
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const fetch = require('node-fetch');
const axios = require('axios'); 

const Movie = require('./models/movie');

const router = express.Router();

const app = express();
const port = process.env.PORT || 3000;
const TMDB_API_KEY = process.env.TMDB_API_KEY; // From .env file
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

if (!TMDB_API_KEY) {
  console.error('WARNING: TMDB_API_KEY is not defined in environment variables');
}

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/moviedb', {
  
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1); // Exit process 
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Home page route
app.get('/', async (req, res, next) => {
    try {
        const newReleases = await Movie.find()
            .sort({ releaseDate: -1 })
            .limit(12);
        
        res.render('index', {
            title: 'Movie Website',
            newReleases: newReleases
        });
    } catch (err) {
        next(err);
    }
});


app.get('/api/search', async (req, res) => {
  try {
    const query = req.query.query;
    const page = req.query.page || 1;
    
    if (!query) {
      return res.json({ results: [], total_results: 0 });
    }
    
    const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: {
        api_key: TMDB_API_KEY,
        query: query,
        page: page
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Search API error:', error.message);
    res.status(500).json({
      error: 'Failed to search movies',
      message: error.message
    });
  }
});

// Server-rendered search results page
app.get('/search', async (req, res, next) => {
    try {
        const query = req.query.q || '';
        const page = req.query.page || 1;
        
        if (!query) {
            return res.render('search-results', { 
                results: [], 
                query: '', 
                totalResults: 0
            });
        }
        
        const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
            params: {
                api_key: TMDB_API_KEY,
                query: query,
                page: page
            }
        });
        
        res.render('search-results', {
            results: response.data.results,
            query: query,
            totalResults: response.data.total_results,
            currentPage: page,
            totalPages: response.data.total_pages,
            imageBaseUrl: 'https://image.tmdb.org/t/p/w500'
        });
    } catch (error) {
        console.error('Search error:', error.message);
        res.render('error', { 
            message: 'Search failed. Please try again.' 
        });
    }
});

// Movie details route by ID (for clicked search results)
app.get('/movie/:id', async (req, res, next) => {
    try {
        const movieId = req.params.id;
        
        if (!movieId) {
            return res.status(400).render('error', { 
                title: 'Error',
                message: 'Movie ID is required' 
            });
        }

        if (!TMDB_API_KEY) {
            throw new Error('TMDB API Key is missing');
        }

        const response = await axios.get(`${TMDB_BASE_URL}/movie/${movieId}`, {
            params: {
                api_key: TMDB_API_KEY,
                append_to_response: 'credits,videos,similar'
            }
        });
        
        res.render('movie-details', {
            title: response.data.title,
            movie: response.data,
            imageBaseUrl: 'https://image.tmdb.org/t/p/w500'
        });
    } catch (error) {
        console.error('Movie details error:', error.message);
        res.status(404).render('error', { 
            title: 'Movie Not Found',
            message: 'The requested movie could not be found or has been removed.' 
        });
    }
});


app.get('/movie-details/:title', async (req, res, next) => {
    try {
        const { title } = req.params;
        
        // Trim and validate title
        const sanitizedTitle = title.trim();
        if (!sanitizedTitle) {
            return res.render('movie-details', {
                title: 'Movie Details',
                movie: null,
                errorMessage: 'Invalid movie title'
            });
        }

        if (!TMDB_API_KEY) {
            throw new Error('TMDB API Key is missing');
        }

        const searchResponse = await fetch(
            `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(sanitizedTitle)}`
        );

        if (!searchResponse.ok) {
            throw new Error(`TMDB Search API Error: ${searchResponse.status}`);
        }

        const searchData = await searchResponse.json();

        if (!searchData.results || searchData.results.length === 0) {
            return res.render('movie-details', { 
                title: 'Movie Details', 
                movie: null, 
                errorMessage: 'Movie not found' 
            });
        }

        const movieId = searchData.results[0].id;
        const detailsResponse = await fetch(
            `https://api.themoviedb.org/3/movie/${movieId}?api_key=${TMDB_API_KEY}`
        );

        if (!detailsResponse.ok) {
            throw new Error(`TMDB Details API Error: ${detailsResponse.status}`);
        }

        const movieDetails = await detailsResponse.json();

        res.render('movie-details', { 
            title: movieDetails.title, 
            movie: movieDetails,
            imageBaseUrl: 'https://image.tmdb.org/t/p/w500'
        });

    } catch (err) {
        
        console.error('Movie Details Fetch Error:', err);
        
        res.render('movie-details', {
            title: 'Movie Details',
            movie: null,
            errorMessage: err.message || 'An unexpected error occurred'
        });
    }
});

// Error handling middleware
app.use((req, res, next) => {
    res.status(404).render('error', {
        title: 'Page Not Found',
        message: 'The requested page does not exist'
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', {
        title: 'Server Error',
        message: err.message || 'An unexpected error occurred'
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});

module.exports = app;
module.exports = router;