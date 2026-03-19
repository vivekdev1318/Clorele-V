// Navbar.js - Handle navbar interactions and dropdown menus

document.addEventListener('DOMContentLoaded', () => {
    // Initialize navbar
    initializeNavbar();
    updateNavbar();
});

function initializeNavbar() {
    // Dropdown toggle
    document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const menu = toggle.nextElementSibling;
            document.querySelectorAll('.dropdown-menu').forEach(m => {
                if (m !== menu) m.classList.remove('show');
            });
            menu.classList.toggle('show');
        });
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            menu.classList.remove('show');
        });
    });

    // Mobile menu toggle
    const mobileToggle = document.querySelector('.navbar-toggle');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            const menu = document.querySelector('.mobile-menu');
            if (menu) menu.classList.toggle('show');
        });
    }

    // Search functionality
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchInput.addEventListener('keyup', debounce((e) => {
            const query = e.target.value.trim();
            if (query.length > 2) {
                performSearch(query);
            }
        }, 300));
    }
}

async function performSearch(query) {
    try {
        const response = await apiRequest(`/products/search?q=${encodeURIComponent(query)}`);
        // Handle search results - could show dropdown suggestions
        console.log('Search results:', response);
    } catch (error) {
        console.error('Search error:', error);
    }
}

function updateNavbar() {
    const user = getUser();
    const navLinks = document.querySelector('.nav-links');
    const cartCount = document.getElementById('cartCount');
    const wishlistCount = document.getElementById('wishlistCount');

    // Update cart and wishlist counts
    if (cartCount) {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        cartCount.textContent = cart.length;
    }

    if (wishlistCount) {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        wishlistCount.textContent = wishlist.length;
    }
}

function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}
