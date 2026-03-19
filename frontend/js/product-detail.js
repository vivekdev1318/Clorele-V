// Product-detail.js - Handle single product details page

let currentProduct = null;

document.addEventListener('DOMContentLoaded', () => {
    loadProductDetail();
    setupImageGallery();
    setupRentalOptions();
});

async function loadProductDetail() {
    try {
        const productId = new URLSearchParams(window.location.search).get('id') || 1;
        const response = await apiRequest(`/products/${productId}`);
        currentProduct = response.data;
        
        displayProductDetail();
    } catch (error) {
        console.error('Failed to load product:', error);
        showToast('Failed to load product', 'danger');
    }
}

function displayProductDetail() {
    if (!currentProduct) return;

    document.getElementById('productName').textContent = currentProduct.name;
    document.getElementById('breadcrumbName').textContent = currentProduct.name;
    document.getElementById('mainImage').src = currentProduct.images[0] || 'assets/images/placeholder.jpg';
    
    // Update breadcrumb
    document.querySelector('.product-brand').textContent = currentProduct.designer || 'CLORELE';
    
    // Setup thumbnail images
    const thumbnailContainer = document.querySelector('.product-image').parentElement.querySelector('[style*="grid"]');
    if (thumbnailContainer) {
        thumbnailContainer.innerHTML = currentProduct.images.map(img => `
            <img src="${img}" alt="View" class="product-thumbnail" style="height: 100px; object-fit: cover; border-radius: var(--border-radius); cursor: pointer; border: 2px solid var(--light-gray); transition: var(--transition-fast);">
        `).join('');
        
        setupThumbnailClicks();
    }
}

function setupImageGallery() {
    document.querySelectorAll('.product-thumbnail').forEach(thumbnail => {
        thumbnail.addEventListener('click', () => {
            document.getElementById('mainImage').src = thumbnail.src;
            document.querySelectorAll('.product-thumbnail').forEach(t => t.style.borderColor = 'var(--light-gray)');
            thumbnail.style.borderColor = 'var(--primary-color)';
        });
    });
}

function setupThumbnailClicks() {
    setupImageGallery();
}

function setupRentalOptions() {
    document.querySelectorAll('.btn.btn-outline, .btn.btn-primary').forEach(btn => {
        if (btn.textContent.includes('Days')) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.btn').forEach(b => {
                    if (b.textContent.includes('Days')) b.classList.remove('btn-primary');
                });
                btn.classList.add('btn-primary');
                btn.style.background = 'var(--primary-color)';
                btn.style.color = 'white';
            });
        }
    });
}

document.querySelector('#addToCartBtn')?.addEventListener('click', async () => {
    if (!isLoggedIn()) {
        window.location.href = '/login.html';
        return;
    }

    const pickupDate = document.querySelector('input[type="date"]').value;
    const returnDate = document.querySelectorAll('input[type="date"]')[1].value;

    if (!pickupDate || !returnDate) {
        showToast('Please select rental dates', 'warning');
        return;
    }

    const cartItem = {
        id: currentProduct.id,
        ...currentProduct,
        pickupDate,
        returnDate,
        quantity: 1
    };

    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === currentProduct.id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push(cartItem);
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    showToast('Added to cart!', 'success');
    
    setTimeout(() => {
        window.location.href = '/cart.html';
    }, 1500);
});
