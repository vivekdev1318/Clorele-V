// Login Form Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('errorMessage');
        const successDiv = document.getElementById('successMessage');
        
        // Hide previous messages
        errorDiv.style.display = 'none';
        successDiv.style.display = 'none';
        
        // Validate
        if (!email || !password) {
            errorDiv.textContent = 'Please fill in all fields';
            errorDiv.style.display = 'block';
            return;
        }
        
        try {
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Logging in...';
            
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            console.log('Login Response OK:', response.ok);
            console.log('Login Response Data:', data);
            
            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }
            
            // Save auth data
            saveAuth(data.token, data.user);
            
            console.log('Login Auth saved. Token:', data.token);
            console.log('Login User:', data.user);
            
            // Show success
            successDiv.textContent = 'Login successful! Redirecting...';
            successDiv.style.display = 'block';
            
            // Redirect based on user type
            setTimeout(() => {
                console.log('Login Redirecting...');
                if (data.user.role === 'admin') {
                    window.location.href = '/admin/dashboard.html';
                } else {
                    window.location.href = '/user-dashboard.html';
                }
            }, 1000);
            
        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.style.display = 'block';
            
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
        }
    });
}

// Register Form Handler
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const terms = document.getElementById('terms').checked;
        
        const errorDiv = document.getElementById('errorMessage');
        const successDiv = document.getElementById('successMessage');
        
        // Hide previous messages
        errorDiv.style.display = 'none';
        successDiv.style.display = 'none';
        
        // Validate
        if (!name || !email || !phone || !password) {
            errorDiv.textContent = 'Please fill in all required fields';
            errorDiv.style.display = 'block';
            return;
        }
        
        if (phone.length !== 10 || !/^[0-9]+$/.test(phone)) {
            errorDiv.textContent = 'Please enter a valid 10-digit phone number';
            errorDiv.style.display = 'block';
            return;
        }
        
        if (password.length < 6) {
            errorDiv.textContent = 'Password must be at least 6 characters long';
            errorDiv.style.display = 'block';
            return;
        }
        
        if (password !== confirmPassword) {
            errorDiv.textContent = 'Passwords do not match';
            errorDiv.style.display = 'block';
            return;
        }
        
        if (!terms) {
            errorDiv.textContent = 'Please accept the terms and conditions';
            errorDiv.style.display = 'block';
            return;
        }
        
        try {
            const submitBtn = registerForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating account...';
            
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    name, 
                    email, 
                    phone, 
                    password 
                })
            });
            
            const data = await response.json();
            
            console.log('Response OK:', response.ok);
            console.log('Response Data:', data);
            
            if (!response.ok) {
                if (data.errors) {
                    throw new Error(data.errors.map(e => e.msg).join(', '));
                }
                throw new Error(data.message || 'Registration failed');
            }
            
            // Save auth data
            saveAuth(data.token, data.user);
            
            console.log('Auth saved. Token:', data.token);
            console.log('User:', data.user);
            
            // Show success
            successDiv.textContent = 'Account created successfully! Redirecting...';
            successDiv.style.display = 'block';
            
            // Redirect to dashboard
            setTimeout(() => {
                console.log('Redirecting to user-dashboard.html');
                window.location.href = '/user-dashboard.html';
            }, 1500);
            
        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.style.display = 'block';
            
            const submitBtn = registerForm.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Create Account';
        }
    });
}

// Check if already logged in (only redirect if token exists AND valid)
document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname;
    const token = getToken();
    
    // Only redirect if there's a valid token
    if (token && (currentPage.includes('login.html') || currentPage.includes('register.html'))) {
        const user = getUser();
        if (user && user.role === 'admin') {
            window.location.href = '/admin/dashboard.html';
        } else if (user && user.id) {
            window.location.href = '/user-dashboard.html';
        }
    }
});