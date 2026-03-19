// Dashboard.js - User dashboard functionality

// Update user info immediately on page load
function initDashboard() {
    const user = getUser();
    
    if (!user) {
        window.location.href = '/login.html';
        return;
    }
    
    console.log('User loaded:', user);
    
    // Update user name and email in sidebar IMMEDIATELY
    const nameEl = document.getElementById('sidebar-user-name');
    const emailEl = document.getElementById('sidebar-user-email');
    const welcomeEl = document.getElementById('welcome-text');
    
    console.log('Elements found:', { nameEl, emailEl, welcomeEl });
    
    if (nameEl) {
        nameEl.textContent = user.name || 'User';
        nameEl.style.visibility = 'visible';
    }
    if (emailEl) {
        emailEl.textContent = user.email || '';
        emailEl.style.visibility = 'visible';
    }
    if (welcomeEl) {
        welcomeEl.innerHTML = `Welcome back, ${user.name || 'User'}! 👋`;
        welcomeEl.style.visibility = 'visible';
    }
    
    console.log('Dashboard initialized');
    
    // Load dashboard data after initializing
    loadDashboardData();
}

// Ensure the function runs when DOM is ready
document.addEventListener('DOMContentLoaded', initDashboard, { once: true });

// If DOM is already loaded when this script runs
if (document.readyState !== 'loading') {
    setTimeout(initDashboard, 100);
}

async function loadDashboardData() {
    try {
        const response = await apiRequest('/user/dashboard');
        const data = response.data;

        // Update stats only for users with data
        if (data.stats) {
            updateStatsUI(data.stats);
        }

        // Load rentals table (only if there are rentals)
        if (data.rentals && data.rentals.length > 0) {
            displayRentals(data.rentals);
        } else {
            // Clear table and show empty state
            const tbody = document.querySelector('table tbody');
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 30px; color: #999;">No active rentals yet. <a href="/products.html" style="color: var(--primary-color); text-decoration: none;">Start browsing</a></td></tr>';
            }
        }
    } catch (error) {
        console.error('Failed to load dashboard:', error);
        if (error.message.includes('401') || error.message.includes('403')) {
            clearAuth();
            window.location.href = '/login.html';
        }
    }
}

function updateStatsUI(stats) {
    // Update stat cards dynamically
    const statElements = document.querySelectorAll('.stat-value');
    if (statElements.length >= 4) {
        statElements[0].textContent = stats.activeRentals || 0;
        statElements[1].textContent = stats.totalRentals || 0;
        statElements[2].textContent = stats.totalListings || 0;
        statElements[3].textContent = `₹${(stats.totalEarnings || 0).toLocaleString('en-IN')}`;
    }
}

function displayRentals(rentals) {
    const tbody = document.querySelector('table tbody');
    if (!tbody || rentals.length === 0) return;

    tbody.innerHTML = rentals.map(rental => `
        <tr>
            <td>
                <div style="display: flex; align-items: center; gap: var(--spacing-md);">
                    <img src="${rental.image}" alt="${rental.itemName}" style="width: 40px; height: 40px; object-fit: cover; border-radius: var(--border-radius);">
                    <div>
                        <div style="font-weight: 600;">${rental.itemName}</div>
                        <div style="font-size: var(--font-size-sm); color: var(--gray);">${rental.designer || ''}</div>
                    </div>
                </div>
            </td>
            <td>${rental.duration || '-'}</td>
            <td>${new Date(rental.pickupDate).toLocaleDateString('en-IN')}</td>
            <td>${new Date(rental.returnDate).toLocaleDateString('en-IN')}</td>
            <td>₹${rental.amount}</td>
            <td><span class="status-badge status-${(rental.status || '').toLowerCase()}">${rental.status || 'Active'}</span></td>
            <td>
                <div class="table-actions">
                    <button class="action-btn" onclick="viewRental(${rental.id})" title="View"><i class="fas fa-eye"></i></button>
                    ${rental.status === 'Pending' ? `<button class="action-btn" onclick="cancelRental(${rental.id})" title="Cancel"><i class="fas fa-ban"></i></button>` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function displayEarnings(earnings) {
    const earningsContainer = document.getElementById('earnings');
    if (!earningsContainer) return;

    earningsContainer.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-label">Total Earnings</div>
                <div class="stat-value">₹${(earnings.total || 0).toLocaleString('en-IN')}</div>
            </div>
            <div class="stat-card success">
                <div class="stat-label">This Month</div>
                <div class="stat-value">₹${(earnings.pending || 0).toLocaleString('en-IN')}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Pending Payouts</div>
                <div class="stat-value">₹${(earnings.completed || 0).toLocaleString('en-IN')}</div>
            </div>
        </div>
    `;
}

async function viewRental(rentalId) {
    // Navigate to rental details
    window.location.href = `/my-rentals.html?id=${rentalId}`;
}

async function cancelRental(rentalId) {
    if (!confirm('Are you sure you want to cancel this rental?')) return;

    try {
        await apiRequest(`/rentals/${rentalId}/cancel`, { method: 'POST' });
        showToast('Rental cancelled successfully', 'success');
        loadDashboardData();
    } catch (error) {
        showToast('Failed to cancel rental', 'danger');
    }
}
