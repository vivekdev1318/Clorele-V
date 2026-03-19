// Products.js - Handle products listing, filtering, and sorting

let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
const itemsPerPage = 12;

document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    initializeFilters();
    initializeSorting();
});

async function loadProducts() {
    try {
        showLoading();
        const response = await apiRequest('/products');
        allProducts = response.data || [];
        filteredProducts = [...allProducts];
        displayProducts();
    } catch (error) {
        console.error('Failed to load products:', error);
        showToast('Failed to load products', 'danger');
    }
}

function displayProducts() {
    const container = document.getElementById('productsContainer');
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToShow = filteredProducts.slice(startIndex, endIndex);

    if (productsToShow.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <div class="empty-state-icon">📭</div>
                <h2>No products found</h2>
                <p>Try adjusting your filters</p>
            </div>
        `;
        return;
    }

    container.innerHTML = productsToShow.map(product => createProductCard(product)).join('');
    
    // Add click handlers
    container.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const cardElement = btn.closest('.product-card');
            const productId = cardElement.dataset.productId;
            addToCart(productId);
        });
    });

    container.querySelectorAll('.add-to-wishlist').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const cardElement = btn.closest('.product-card');
            const productId = cardElement.dataset.productId;
            addToWishlist(productId);
        });
    });

    // Update product count
    document.getElementById('productCount').textContent = filteredProducts.length;
}

function createProductCard(product) {
    return `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${product.images[0] || 'assets/images/placeholder.jpg'}" alt="${product.name}">
                ${product.discount ? `<span class="product-badge">-${product.discount}%</span>` : ''}
                ${product.isNew ? `<span class="product-badge new">New</span>` : ''}
            </div>
            <div class="product-content">
                <div class="product-brand">${product.designer || 'CLORELE'}</div>
                <h4 class="product-name">${product.name}</h4>
                <div class="product-rating">
                    ${Array(5).fill(0).map((_, i) => `<i class="fas fa-star${i < Math.floor(product.rating) ? '' : i < product.rating ? '-half-alt' : ' ' + (i >= product.rating ? 'far' : '')}"></i>`).join('')}
                    <span>(${product.reviews || 0})</span>
                </div>
                <div class="product-footer">
                    <div class="product-price">
                        <span class="current">₹${product.pricePerDay}/${product.rentalDays || 3}d</span>
                        ${product.originalPrice ? `<span class="original">₹${product.originalPrice}</span>` : ''}
                    </div>
                </div>
                <div class="product-actions">
                    <button class="add-to-cart">Rent Now</button>
                    <button class="add-to-wishlist"><i class="fas fa-heart"></i></button>
                </div>
            </div>
        </div>
    `;
}

function initializeFilters() {
    // Category filter
    document.querySelectorAll('.category-filter').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });

    // Size filter
    document.querySelectorAll('.size-filter').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });

    // Price filter
    const priceApplyBtn = document.querySelector('.filter-group button');
    if (priceApplyBtn) {
        priceApplyBtn.addEventListener('click', applyFilters);
    }

    // Clear filters
    document.querySelector('.clear-filters')?.addEventListener('click', () => {
        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });
        document.getElementById('priceMin').value = '0';
        document.getElementById('priceMax').value = '10000';
        applyFilters();
    });
}

function applyFilters() {
    const selectedCategories = Array.from(document.querySelectorAll('.category-filter:checked')).map(el => el.value);
    const selectedSizes = Array.from(document.querySelectorAll('.size-filter:checked')).map(el => el.value);
    const minPrice = parseFloat(document.getElementById('priceMin').value) || 0;
    const maxPrice = parseFloat(document.getElementById('priceMax').value) || 10000;

    filteredProducts = allProducts.filter(product => {
        const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(product.category);
        const sizeMatch = selectedSizes.length === 0 || selectedSizes.includes(product.size);
        const priceMatch = product.pricePerDay >= minPrice && product.pricePerDay <= maxPrice;
        return categoryMatch && sizeMatch && priceMatch;
    });

    currentPage = 1;
    displayProducts();
}

function initializeSorting() {
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            const sortBy = e.target.value;
            switch(sortBy) {
                case 'newest':
                    filteredProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    break;
                case 'popular':
                    filteredProducts.sort((a, b) => b.rentCount - a.rentCount);
                    break;
                case 'rating':
                    filteredProducts.sort((a, b) => b.rating - a.rating);
                    break;
                case 'price-low':
                    filteredProducts.sort((a, b) => a.pricePerDay - b.pricePerDay);
                    break;
                case 'price-high':
                    filteredProducts.sort((a, b) => b.pricePerDay - a.pricePerDay);
                    break;
            }
            currentPage = 1;
            displayProducts();
        });
    }
}

function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            ...product,
            quantity: 1,
            rentalDays: 3
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    showToast('Added to cart!', 'success');
    updateNavbar();
}

function addToWishlist(productId) {
    let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    
    if (wishlist.includes(productId)) {
        wishlist = wishlist.filter(id => id !== productId);
        showToast('Removed from wishlist', 'info');
    } else {
        wishlist.push(productId);
        showToast('Added to wishlist!', 'success');
    }

    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateNavbar();
}

function showLoading() {
    document.getElementById('productsContainer').innerHTML = `
        <div class="loading" style="grid-column: 1/-1;">
            <div class="spinner"></div>
            <span>Loading products...</span>
        </div>
    `;
}
