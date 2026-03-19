// order-confirmation.js - Handle order confirmation page display

document.addEventListener('DOMContentLoaded', () => {
    loadOrderConfirmation();
    updateNavbar();
});

async function loadOrderConfirmation() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');

    // Simulate server delay
    setTimeout(() => {
        const loadingState = document.getElementById('loadingState');
        
        if (!orderId) {
            loadingState.style.display = 'none';
            showErrorState('No order ID provided. Please complete checkout again.');
            return;
        }

        loadingState.style.display = 'none';
        displayOrderConfirmation(orderId);
    }, 1500);
}

function displayOrderConfirmation(orderId) {
    try {
        // Retrieve stored checkout data
        const checkoutData = window.checkoutData || JSON.parse(sessionStorage.getItem('checkoutData'));
        const cart = JSON.parse(localStorage.getItem('cart')) || [];

        // Display success state
        document.getElementById('successState').style.display = 'block';

        // Set order details
        document.getElementById('orderId').textContent = orderId;
        document.getElementById('orderDate').textContent = formatDate(new Date());

        // Format amount
        const total = checkoutData?.total || 0;
        document.getElementById('totalAmount').textContent = formatCurrency(total);

        // Delivery details
        if (checkoutData?.address) {
            document.getElementById('deliveryName').textContent = checkoutData.address.fullName;
            document.getElementById('deliveryPhone').textContent = checkoutData.address.phone;
            document.getElementById('deliveryAddress').textContent = 
                `${checkoutData.address.address}, ${checkoutData.address.city} - ${checkoutData.address.zipCode}`;
        }

        // Display rental items
        displayRentalItems(cart, checkoutData?.cartItems || []);

        // Rental dates
        if (checkoutData?.rentalFrom && checkoutData?.rentalTo) {
            document.getElementById('rentalFrom').textContent = formatDate(new Date(checkoutData.rentalFrom));
            document.getElementById('rentalTo').textContent = formatDate(new Date(checkoutData.rentalTo));
        } else {
            // Use current date + rental days
            const startDate = new Date();
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + (checkoutData?.rentalDays || 2));

            document.getElementById('rentalFrom').textContent = formatDate(startDate);
            document.getElementById('rentalTo').textContent = formatDate(endDate);
        }

        // Store confirmation data in sessionStorage for reference
        sessionStorage.setItem('orderConfirmation', JSON.stringify({
            orderId,
            confirmationDate: new Date().toISOString(),
            totalAmount: total,
            status: 'pending'
        }));

    } catch (error) {
        console.error('Error displaying confirmation:', error);
        showErrorState('Failed to load order confirmation details. Please contact support.');
    }
}

function displayRentalItems(cart, cartItemsData) {
    const itemsList = document.getElementById('rentalItemsList');

    if (!cart || cart.length === 0) {
        itemsList.innerHTML = '<p style="color: #999;">No items in order</p>';
        return;
    }

    let html = '';
    cart.forEach((item, index) => {
        const itemData = cartItemsData[index];
        const days = item.days || 2;

        html += `
            <div style="display: flex; gap: 15px; padding: 15px 0; border-bottom: 1px solid #e5e7eb;">
                <div style="flex: 1;">
                    <div style="font-weight: 500; margin-bottom: 5px;">${item.name || 'Item ' + (index + 1)}</div>
                    <div style="color: #999; font-size: 13px;">
                        <div>${days} days rental</div>
                        <div>₹${formatCurrency(item.pricePerDay || 0)}/day</div>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div style="font-weight: 600;">₹${formatCurrency((item.pricePerDay || 0) * days)}</div>
                </div>
            </div>
        `;
    });

    itemsList.innerHTML = html;
}

function showErrorState(message) {
    const errorState = document.getElementById('errorState');
    errorState.style.display = 'block';
    document.getElementById('errorMessage').textContent = message;
}

// Print receipt function
function printReceipt() {
    window.print();
}

// Download receipt as PDF (would require PDF library in production)
function downloadReceipt() {
    showToast('Downloading receipt...', 'info');
    // In production, integrate with a PDF library like jsPDF
    const content = document.getElementById('successState')?.innerHTML;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(content);
    printWindow.document.close();
}

// Cancel order function
async function cancelOrder() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');

    if (!confirm('Are you sure you want to cancel this order? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await apiRequest(`/orders/${orderId}/cancel`, {
            method: 'POST'
        });

        if (response.success) {
            showToast('Order cancelled successfully', 'success');
            setTimeout(() => {
                window.location.href = '/products.html';
            }, 2000);
        }
    } catch (error) {
        showToast('Failed to cancel order: ' + error.message, 'danger');
    }
}

// Track order function
async function trackOrder() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');

    try {
        const response = await apiRequest(`/orders/${orderId}/track`);
        
        if (response.success) {
            displayTracking(response.data);
        }
    } catch (error) {
        showToast('Failed to track order: ' + error.message, 'danger');
    }
}

function displayTracking(trackingData) {
    const trackingSteps = [
        { status: 'confirmed', label: 'Order Confirmed', icon: 'check-circle' },
        { status: 'packed', label: 'Packed', icon: 'box' },
        { status: 'shipped', label: 'Shipped', icon: 'truck' },
        { status: 'delivered', label: 'Delivered', icon: 'home' }
    ];

    let html = '<div style="padding: 20px 0;">';

    trackingSteps.forEach((step, index) => {
        const isCompleted = trackingData.status === step.status || 
                          trackingSteps.findIndex(s => s.status === trackingData.status) > index;

        html += `
            <div style="display: flex; margin-bottom: 20px;">
                <div style="display: flex; flex-direction: column; align-items: center; margin-right: 20px;">
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: ${isCompleted ? 'var(--primary-color)' : '#e5e7eb'}; 
                        display: flex; align-items: center; justify-content: center; color: white; margin-bottom: 10px;">
                        <i class="fas fa-${step.icon}"></i>
                    </div>
                    ${index < trackingSteps.length - 1 ? `
                        <div style="width: 2px; height: 30px; background: ${isCompleted ? 'var(--primary-color)' : '#e5e7eb'};"></div>
                    ` : ''}
                </div>
                <div style="padding-top: 5px;">
                    <div style="font-weight: 600; color: ${isCompleted ? '#111' : '#999'};">${step.label}</div>
                    <div style="color: #999; font-size: 13px;">${trackingData[step.status + 'Date'] || 'Pending'}</div>
                </div>
            </div>
        `;
    });

    html += '</div>';

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0;">Track Your Order</h2>
                <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
            </div>
            ${html}
        </div>
    `;

    document.body.appendChild(modal);
}

// Email receipt
async function emailReceipt() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');

    try {
        const response = await apiRequest('/orders/' + orderId + '/email-receipt', {
            method: 'POST'
        });

        if (response.success || response.data?.success) {
            showToast('Receipt sent to your email', 'success');
        }
    } catch (error) {
        showToast('Failed to send receipt: ' + error.message, 'danger');
    }
}
