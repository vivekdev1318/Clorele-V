// checkout.js - Handle checkout process and order creation

document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = '/login.html';
        return;
    }

    loadOrderSummary();
    setupFormHandlers();
    setupPaymentMethodTabs();
});

async function loadOrderSummary() {
    try {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        if (cart.length === 0) {
            document.querySelector('.order-summary').innerHTML = '<p>Your cart is empty</p>';
            return;
        }

        // Fetch product details
        const cartItems = await Promise.all(cart.map(item => 
            apiRequest(`/products/${item.productId}`)
        ));

        let subtotal = 0;
        let summaryHTML = '';

        cartItems.forEach((response, index) => {
            const product = response.data;
            const cartItem = cart[index];
            const itemTotal = product.pricePerDay * (cartItem.days || 2);
            subtotal += itemTotal;

            summaryHTML += `
                <div style="display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid #eee;">
                    <div>
                        <div style="font-weight: 500;">${product.name}</div>
                        <div style="color: #999; font-size: 13px;">${cartItem.days} days</div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-weight: 500;">${formatCurrency(itemTotal)}</div>
                    </div>
                </div>
            `;
        });

        const deposit = subtotal * 0.5;
        const total = subtotal + deposit;

        summaryHTML += `
            <div style="padding: 20px 0;">
                <div style="display: flex; justify-content: space-between; padding: 10px 0; margin-bottom: 15px;">
                    <span>Subtotal:</span>
                    <span style="font-weight: bold;">${formatCurrency(subtotal)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 10px 0; margin-bottom: 15px;">
                    <span>Security Deposit (50%):</span>
                    <span style="font-weight: bold;">${formatCurrency(deposit)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 10px 0; border-top: 2px solid #667eea; padding-top: 15px;">
                    <span style="font-size: 18px; font-weight: bold;">Total:</span>
                    <span style="font-size: 18px; font-weight: bold; color: var(--primary-color);">${formatCurrency(total)}</span>
                </div>
            </div>
        `;

        document.querySelector('.order-summary').innerHTML = summaryHTML;

        // Store amounts for submission
        window.checkoutData = {
            subtotal,
            deposit,
            total,
            cartItems: cart
        };

    } catch (error) {
        showToast('Error loading cart: ' + error.message, 'danger');
    }
}

function setupFormHandlers() {
    // Address form
    const addressForm = document.querySelector('.checkout-section form');
    if (addressForm) {
        addressForm.addEventListener('submit', (e) => {
            e.preventDefault();
            validateAndSaveAddress();
        });
    }

    // Rental dates
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');

    if (startDateInput && endDateInput) {
        startDateInput.addEventListener('change', () => {
            validateDates();
        });
        endDateInput.addEventListener('change', () => {
            validateDates();
        });
    }
}

function validateAndSaveAddress() {
    const fullName = document.querySelector('input[placeholder="Full Name"]')?.value;
    const phone = document.querySelector('input[placeholder="Phone Number"]')?.value;
    const address = document.querySelector('textarea[placeholder*="Address"]')?.value;
    const city = document.querySelector('input[placeholder="City"]')?.value;
    const zipCode = document.querySelector('input[placeholder="Zip Code"]')?.value;

    if (!fullName || !phone || !address || !city || !zipCode) {
        showToast('Please fill all address fields', 'warning');
        return;
    }

    if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
        showToast('Please enter a valid 10-digit phone number', 'warning');
        return;
    }

    // Save address
    window.checkoutData.address = {
        fullName,
        phone,
        address,
        city,
        zipCode
    };

    showToast('Address saved successfully', 'success');
}

function validateDates() {
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;

    if (!startDate || !endDate) return;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 2) {
        showToast('Minimum rental duration is 2 days', 'warning');
        document.getElementById('endDate').value = '';
        return;
    }

    window.checkoutData.rentalDays = diffDays;
    showToast(`Rental duration: ${diffDays} days`, 'info');
}

function setupPaymentMethodTabs() {
    const tabs = document.querySelectorAll('.payment-method-tab');
    const contents = document.querySelectorAll('.payment-method-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            const method = tab.getAttribute('data-method');
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Update content visibility
            contents.forEach(content => {
                content.style.display = content.getAttribute('data-method') === method ? 'block' : 'none';
            });

            window.checkoutData.paymentMethod = method;
        });
    });

    // Handle card form
    const cardForm = document.querySelector('[data-method="card"] form');
    if (cardForm) {
        const cardInput = cardForm.querySelector('input[placeholder*="Card"]');
        if (cardInput) {
            cardInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                let formatted = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = formatted;
            });
        }
    }
}

async function submitCheckout() {
    const checkoutData = window.checkoutData;

    // Validation
    if (!checkoutData.address) {
        showToast('Please fill in delivery address', 'warning');
        return;
    }

    if (!checkoutData.rentalDays) {
        showToast('Please select rental dates', 'warning');
        return;
    }

    if (!checkoutData.paymentMethod) {
        showToast('Please select a payment method', 'warning');
        return;
    }

    const termsCheckbox = document.querySelector('input[type="checkbox"][name="terms"]');
    if (!termsCheckbox?.checked) {
        showToast('Please agree to terms and conditions', 'warning');
        return;
    }

    try {
        const submitBtn = event.target.closest('button');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';

        // Create order
        const orderData = {
            items: checkoutData.cartItems,
            deliveryAddress: checkoutData.address,
            rentalDays: checkoutData.rentalDays,
            paymentMethod: checkoutData.paymentMethod,
            totalAmount: checkoutData.total,
            subtotal: checkoutData.subtotal,
            deposit: checkoutData.deposit
        };

        // Handle payment based on method
        if (checkoutData.paymentMethod === 'card') {
            const cardNumber = document.querySelector('input[placeholder*="Card"]')?.value.replace(/\s/g, '');
            const cvv = document.querySelector('input[placeholder*="CVV"]')?.value;

            if (!cardNumber || !cvv) {
                showToast('Please enter card details', 'warning');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Complete Order';
                return;
            }

            if (!/^\d{16}$/.test(cardNumber)) {
                showToast('Please enter a valid 16-digit card number', 'warning');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Complete Order';
                return;
            }

            if (!/^\d{3}$/.test(cvv)) {
                showToast('Please enter a valid 3-digit CVV', 'warning');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Complete Order';
                return;
            }

            orderData.cardToken = generateCardToken(cardNumber);
        }

        const response = await apiRequest('/orders/create', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });

        if (response.success || response.data?.orderId) {
            // Clear cart
            localStorage.removeItem('cart');
            
            showToast('Order placed successfully!', 'success');
            
            setTimeout(() => {
                window.location.href = `/order-confirmation.html?orderId=${response.data.orderId}`;
            }, 2000);
        }

    } catch (error) {
        showToast(error.message || 'Failed to complete checkout', 'danger');
        const submitBtn = event.target.closest('button');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Complete Order';
        }
    }
}

function generateCardToken(cardNumber) {
    // In production, use Razorpay or Stripe tokenization
    // This is a mock token generation
    return btoa(cardNumber).substring(0, 32);
}

// UPI Payment Handler
async function initiateUPIPayment() {
    const upiId = document.querySelector('input[placeholder*="UPI"]')?.value;

    if (!upiId || !upiId.includes('@')) {
        showToast('Please enter a valid UPI ID', 'warning');
        return;
    }

    try {
        const response = await apiRequest('/payments/upi/initiate', {
            method: 'POST',
            body: JSON.stringify({
                upiId,
                amount: window.checkoutData.total
            })
        });

        if (response.success) {
            showToast('UPI payment initiated. Please complete payment on your device.', 'info');
            // Poll for payment status
            pollUPIStatus(response.data.transactionId);
        }
    } catch (error) {
        showToast('Failed to initiate UPI payment: ' + error.message, 'danger');
    }
}

function pollUPIStatus(transactionId) {
    const pollInterval = setInterval(async () => {
        try {
            const response = await apiRequest(`/payments/status/${transactionId}`);
            
            if (response.data?.status === 'completed') {
                clearInterval(pollInterval);
                submitCheckout();
            } else if (response.data?.status === 'failed') {
                clearInterval(pollInterval);
                showToast('UPI payment failed. Please try again.', 'danger');
            }
        } catch (error) {
            clearInterval(pollInterval);
        }
    }, 3000); // Poll every 3 seconds

    // Stop polling after 5 minutes
    setTimeout(() => clearInterval(pollInterval), 300000);
}
