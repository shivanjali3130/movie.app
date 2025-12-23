// Get DOM elements
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const movieContainer = document.getElementById("movie-details");
const apiKey = "40f9a399bf527f9fe3d4d8c19f01713f"; // Your TMDb API key

// Format movie data from TMDb to display
function displayMovieData(movieData, isSearchResult = false) {
    movieContainer.innerHTML = ""; // Clear previous results

    if (isSearchResult && movieData.results && movieData.results.length > 0) {
        // Display search results (list of movies)
        const resultsHeader = document.createElement("h2");
        resultsHeader.textContent = "Search Results";
        resultsHeader.className = "results-header";
        movieContainer.appendChild(resultsHeader);
        
        const resultsGrid = document.createElement("div");
        resultsGrid.className = "movie-grid";
        movieContainer.appendChild(resultsGrid);
        
        const searchResults = movieData.results;
        searchResults.forEach(movie => {
            const movieElement = document.createElement("div");
            movieElement.classList.add("movie-card");
            
            // Create poster URL - TMDb uses a base URL + file path
            const posterPath = movie.poster_path 
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` 
                : 'https://via.placeholder.com/300x450?text=No+Image';
            
            movieElement.innerHTML = `
                <img src="${posterPath}" alt="${movie.title} Poster" class="movie-poster">
                <div class="movie-info">
                    <h3>${movie.title}</h3>
                    <p class="release-date">Released: ${movie.release_date ? movie.release_date.substring(0, 4) : 'N/A'}</p>
                    <p class="rating">Rating: ${movie.vote_average}/10</p>
                    <button class="view-details-btn" onclick="getMovieDetails(${movie.id})">View Details</button>
                </div>
            `;
            resultsGrid.appendChild(movieElement);
        });
    } else if (!isSearchResult && movieData.id) {
        // Display single movie details
        const movieDetailsDiv = document.createElement("div");
        movieDetailsDiv.className = "movie-details-container";
        
        const posterPath = movieData.poster_path 
            ? `https://image.tmdb.org/t/p/w500${movieData.poster_path}` 
            : 'https://via.placeholder.com/300x450?text=No+Image';
        
        const backdropPath = movieData.backdrop_path
            ? `https://image.tmdb.org/t/p/original${movieData.backdrop_path}`
            : null;
            
        if (backdropPath) {
            const backdrop = document.createElement("div");
            backdrop.className = "movie-backdrop";
            backdrop.style.backgroundImage = `url(${backdropPath})`;
            movieContainer.appendChild(backdrop);
        }
        
        movieDetailsDiv.innerHTML = `
            <div class="movie-main-info">
                <img src="${posterPath}" alt="${movieData.title} Poster" class="detail-poster">
                <div class="movie-text-details">
                    <h1>${movieData.title}</h1>
                    <p class="tagline">${movieData.tagline || ''}</p>
                    <div class="movie-meta">
                        <span class="release-year">${movieData.release_date ? movieData.release_date.substring(0, 4) : 'N/A'}</span>
                        <span class="runtime">${movieData.runtime ? `${movieData.runtime} min` : 'N/A'}</span>
                        <span class="rating">${movieData.vote_average}/10</span>
                    </div>
                    <div class="genres">
                        ${movieData.genres ? movieData.genres.map(g => `<span class="genre-tag">${g.name}</span>`).join('') : ''}
                    </div>
                    <div class="overview">
                        <h3>Overview</h3>
                        <p>${movieData.overview || 'No overview available.'}</p>
                    </div>
                </div>
            </div>
            <div class="movie-details-grid">
                <div class="detail-item">
                    <h4>Status</h4>
                    <p>${movieData.status || 'N/A'}</p>
                </div>
                <div class="detail-item">
                    <h4>Original Language</h4>
                    <p>${movieData.original_language ? movieData.original_language.toUpperCase() : 'N/A'}</p>
                </div>
                <div class="detail-item">
                    <h4>Budget</h4>
                    <p>${movieData.budget > 0 ? '$' + movieData.budget.toLocaleString() : 'N/A'}</p>
                </div>
                <div class="detail-item">
                    <h4>Revenue</h4>
                    <p>${movieData.revenue > 0 ? '$' + movieData.revenue.toLocaleString() : 'N/A'}</p>
                </div>
                <div class="detail-item">
                    <h4>Production Companies</h4>
                    <p>${movieData.production_companies && movieData.production_companies.length > 0 ? 
                        movieData.production_companies.map(c => c.name).join(', ') : 'N/A'}</p>
                </div>
                <div class="detail-item">
                    <h4>Production Countries</h4>
                    <p>${movieData.production_countries && movieData.production_countries.length > 0 ? 
                        movieData.production_countries.map(c => c.name).join(', ') : 'N/A'}</p>
                </div>
            </div>
        `;
        
        movieContainer.appendChild(movieDetailsDiv);
    } else {
        movieContainer.innerHTML = `<div class="error-message">No results found or an error occurred.</div>`;
    }
}

function getMovieDetails(movieId) {
    // Use XMLHttpRequest as a backup if fetch is not available
    const xhr = new XMLHttpRequest();
    xhr.open('GET', `https://api.themoviedb.org/3/movie/${movieId}?api_key=${apiKey}`, true);
    xhr.onload = function() {
        if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            displayMovieData(data, false);
        } else {
            console.error("Error fetching movie details:", xhr.statusText);
            movieContainer.innerHTML = "<div class='error-message'>An error occurred while fetching movie details.</div>";
        }
    };
    xhr.onerror = function() {
        console.error("Request error");
        movieContainer.innerHTML = "<div class='error-message'>A network error occurred.</div>";
    };
    xhr.send();
}

function searchMovies(searchQuery) {
    // Use XMLHttpRequest as a backup if fetch is not available
    const xhr = new XMLHttpRequest();
    xhr.open('GET', `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(searchQuery)}`, true);
    xhr.onload = function() {
        if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            displayMovieData(data, true);
        } else {
            console.error("Error fetching search results:", xhr.statusText);
            movieContainer.innerHTML = "<div class='error-message'>An error occurred while fetching search results.</div>";
        }
    };
    xhr.onerror = function() {
        console.error("Request error");
        movieContainer.innerHTML = "<div class='error-message'>A network error occurred.</div>";
    };
    xhr.send();
}

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Re-get elements to ensure they exist
    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");
    
    if(searchButton && searchInput) {
        searchButton.addEventListener("click", function() {
            const searchQuery = searchInput.value.trim();
            if (searchQuery) {
                searchMovies(searchQuery);
            }
        });

        // Add event listener for Enter key in search input
        searchInput.addEventListener("keypress", function(event) {
            if (event.key === "Enter") {
                const searchQuery = searchInput.value.trim();
                if (searchQuery) {
                    searchMovies(searchQuery);
                }
            }
        });
    }
    
    // Popular movies on initial load
    getPopularMovies();
});

// Get popular movies for initial display
function getPopularMovies() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=en-US&page=1`, true);
    xhr.onload = function() {
        if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            displayMovieData(data, true);
        } else {
            console.error("Error fetching popular movies:", xhr.statusText);
            movieContainer.innerHTML = "<div class='error-message'>An error occurred while fetching popular movies.</div>";
        }
    };
    xhr.onerror = function() {
        console.error("Request error");
        movieContainer.innerHTML = "<div class='error-message'>A network error occurred.</div>";
    };
    xhr.send();
}


