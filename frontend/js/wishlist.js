// Wishlist.js - Manage wishlist items

let wishlistProducts = [];

document.addEventListener('DOMContentLoaded', () => {
    loadWishlist();
});

async function loadWishlist() {
    try {
        const wishlistIds = JSON.parse(localStorage.getItem('wishlist') || '[]');
        
        if (wishlistIds.length === 0) {
            document.querySelector('.products-container').innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1;">
                    <div class="empty-state-icon">❤️</div>
                    <h2>Your wishlist is empty</h2>
                    <p>Add items to your wishlist to save them for later</p>
                    <a href="products.html" class="btn btn-primary" style="margin-top: var(--spacing-lg);">Browse Products</a>
                </div>
            `;
            return;
        }

        const response = await apiRequest(`/products/wishlist?ids=${wishlistIds.join(',')}`);
        wishlistProducts = response.data || [];
        displayWishlist();
    } catch (error) {
        console.error('Failed to load wishlist:', error);
        showToast('Failed to load wishlist', 'danger');
    }
}

function displayWishlist() {
    const container = document.querySelector('.products-container');
    
    if (wishlistProducts.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <div class="empty-state-icon">❤️</div>
                <h2>Your wishlist is empty</h2>
                <p>Add items to your wishlist to save them for later</p>
            </div>
        `;
        return;
    }

    container.innerHTML = wishlistProducts.map(product => `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${product.images[0] || 'assets/images/placeholder.jpg'}" alt="${product.name}">
                ${product.discount ? `<span class="product-badge">-${product.discount}%</span>` : ''}
            </div>
            <div class="product-content">
                <div class="product-brand">${product.designer || 'CLORELE'}</div>
                <h4 class="product-name">${product.name}</h4>
                <div class="product-rating">
                    ${'⭐'.repeat(Math.floor(product.rating))} <span>(${product.reviews || 0})</span>
                </div>
                <div class="product-footer">
                    <div class="product-price">
                        <span class="current">₹${product.pricePerDay}/3d</span>
                        ${product.originalPrice ? `<span class="original">₹${product.originalPrice}</span>` : ''}
                    </div>
                </div>
                <div class="product-actions">
                    <button class="add-to-cart" data-product-id="${product.id}">Rent Now</button>
                    <button class="add-to-wishlist remove-from-wishlist" data-product-id="${product.id}" style="background: var(--danger-color); color: white;">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Add event listeners
    container.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            addToCart(e.target.dataset.productId);
        });
    });

    container.querySelectorAll('.remove-from-wishlist').forEach(btn => {
        btn.addEventListener('click', (e) => {
            removeFromWishlist(e.target.closest('button').dataset.productId);
        });
    });
}

function removeFromWishlist(productId) {
    let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    wishlist = wishlist.filter(id => id != productId);
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    
    showToast('Removed from wishlist', 'info');
    loadWishlist();
}

function addToCart(productId) {
    const product = wishlistProducts.find(p => p.id == productId);
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id == productId);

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
}
