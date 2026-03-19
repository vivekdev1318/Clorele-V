// admin.js - Admin dashboard interactions and management functions

document.addEventListener('DOMContentLoaded', () => {
    if (!isAdminLoggedIn()) {
        window.location.href = '/admin/login.html';
        return;
    }

    initializeAdminDashboard();
    setupEventListeners();
});

function isAdminLoggedIn() {
    const token = getToken();
    const user = getUser();
    return token && user && user.role === 'admin';
}

async function initializeAdminDashboard() {
    try {
        loadDashboardMetrics();
        loadRevenueChart();
        loadCategoryBreakdown();
        loadRecentRentals();
    } catch (error) {
        showToast('Error loading dashboard: ' + error.message, 'danger');
    }
}

async function loadDashboardMetrics() {
    try {
        const response = await apiRequest('/admin/metrics');
        
        const metrics = {
            totalUsers: response.data?.users || 0,
            activeListings: response.data?.listings || 0,
            totalRevenue: response.data?.revenue || 0,
            totalRentals: response.data?.rentals || 0
        };

        displayMetrics(metrics);
    } catch (error) {
        console.error('Failed to load metrics:', error);
    }
}

function displayMetrics(metrics) {
    const metricsContainer = document.querySelector('.metrics-grid');
    if (!metricsContainer) return;

    const metricElements = metricsContainer.querySelectorAll('.metric-card');
    
    if (metricElements[0]) {
        metricElements[0].querySelector('.metric-value').textContent = metrics.totalUsers;
    }
    if (metricElements[1]) {
        metricElements[1].querySelector('.metric-value').textContent = metrics.activeListings;
    }
    if (metricElements[2]) {
        metricElements[2].querySelector('.metric-value').textContent = formatCurrency(metrics.totalRevenue);
    }
    if (metricElements[3]) {
        metricElements[3].querySelector('.metric-value').textContent = metrics.totalRentals;
    }
}

async function loadRevenueChart() {
    try {
        const response = await apiRequest('/admin/revenue-trend');
        const data = response.data || [];
        
        // Simple chart rendering (can integrate Chart.js for advanced charts)
        renderRevenueChart(data);
    } catch (error) {
        console.error('Failed to load revenue chart:', error);
    }
}

function renderRevenueChart(data) {
    const chartContainer = document.querySelector('.chart-container');
    if (!chartContainer) return;

    let html = '<div style="padding: 20px; text-align: center;">';
    html += '<h4 style="margin-top: 0;">Revenue Trend (Last 30 Days)</h4>';
    
    if (data.length > 0) {
        const total = data.reduce((sum, item) => sum + item.amount, 0);
        const avg = Math.round(total / data.length);
        
        html += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div>
                <div style="font-size: 28px; font-weight: bold; color: var(--primary-color);">${formatCurrency(total)}</div>
                <div style="color: #666; font-size: 14px;">Total Revenue</div>
            </div>
            <div>
                <div style="font-size: 28px; font-weight: bold; color: var(--success-color);">${formatCurrency(avg)}</div>
                <div style="color: #666; font-size: 14px;">Daily Average</div>
            </div>
        </div>`;
    }
    
    html += '</div>';
    chartContainer.innerHTML = html;
}

async function loadCategoryBreakdown() {
    try {
        const response = await apiRequest('/admin/category-breakdown');
        const data = response.data || [];
        
        renderCategoryBreakdown(data);
    } catch (error) {
        console.error('Failed to load category breakdown:', error);
    }
}

function renderCategoryBreakdown(data) {
    const chartContainer = document.querySelectorAll('.chart-container')[1];
    if (!chartContainer) return;

    let html = '<div style="padding: 20px;">';
    html += '<h4 style="margin-top: 0;">Category Breakdown</h4>';
    
    if (data.length > 0) {
        const total = data.reduce((sum, item) => sum + item.count, 0);
        
        html += '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">';
        data.forEach(item => {
            const percentage = Math.round((item.count / total) * 100);
            html += `
                <div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span>${item.category}</span>
                        <span style="font-weight: bold;">${percentage}%</span>
                    </div>
                    <div style="background: #e0e0e0; height: 8px; border-radius: 4px; overflow: hidden;">
                        <div style="background: linear-gradient(to right, var(--primary-color), var(--secondary-color)); height: 100%; width: ${percentage}%;"></div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
    }
    
    html += '</div>';
    chartContainer.innerHTML = html;
}

async function loadRecentRentals() {
    try {
        const response = await apiRequest('/admin/recent-rentals?limit=10');
        const rentals = response.data || [];
        
        displayRecentRentals(rentals);
    } catch (error) {
        console.error('Failed to load recent rentals:', error);
    }
}

function displayRecentRentals(rentals) {
    const tableBody = document.querySelector('table tbody');
    if (!tableBody) return;

    tableBody.innerHTML = rentals.map(rental => `
        <tr>
            <td>${rental.rentalId || '#' + Math.random().toString(36).substr(2, 9)}</td>
            <td>${rental.userName || 'User'}</td>
            <td>${rental.itemName || 'Item'}</td>
            <td>${formatCurrency(rental.amount)}</td>
            <td><span class="status-badge status-${rental.status?.toLowerCase() || 'active'}">${rental.status || 'Active'}</span></td>
            <td style="white-space: nowrap;">
                <button class="btn btn-sm btn-outline" onclick="viewRentalDetails('${rental.rentalId}')">View</button>
                <button class="btn btn-sm btn-primary" onclick="manageRental('${rental.rentalId}')">Manage</button>
            </td>
        </tr>
    `).join('');
}

function setupEventListeners() {
    // Sidebar navigation
    const navLinks = document.querySelectorAll('.admin-sidebar a, .mobile-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            if (link.href.includes('#')) {
                e.preventDefault();
                const section = link.getAttribute('href');
                switchAdminSection(section);
            }
        });
    });

    // Notification close buttons
    const notificationClose = document.querySelectorAll('.notification-item .close-btn');
    notificationClose.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.notification-item').remove();
        });
    });

    // Table search/filter
    const searchInput = document.querySelector('input[type="search"]');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(async (e) => {
            await filterRentals(e.target.value);
        }, 300));
    }

    // Status filter buttons
    const statusFilters = document.querySelectorAll('.status-filter-btn');
    statusFilters.forEach(btn => {
        btn.addEventListener('click', async (e) => {
            statusFilters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            await filterRentals(btn.textContent.trim());
        });
    });
}

function switchAdminSection(section) {
    const sections = document.querySelectorAll('[data-section]');
    sections.forEach(s => s.style.display = 'none');

    const targetSection = document.querySelector(`[data-section="${section}"]`);
    if (targetSection) {
        targetSection.style.display = 'block';
    }
}

async function filterRentals(searchTerm) {
    try {
        const response = await apiRequest(`/admin/rentals?search=${encodeURIComponent(searchTerm)}`);
        displayRecentRentals(response.data || []);
    } catch (error) {
        showToast('Failed to filter rentals: ' + error.message, 'danger');
    }
}

async function viewRentalDetails(rentalId) {
    try {
        const response = await apiRequest(`/admin/rentals/${rentalId}`);
        
        // Display modal with detailed information
        displayRentalModal(response.data);
    } catch (error) {
        showToast('Failed to load rental details: ' + error.message, 'danger');
    }
}

function displayRentalModal(rental) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0;">Rental Details</h2>
                <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                <div>
                    <div style="color: #999; font-size: 12px; text-transform: uppercase; margin-bottom: 5px;">Rental ID</div>
                    <div style="font-weight: bold;">${rental.id}</div>
                </div>
                <div>
                    <div style="color: #999; font-size: 12px; text-transform: uppercase; margin-bottom: 5px;">Status</div>
                    <span class="status-badge status-${rental.status?.toLowerCase()}">${rental.status}</span>
                </div>
            </div>

            <div style="border-bottom: 1px solid #eee; padding: 20px 0; margin-bottom: 20px;">
                <h4 style="margin-top: 0;">User Information</h4>
                <p style="margin: 8px 0;"><strong>Name:</strong> ${rental.userName}</p>
                <p style="margin: 8px 0;"><strong>Email:</strong> ${rental.userEmail}</p>
                <p style="margin: 8px 0;"><strong>Phone:</strong> ${rental.userPhone}</p>
            </div>

            <div style="border-bottom: 1px solid #eee; padding: 20px 0; margin-bottom: 20px;">
                <h4 style="margin-top: 0;">Item Details</h4>
                <p style="margin: 8px 0;"><strong>Item:</strong> ${rental.itemName}</p>
                <p style="margin: 8px 0;"><strong>Price per Day:</strong> ${formatCurrency(rental.pricePerDay)}</p>
                <p style="margin: 8px 0;"><strong>Rental Days:</strong> ${rental.duration}</p>
            </div>

            <div style="border-bottom: 1px solid #eee; padding: 20px 0; margin-bottom: 20px;">
                <h4 style="margin-top: 0;">Dates</h4>
                <p style="margin: 8px 0;"><strong>Rental From:</strong> ${formatDate(rental.rentalFrom)}</p>
                <p style="margin: 8px 0;"><strong>Rental To:</strong> ${formatDate(rental.rentalTo)}</p>
            </div>

            <div style="padding: 20px 0; margin-bottom: 20px;">
                <h4 style="margin-top: 0;">Amount</h4>
                <div style="display: grid; grid-template-columns: 1fr 1fr;">
                    <div>
                        <span style="color: #999;">Rental Amount:</span>
                        <p style="margin: 5px 0; font-weight: bold;">${formatCurrency(rental.amount)}</p>
                    </div>
                    <div>
                        <span style="color: #999;">Security Deposit:</span>
                        <p style="margin: 5px 0; font-weight: bold;">${formatCurrency(rental.deposit)}</p>
                    </div>
                </div>
            </div>

            <div style="display: flex; gap: 10px;">
                <button class="btn btn-primary" onclick="approveRental('${rental.id}'); this.closest('.modal').remove();">Approve</button>
                <button class="btn btn-outline" onclick="this.closest('.modal').remove();">Close</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

async function manageRental(rentalId) {
    // Show management options
    const actions = confirm('Actions:\nOK = View Details\nCancel = Cancel Rental\n\nProceed to View Details?');
    
    if (actions) {
        viewRentalDetails(rentalId);
    } else {
        cancelRental(rentalId);
    }
}

async function approveRental(rentalId) {
    try {
        const response = await apiRequest(`/admin/rentals/${rentalId}/approve`, {
            method: 'POST'
        });

        if (response.success) {
            showToast('Rental approved successfully', 'success');
            loadRecentRentals();
        }
    } catch (error) {
        showToast('Failed to approve rental: ' + error.message, 'danger');
    }
}

async function cancelRental(rentalId) {
    if (!confirm('Are you sure you want to cancel this rental?')) {
        return;
    }

    try {
        const response = await apiRequest(`/admin/rentals/${rentalId}/cancel`, {
            method: 'POST'
        });

        if (response.success) {
            showToast('Rental cancelled successfully', 'success');
            loadRecentRentals();
        }
    } catch (error) {
        showToast('Failed to cancel rental: ' + error.message, 'danger');
    }
}

// Utility debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
