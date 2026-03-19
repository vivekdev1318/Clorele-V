// API Configuration
const API_URL = 'http://localhost:3001/api';

// Get token from localStorage
function getToken() {
    return localStorage.getItem('token');
}

// Get user from localStorage
function getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

// Save token and user
function saveAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

// Clear auth
function clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

// Check if user is logged in
function isLoggedIn() {
    return !!getToken();
}

// API request helper with authentication
async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                clearAuth();
                window.location.href = '/login.html';
            }
            throw new Error(data.message || 'Request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

// Format currency
function formatCurrency(amount) {
    return `₹${parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Show toast notification
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Logout function
function logout() {
    clearAuth();
    showToast('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = '/index.html';
    }, 1000);
}

// Update navbar based on auth status
function updateNavbar() {
    const user = getUser();
    const navLinks = document.querySelector('.nav-links');
    
    if (!navLinks) return;
    
    if (user) {
        navLinks.innerHTML = `
            <a href="/index.html">Home</a>
            <a href="/products.html">Browse</a>
            <a href="/wishlist.html">Wishlist</a>
            <a href="/cart.html">Cart</a>
            <a href="/user-dashboard.html">${user.name}</a>
            <a href="#" onclick="logout()" class="btn-primary">Logout</a>
        `;
    } else {
        navLinks.innerHTML = `
            <a href="/index.html">Home</a>
            <a href="/products.html">Browse</a>
            <a href="/login.html" class="btn-primary">Login</a>
            <a href="/register.html" class="btn-secondary">Sign Up</a>
        `;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();
});