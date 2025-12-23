document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const movieContainer = document.querySelector('.movie-container');
    
    // Check if we're on a valid movie page
    if (!movieContainer) return;
    
    console.log("Movie detail page detected, applying fixes...");
    
    
    // Fix 2: Ensure the movie poster displays properly - more specific selector
    const moviePosterImg = document.querySelector('.movie-poster img, .movie-image img, img[alt*="poster"], img[alt*="movie"]');
    if (moviePosterImg) {
        console.log("Found movie poster, applying style fixes");
        // Apply more specific styles to ensure full display
        moviePosterImg.style.maxWidth = '100%';
        moviePosterImg.style.width = '100%';
        moviePosterImg.style.height = 'auto';
        moviePosterImg.style.objectFit = 'contain';
        
        // Make sure the parent container doesn't restrict the image
        const posterContainer = moviePosterImg.parentElement;
        if (posterContainer) {
            posterContainer.style.width = '100%';
            posterContainer.style.maxWidth = '100%';
        }
    } else {
        console.log("Movie poster image not found");
    }
    
    // Get movie ID from the page (could be in a data attribute)
    const movieId = movieContainer.dataset.movieId || 
                   window.location.pathname.split('/').pop() || 
                   'unknown';
    
    console.log(`Movie ID detected: ${movieId}`);
    
    // Set up other functionality
    setupMovieDetailFunctionality(movieId);
});

function setupMovieDetailFunctionality(movieId) {
    // Elements (more comprehensive selectors)
    const favoriteBtn = document.querySelector('.favorite-btn, button[title*="favorite"], button:contains("Favorite")');
    const trailerBtn = document.querySelector('.trailer-btn, button[title*="trailer"], button:contains("Trailer")');
    const watchlistBtn = document.querySelector('.watchlist-btn, button:contains("Watchlist"), button[title*="watchlist"]');
    const ratingStars = document.querySelectorAll('.rating-star');
    
    // Handle favorite button
    if (favoriteBtn) {
        console.log("Setting up favorite button");
        favoriteBtn.addEventListener('click', function() {
            const isFavorite = favoriteBtn.classList.contains('active');
            
            if (isFavorite) {
                favoriteBtn.classList.remove('active');
                favoriteBtn.textContent = 'Add to Favorites';
                removeFromFavorites(movieId);
            } else {
                favoriteBtn.classList.add('active');
                favoriteBtn.textContent = 'Remove from Favorites';
                addToFavorites(movieId);
            }
        });
        
        // Check if movie is already in favorites when page loads
        checkIfFavorite(movieId);
    }
    
    // Handle trailer button
    if (trailerBtn) {
        console.log("Setting up trailer button");
        trailerBtn.addEventListener('click', function() {
            fetchTrailer(movieId);
        });
    }
    
    // Handle watchlist button
    if (watchlistBtn) {
        console.log("Setting up watchlist button");
        watchlistBtn.addEventListener('click', function() {
            const isInWatchlist = watchlistBtn.classList.contains('active');
            
            if (isInWatchlist) {
                watchlistBtn.classList.remove('active');
                watchlistBtn.textContent = 'Add to Watchlist';
                removeFromWatchlist(movieId);
            } else {
                watchlistBtn.classList.add('active');
                watchlistBtn.textContent = 'Remove from Watchlist';
                addToWatchlist(movieId);
            }
        });
        
        // Check if movie is already in watchlist
        checkIfWatchlist(movieId);
    }
    
    // Handle rating stars
    if (ratingStars.length) {
        console.log("Setting up rating stars");
        ratingStars.forEach((star, index) => {
            star.addEventListener('click', () => {
                updateStarRating(index + 1);
                saveRating(movieId, index + 1);
            });
            
            star.addEventListener('mouseenter', () => {
                highlightStars(index + 1);
            });
            
            star.addEventListener('mouseleave', () => {
                resetStarHighlight(movieId);
            });
        });
        
        // Check for existing rating when page loads
        checkExistingRating(movieId);
    }
    
    // Show related movies if available
    loadRelatedMovies(movieId);
}

// Favorite functions
function addToFavorites(movieId) {
    if (typeof localStorage !== 'undefined') {
        let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        if (!favorites.includes(movieId)) {
            favorites.push(movieId);
            localStorage.setItem('favorites', JSON.stringify(favorites));
        }
    }
    
    // Send to backend
    fetch('/api/favorites/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieId })
    }).catch(error => {
        console.log('Error saving to favorites:', error);
    });
    
    showToast('Added to favorites!');
}

function removeFromFavorites(movieId) {
    if (typeof localStorage !== 'undefined') {
        let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        favorites = favorites.filter(id => id !== movieId);
        localStorage.setItem('favorites', JSON.stringify(favorites));
    }
    
    fetch('/api/favorites/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieId })
    }).catch(error => {
        console.log('Error removing from favorites:', error);
    });
    
    showToast('Removed from favorites');
}

function checkIfFavorite(movieId) {
    if (typeof localStorage !== 'undefined') {
        let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        const isFavorite = favorites.includes(movieId);
        
        const favoriteBtn = document.querySelector('.favorite-btn');
        if (isFavorite && favoriteBtn) {
            favoriteBtn.classList.add('active');
            favoriteBtn.textContent = 'Remove from Favorites';
        }
    }
}

// Watchlist functions
function addToWatchlist(movieId) {
    if (typeof localStorage !== 'undefined') {
        let watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
        if (!watchlist.includes(movieId)) {
            watchlist.push(movieId);
            localStorage.setItem('watchlist', JSON.stringify(watchlist));
        }
    }
    
    // Send to backend if needed
    fetch('/api/watchlist/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieId })
    }).catch(error => {
        console.log('Error saving to watchlist:', error);
    });
    
    showToast('Added to watchlist!');
}

function removeFromWatchlist(movieId) {
    if (typeof localStorage !== 'undefined') {
        let watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
        watchlist = watchlist.filter(id => id !== movieId);
        localStorage.setItem('watchlist', JSON.stringify(watchlist));
    }
    
    // Send to backend if needed
    fetch('/api/watchlist/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieId })
    }).catch(error => {
        console.log('Error removing from watchlist:', error);
    });
    
    showToast('Removed from watchlist');
}

function checkIfWatchlist(movieId) {
    if (typeof localStorage !== 'undefined') {
        let watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
        const isInWatchlist = watchlist.includes(movieId);
        
        const watchlistBtn = document.querySelector('.watchlist-btn, button:contains("Watchlist")');
        if (isInWatchlist && watchlistBtn) {
            watchlistBtn.classList.add('active');
            watchlistBtn.textContent = 'Remove from Watchlist';
        }
    }
}

// Rating functions
function updateStarRating(rating) {
    const ratingStars = document.querySelectorAll('.rating-star');
    ratingStars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

function highlightStars(count) {
    const ratingStars = document.querySelectorAll('.rating-star');
    ratingStars.forEach((star, index) => {
        if (index < count) {
            star.classList.add('hover');
        } else {
            star.classList.remove('hover');
        }
    });
}

function resetStarHighlight(movieId) {
    const ratingStars = document.querySelectorAll('.rating-star');
    const savedRating = parseInt(localStorage.getItem(`rating-${movieId}`)) || 0;
    
    ratingStars.forEach((star, index) => {
        star.classList.remove('hover');
        if (savedRating && index < savedRating) {
            star.classList.add('active');
        }
    });
}

function saveRating(movieId, rating) {
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem(`rating-${movieId}`, rating);
    }
    
    // If using backend:
    fetch('/api/ratings/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ movieId, rating })
    }).catch(error => {
        console.log('Error saving rating:', error);
    });
    
    showToast(`You rated this movie ${rating}/5`);
}

function checkExistingRating(movieId) {
    if (typeof localStorage !== 'undefined') {
        const rating = parseInt(localStorage.getItem(`rating-${movieId}`)) || 0;
        if (rating > 0) {
            updateStarRating(rating);
        }
    }
}

// Trailer function
function fetchTrailer(movieId) {
    // This would normally fetch from TMDB API
    // For now just open a modal with a placeholder
    const modal = document.createElement('div');
    modal.className = 'trailer-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal">&times;</span>
            <h3>Movie Trailer</h3>
            <p>Trailer would play here. The API key would be needed to fetch the actual trailer.</p>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal functionality
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    // Close when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Related movies function
function loadRelatedMovies(movieId) {
    const relatedContainer = document.querySelector('.related-movies');
    if (!relatedContainer) return;
    
    // This would normally fetch from your backend or TMDB API
    // For demonstration, we'll just show a loading message
    relatedContainer.innerHTML = '<p>Loading related movies...</p>';
    
    // In a real implementation, you would fetch data and render movies
    fetch(`/api/movies/${movieId}/related`)
        .then(response => response.json())
        .then(data => {
            renderRelatedMovies(data, relatedContainer);
        })
        .catch(error => {
            relatedContainer.innerHTML = '<p>Could not load related movies.</p>';
            console.error('Error loading related movies:', error);
        });
}

// Function to render related movies
function renderRelatedMovies(data, container) {
    // Check if we have valid data
    if (!data || !data.length) {
        container.innerHTML = '<p>No related movies found.</p>';
        return;
    }
    
    // Build HTML for related movies
    let html = '<div class="related-movies-grid">';
    
    data.forEach(movie => {
        html += `
            <div class="related-movie-card">
                <a href="/movie/${movie.id}">
                    <img src="${movie.poster_url || '/images/no-poster.jpg'}" alt="${movie.title}">
                    <h4>${movie.title}</h4>
                </a>
            </div>
        `;
    });
    
    html += '</div>';
    
    // Update the container with the new HTML
    container.innerHTML = html;
}

// Utility function for toast notifications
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

// Run immediately to handle search bars that might be present before DOMContentLoaded
(function() {
    // Immediate fix for search bars - this will run before DOMContentLoaded
    const searchBars = document.querySelectorAll('.search-container, form[role="search"], .search-form');
    
    if (searchBars.length > 1) {
        for (let i = 1; i < searchBars.length; i++) {
            searchBars[i].style.display = 'none';
        }
    }
})();
// Similar Movies functionality
function loadSimilarMovies(movieId) {
    const relatedMoviesContainer = document.querySelector('.related-movies');
    if (!relatedMoviesContainer) return;
    
    // Display loading state
    relatedMoviesContainer.innerHTML = '<div style="padding: 20px; text-align: center;">Loading similar movies...</div>';
    
    // In a real application, fetch similar movies data
    // For this example, we'll use mock data
    
    // Simulating API delay
    setTimeout(() => {
        // Mock data - in real app you'd fetch from API
        const mockSimilarMovies = [
            { id: '123', title: 'The Black Phone', poster_url: 'https://th.bing.com/th/id/OIP.ACtJhVSZvXWn6-jNBzZyLwHaLH?w=119&h=180&c=7&r=0&o=5&dpr=1.3&pid=1.7/180x270', rating: 7.0 },
            { id: '124', title: 'Jurassic World Dominion', poster_url: 'https://th.bing.com/th/id/OIP.OklhkhhMo28oZPCnjSHF0AHaNE?w=115&h=180&c=7&r=0&o=5&dpr=1.3&pid=1.7/180x270', rating: 6.6 },
            { id: '125', title: 'MINIONS: The Rise of Gru', poster_url: 'https://th.bing.com/th/id/OIP.9Z-EyAQXb4-oFIip90BSygHaLH?w=121&h=181&c=7&r=0&o=5&dpr=1.3&pid=1.7/180x270', rating: 7.8 },
            { id: '126', title: 'The Irishman', poster_url: 'https://th.bing.com/th/id/OIP.jkDMRk-IHYc-QfJSjiWX8AHaJQ?w=140&h=180&c=7&r=0&o=5&dpr=1.3&pid=1.7/180x270', rating: 7.8 }
        ];
        
        renderSimilarMovies(mockSimilarMovies, relatedMoviesContainer);
    }, 800);
}

function renderSimilarMovies(movies, container) {
    // Check if we have valid data
    if (!movies || !movies.length) {
        container.innerHTML = '<p>No similar movies found.</p>';
        return;
    }
    
    // Build HTML for similar movies
    let html = '<div class="related-movies-grid">';
    
    movies.forEach(movie => {
        html += `
            <div class="related-movie-card" data-id="${movie.id}">
                <img src="${movie.poster_url || '/images/default-poster.jpg'}" alt="${movie.title}">
                <h4>${movie.title}</h4>
            </div>
        `;
    });
    
    html += '</div>';
    
    // Update the container with the new HTML
    container.innerHTML = html;
    
    // Add click handlers to movie cards
    const movieCards = container.querySelectorAll('.related-movie-card');
    movieCards.forEach(card => {
        card.addEventListener('click', () => {
            const id = card.dataset.id;
            // Navigate to the movie detail page
            window.location.href = `/movie/${id}`;
        });
    });
}

// Utility function for toast notifications
function showToast(message) {
    // Remove any existing toasts
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        document.body.removeChild(existingToast);
    }
    
    // Create new toast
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
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 300);
    }, 3000);
}