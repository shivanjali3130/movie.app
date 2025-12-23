var swiper = new Swiper(".mySwiper", {
  loop: true,  // This enables infinite loop
  // Add any other options you want below
  slidesPerView: 1,
  spaceBetween: 30,
  autoplay: {
    delay: 5000,
    disableOnInteraction: false,
  },
  // If you want navigation buttons (optional)
  navigation: {
    nextEl: '.swiper-button-next',
    prevEl: '.swiper-button-prev',
  },
  // If you want pagination dots (optional)
  pagination: {
    el: '.swiper-pagination',
    clickable: true,
  },
});

$('.owl-carousel').owlCarousel({
  loop:true,
  margin:0,
  nav:true,
  responsive:{
      0:{
          items:2
      },
      600:{
          items:3
      },
      1000:{
          items:6
      }
  }
})


const nav = document.querySelector(".nav-items")
const open = document.getElementById("open")
const close = document.getElementById("close")

open.addEventListener("click", () => {
  nav.style.display = "flex";
  nav.style.top = "0%"
})

close.addEventListener("click", () => {
  nav.style.top = "-110%"
})



document.addEventListener('DOMContentLoaded', function() {
  const searchForm = document.querySelector('.search-form');
  const searchInput = document.querySelector('.search-input');
  const movieCards = document.querySelectorAll('.movies-card .cards, .movies .cards');
  const categoryButtons = document.querySelectorAll('.category-buttons .btn');

  // Search Functionality
  function performSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    movieCards.forEach(card => {
        const movieTitle = card.querySelector('.card-title h3');
        const movieTitleText = movieTitle ? movieTitle.textContent.toLowerCase() : '';
        
        if (movieTitleText.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
  }

  // Category Filtering
  function filterByCategory(category) {
    movieCards.forEach(card => {
        const isAllCategory = category.toLowerCase() === 'all';
        const cardTitle = card.querySelector('.card-title');
        
        if (isAllCategory) {
            card.style.display = 'block';
        } else {
            // Check movie titles for genre information
            let matchFound = false;
            
            // Check category buttons text and movie titles
            if (cardTitle) {
                const titleText = cardTitle.textContent.toLowerCase();
                matchFound = titleText.includes(category.toLowerCase());
            }

            card.style.display = matchFound ? 'block' : 'none';
        }
    });
  }

  // Add Search Event Listeners
  if (searchForm && searchInput) {
    searchInput.addEventListener('input', performSearch);
    searchForm.addEventListener('submit', function(e) {
        e.preventDefault();
        performSearch();
    });
  }

  // Add Category Filter Event Listeners
  if (categoryButtons && categoryButtons.length) {
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            const category = this.textContent;
            filterByCategory(category);
        });
    });
  }

  // Add to List Functionality
  const addToListButtons = document.querySelectorAll('.movie-btn .btn-2, .movies-card .btn-2');
  
  if (addToListButtons.length) {
    addToListButtons.forEach(button => {
        button.addEventListener('click', function() {
            const movieTitle = this.closest('.swiper-container, .cards')
                .querySelector('.movie-title h2, .card-title h3').textContent;
            
            alert(`Added "${movieTitle}" to your list!`);
        });
    });
  }

  // Newsletter Subscription
  const subscribeBtn = document.querySelector('.sub-button .input-btn');
  const emailInput = document.querySelector('.sub-button .email');

  if (subscribeBtn && emailInput) {
    subscribeBtn.addEventListener('click', function() {
        const email = emailInput.value.trim();
        
        if (validateEmail(email)) {
            alert('Thank you for subscribing!');
            emailInput.value = '';
        } else {
            alert('Please enter a valid email address.');
        }
    });
  }

  // Email Validation Function
  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };
});