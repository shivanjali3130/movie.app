// public/js/search-script.js

// TMDB Configuration
const TMDB_API_KEY = '40f9a399bf527f9fe3d4d8c19f01713f'; // Replace with your actual API key
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

document.addEventListener('DOMContentLoaded', function() {
    // Get references to search form elements
    const searchForm = document.querySelector('.search-form') || document.getElementById('search-form');
    const searchInput = document.querySelector('input[type="text"]') || document.getElementById('search-input');
    const searchButton = document.querySelector('button.search-button') || document.querySelector('button[type="submit"]');
    
    // Get all search forms on the page (for multiple search forms)
    const searchForms = document.querySelectorAll('form.search-form');
    
    // Set up all search forms
    searchForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get the search input value
            const input = this.querySelector('input[type="text"]');
            const searchTerm = input.value.trim();
            
            if (searchTerm !== '') {
                // Handle search with API integration
                handleSearch(null, searchTerm);
            }
        });
    });
    
    // For search buttons that aren't in a form
    const searchButtons = document.querySelectorAll('.search-btn');
    
    searchButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Find the closest input field
            const input = this.closest('.search-container').querySelector('input[type="text"]');
            const searchTerm = input.value.trim();
            
            if (searchTerm !== '') {
                // Handle search with API integration
                handleSearch(null, searchTerm);
            }
        });
    });
    
    // Handle search form submission (from original code)
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearch);
    } else {
        // If no form exists, try to find button and add click handler
        if (searchButton) {
            searchButton.addEventListener('click', (e) => {
                e.preventDefault();
                handleSearch();
            });
        }
    }
    
    // Handle Enter key in search input
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
            }
        });
    }
    
    // Handle search page URL parameters on load
    if (window.location.pathname.includes('search.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const searchQuery = urlParams.get('q');
        
        if (searchQuery) {
            // Set the search input value to the query parameter
            if (searchInput) {
                searchInput.value = searchQuery;
            }
            
            // Handle search with the query parameter
            handleSearch(null, searchQuery);
        }
    }
    
    // Initialize styles
    addSearchStyles();
});

// Search movies function (from original code)
async function searchMovies(query) {
    if (!query) return null;
    
    try {
        const response = await fetch(`${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`);
        
        if (!response.ok) {
            throw new Error(`TMDB API Error: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error searching movies:', error);
        return { results: [] };
    }
}

// Handle search form submission (enhanced to accept direct query)
function handleSearch(e, directQuery) {
    if (e) e.preventDefault();
    
    // Get search input reference
    const searchInput = document.querySelector('input[type="text"]') || document.getElementById('search-input');
    const searchButton = document.querySelector('button.search-button') || document.querySelector('button[type="submit"]');
    
    // Use directly provided query or get from input
    const query = directQuery || (searchInput ? searchInput.value.trim() : '');
    if (!query) return;
    
    // Show loading state if button exists
    let originalButtonText = '';
    if (searchButton) {
        originalButtonText = searchButton.textContent;
        searchButton.textContent = 'Searching...';
        searchButton.disabled = true;
    }
    
    // Perform search
    searchMovies(query)
        .then(results => {
            if (results) {
                displaySearchResults(results);
                
                // Update URL for better sharing/history
                const url = new URL(window.location);
                url.pathname = '/search.html';
                url.searchParams.set('q', query);
                window.history.pushState({}, '', url);
            }
        })
        .finally(() => {
            // Reset button if it exists
            if (searchButton) {
                searchButton.textContent = originalButtonText;
                searchButton.disabled = false;
            }
        });
}

// Display search results (from original code, enhanced)
function displaySearchResults(results) {
    // Get main content area or create one if it doesn't exist
    let mainContent = document.querySelector('main') || document.querySelector('.main-content');
    
    if (!mainContent) {
        mainContent = document.createElement('main');
        mainContent.className = 'main-content';
        document.body.appendChild(mainContent);
    }
    
    // Look for existing search results container or create new one
    let resultsContainer = document.querySelector('.search-results');
    if (!resultsContainer) {
        resultsContainer = document.createElement('div');
        resultsContainer.className = 'search-results';
        mainContent.appendChild(resultsContainer);
    }
    
    // Clear previous content
    resultsContainer.innerHTML = '';
    
    // Add heading
    const heading = document.createElement('h2');
    heading.className = 'search-results-heading';
    heading.textContent = results.results.length > 0 
        ? `Search Results (${results.total_results} found)` 
        : 'No results found';
    resultsContainer.appendChild(heading);
    
    // Add movie cards
    if (results.results && results.results.length > 0) {
        results.results.forEach(movie => {
            const movieCard = createMovieCard(movie);
            resultsContainer.appendChild(movieCard);
        });
    } else {
        const noResults = document.createElement('p');
        noResults.className = 'no-results';
        noResults.textContent = 'No movies found matching your search.';
        resultsContainer.appendChild(noResults);
    }
    
    // Scroll to results
    resultsContainer.scrollIntoView({ behavior: 'smooth' });
}

// Create a movie card element (from original code)
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.dataset.id = movie.id;
    
    // Poster image
    const posterContainer = document.createElement('div');
    posterContainer.className = 'poster-container';
    
    const poster = document.createElement('img');
    poster.className = 'movie-poster';
    poster.src = movie.poster_path 
        ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}`
        : '/images/no-poster.jpg'; // Create a placeholder image
    poster.alt = movie.title;
    
    posterContainer.appendChild(poster);
    
    // Movie info
    const info = document.createElement('div');
    info.className = 'movie-info';
    
    const title = document.createElement('h3');
    title.className = 'movie-title';
    title.textContent = movie.title;
    
    const releaseYear = movie.release_date 
        ? new Date(movie.release_date).getFullYear() 
        : 'Unknown';
    
    const details = document.createElement('div');
    details.className = 'movie-details';
    details.innerHTML = `
        <span class="rating">★ ${movie.vote_average.toFixed(1)}</span>
        <span class="year">${releaseYear}</span>
    `;
    
    info.appendChild(title);
    info.appendChild(details);
    
    // Assemble card
    card.appendChild(posterContainer);
    card.appendChild(info);
    
    // Add click event
    card.addEventListener('click', () => {
        window.location.href = `/movie/${movie.id}`;
    });
    
    return card;
}

// Function to load search results using the query (from new code)
function loadSearchResults(query) {
    if (!query) return;
    
    const resultsContainer = document.querySelector('.search-results');
    if (!resultsContainer) return;
    
    resultsContainer.innerHTML = '<p>Loading results for: ' + query + '...</p>';
    
    // Use our existing search functionality
    handleSearch(null, query);
}

// Add CSS styles for search results if they don't exist (from original code)
function addSearchStyles() {
    if (!document.getElementById('search-results-styles')) {
        const style = document.createElement('style');
        style.id = 'search-results-styles';
        style.textContent = `
            .search-results-container {
                max-width: 1200px;
                margin: 2rem auto;
                padding: 0 1rem;
            }
            
            .search-results-heading {
                margin-bottom: 1.5rem;
                color: #fff;
                font-size: 1.8rem;
            }
            
            .movie-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                gap: 1.5rem;
            }
            
            .search-results {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                gap: 20px;
                padding: 20px;
            }
            
            .movie-card {
                background: rgba(255, 255, 255, 0.1);
                border-radius: 8px;
                overflow: hidden;
                transition: transform 0.3s ease;
                cursor: pointer;
            }
            
            .movie-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
            }
            
            .poster-container {
                position: relative;
                padding-top: 150%; /* 2:3 aspect ratio */
                overflow: hidden;
            }
            
            .movie-poster {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                object-fit: cover;
            }
            
            .movie-info {
                padding: 1rem;
            }
            
            .movie-title {
                margin: 0 0 0.5rem;
                font-size: 1rem;
                color: #fff;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            
            .movie-details {
                display: flex;
                justify-content: space-between;
                font-size: 0.9rem;
                color: rgba(255, 255, 255, 0.7);
            }
            
            .rating {
                color: #ffd700;
            }
            
            .no-results {
                grid-column: 1 / -1;
                text-align: center;
                padding: 2rem;
                color: #fff;
                background: rgba(255, 255, 255, 0.05);
                border-radius: 8px;
            }
            
            /* Toast notification styles */
            .toast {
                position: fixed;
                bottom: 30px;
                left: 50%;
                transform: translateX(-50%) translateY(100px);
                background-color: #333;
                color: white;
                padding: 15px 25px;
                border-radius: 4px;
                opacity: 0;
                transition: transform 0.3s ease, opacity 0.3s ease;
                z-index: 1000;
            }
            
            .toast.show {
                transform: translateX(-50%) translateY(0);
                opacity: 1;
            }
        `;
        document.head.appendChild(style);
    }
}

// Toast notification function (from new code)
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    // Hide and remove toast
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}