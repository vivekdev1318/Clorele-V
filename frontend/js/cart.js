// Cart.js - Shopping cart management

document.addEventListener('DOMContentLoaded', () => {
    loadCart();
});

function loadCart() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const container = document.getElementById('cartItemsContainer');

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="emptycart-message">
                <i class="fas fa-shopping-bag" style="font-size: 48px; color: var(--light-gray); margin-bottom: var(--spacing-lg);"></i>
                <h3>Your cart is empty</h3>
                <p>Browse our collection and add items to your cart.</p>
                <a href="products.html" class="btn btn-primary" style="margin-top: var(--spacing-lg);">Continue Shopping</a>
            </div>
        `;
        return;
    }

    container.innerHTML = cart.map(item => createCartItem(item)).join('');
    
    // Add event listeners
    container.querySelectorAll('.quantity-selector button').forEach(btn => {
        btn.addEventListener('click', updateQuantity);
    });

    container.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', removeItem);
    });

    updateCartSummary();
}

function createCartItem(item) {
    const rentalDays = item.rentalDays || 3;
    const totalPrice = item.pricePerDay * rentalDays;

    return `
        <div class="cart-item" data-product-id="${item.id}">
            <div class="cart-item-image">
                <img src="${item.images?.[0] || 'assets/images/placeholder.jpg'}" alt="${item.name}">
            </div>
            <div class="cart-item-content">
                <h4 style="margin-top: 0;">${item.name}</h4>
                <p style="color: var(--gray); margin: var(--spacing-xs) 0;">By ${item.designer || 'CLORELE'}</p>
                <p style="color: var(--gray); margin: var(--spacing-xs) 0;">Size: ${item.size || 'One Size'}</p>
                <p style="color: var(--gray); margin: var(--spacing-xs) 0;">Rental: ${rentalDays} days</p>
                <p style="color: var(--gray); margin: var(--spacing-xs) 0;">₹${item.pricePerDay}/day</p>
                
                <div style="display: flex; gap: var(--spacing-lg); margin-top: var(--spacing-lg);">
                    <div style="flex: 1;">
                        <label style="display: block; margin-bottom: var(--spacing-sm); font-size: var(--font-size-sm);">Rental Days:</label>
                        <div class="quantity-selector">
                            <button type="button" class="qty-decrease" data-product-id="${item.id}">−</button>
                            <input type="number" value="${rentalDays}" min="1" class="qty-input" data-product-id="${item.id}" readonly style="width: 50px; text-align: center;">
                            <button type="button" class="qty-increase" data-product-id="${item.id}">+</button>
                        </div>
                    </div>
                    <button class="remove-item btn btn-outline btn-sm" data-product-id="${item.id}">Remove</button>
                </div>
            </div>
            <div style="text-align: right; padding-left: var(--spacing-lg); border-left: 1px solid var(--light-gray);">
                <p style="color: var(--gray); font-size: var(--font-size-sm); margin: 0;">Total</p>
                <p style="font-size: var(--font-size-2xl); font-weight: 700; color: var(--primary-color); margin: var(--spacing-sm) 0;">₹${totalPrice}</p>
            </div>
        </div>
    `;
}

function updateQuantity(e) {
    const btn = e.target.closest('button');
    const productId = btn.dataset.productId;
    const isIncrease = btn.classList.contains('qty-increase');

    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const item = cart.find(p => p.id == productId);

    if (item) {
        if (isIncrease) {
            item.rentalDays = (item.rentalDays || 3) + 1;
        } else {
            item.rentalDays = Math.max(2, (item.rentalDays || 3) - 1);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        loadCart();
    }
}

function removeItem(e) {
    const btn = e.target.closest('button');
    const productId = btn.dataset.productId;

    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart = cart.filter(item => item.id != productId);

    localStorage.setItem('cart', JSON.stringify(cart));
    showToast('Item removed from cart', 'info');
    loadCart();
}

function updateCartSummary() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    let subtotal = 0;
    cart.forEach(item => {
        const rentalDays = item.rentalDays || 3;
        subtotal += item.pricePerDay * rentalDays;
    });

    const deposit = subtotal * 0.5; // 50% security deposit
    const total = subtotal + deposit;

    document.getElementById('subtotal').textContent = `₹${subtotal.toLocaleString('en-IN')}`;
    document.getElementById('deposit').textContent = `₹${deposit.toLocaleString('en-IN')}`;
    document.getElementById('total').textContent = `₹${total.toLocaleString('en-IN')}`;
}
