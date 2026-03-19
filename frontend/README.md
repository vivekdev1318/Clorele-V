# Clorele Frontend - Complete Documentation

## Project Overview
Clorele is a premium fashion rental platform frontend application built with vanilla HTML5, CSS3, and JavaScript (ES6+). This is a professional, production-grade frontend designed for a sustainable clothing rental business with user dashboards, product browsing, and admin management.

## Technology Stack
- **HTML5** - Semantic markup with accessibility considerations
- **CSS3** - CSS Variables for theming, responsive design, BEM-like naming
- **JavaScript ES6+** - Vanilla JS (no frameworks), async/await, event-driven architecture
- **Font Awesome 6.4.0** - Icon library for UI elements
- **LocalStorage API** - Client-side cart and wishlist persistence
- **REST API Integration** - Backend API communication with JWT authentication

## Project Structure

```
frontend/
├── css/
│   ├── style.css              # Main design system & global styles (500+ lines)
│   ├── navbar.css             # Navigation styling (250+ lines)
│   ├── footer.css             # Footer styling (150+ lines)
│   ├── products.css           # Product page styling (350+ lines)
│   ├── dashboard.css          # Dashboard & user panel styling (400+ lines)
│   └── admin.css              # Admin panel styling (450+ lines)
│
├── js/
│   ├── config.js              # API config & auth (existing)
│   ├── auth.js                # Auth forms handler (existing)
│   ├── navbar.js              # Navigation logic (50+ lines)
│   ├── products.js            # Products listing & filtering (200+ lines)
│   ├── product-detail.js      # Product detail logic (80+ lines)
│   ├── cart.js                # Cart management (130+ lines)
│   ├── wishlist.js            # Wishlist logic (100+ lines)
│   ├── dashboard.js           # User dashboard (80+ lines)
│   ├── list-clothes.js        # Item listing form (150+ lines)
│   ├── admin.js               # Admin dashboard (300+ lines)
│   ├── checkout.js            # Checkout process (350+ lines)
│   ├── order-confirmation.js  # Order confirmation (250+ lines)
│   ├── pagination-utils.js    # Pagination helper class (300+ lines)
│   └── form-validators.js     # Form validation utilities (400+ lines)
│
├── admin/
│   ├── login.html             # Admin login page
│   └── dashboard.html         # Admin dashboard
│
├── index.html                 # Landing page with hero & features
├── products.html              # Product browsing with filters
├── product-detail.html        # Single product detail view
├── cart.html                  # Shopping cart
├── checkout.html              # Multi-step checkout
├── wishlist.html              # Wishlist management
├── order-confirmation.html    # Order confirmation & tracking
├── user-dashboard.html        # User main dashboard
├── my-rentals.html            # Rental history & management
├── my-listings.html           # User's listed items
├── list-clothes.html          # Form to list new items
├── profile.html               # User profile & settings
├── login.html                 # User login (existing)
├── register.html              # User registration (existing)
└── README.md                  # This file
```

## CSS Design System

### Color Palette
- **Primary**: `#667eea` (Purple)
- **Secondary**: `#764ba2` (Dark Purple)
- **Success**: `#10b981` (Green)
- **Danger**: `#ef4444` (Red)
- **Warning**: `#f59e0b` (Amber)
- **Info**: `#3b82f6` (Blue)
- **Light Gray**: `#f9fafb`
- **Dark Gray**: `#111`
- **Text Gray**: `#666`, `#999`

### Spacing Scale
- `xs`: 4px
- `sm`: 8px
- `md`: 16px
- `lg`: 24px
- `xl`: 32px
- `2xl`: 48px

### Typography
- **Primary Font**: Segoe UI, -apple-system
- **Heading Font**: Poppins (with fallback to system fonts)
- **Code Font**: Courier New

### Border Radius
- **Base**: 8px
- **Large**: 12px
- **Full**: 9999px

### Shadows
- **Small**: `0 1px 2px rgba(0,0,0,0.05)`
- **Medium**: `0 4px 6px rgba(0,0,0,0.1)`
- **Large**: `0 10px 15px rgba(0,0,0,0.1)`
- **Extra Large**: `0 20px 25px rgba(0,0,0,0.1)`

## HTML Pages Documentation

### Public Pages

#### index.html (Landing Page)
- Hero section with CTA
- 6 Feature cards (Premium Brands, Save 90%, Eco-Friendly, etc.)
- "How It Works" 4-step section
- Featured products grid
- Newsletter signup
- Social proof section

#### products.html (Product Browsing)
- Sidebar filters (Category, Price, Size, Designer, Rating)
- Product grid with hover effects
- Sort functionality (Newest, Popular, Rating, Price)
- Pagination controls
- Add to cart/wishlist from grid
- Search functionality

#### product-detail.html (Single Product)
- Image gallery with thumbnail navigation
- Product information (name, designer, ratings)
- Pricing display with original price strikethrough
- Rental duration selector (2, 3, 5 days)
- Date picker for rental period
- Security deposit information
- Delivery guarantee section
- Similar products carousel
- Customer reviews section

#### cart.html (Shopping Cart)
- Cart item listing with images
- Quantity adjusters (decrease/increase/remove)
- Order summary sidebar
  - Subtotal
  - Security deposit (50% of rental)
  - Delivery fee
  - Total amount
- Empty cart state with CTA
- Proceed to checkout button

#### checkout.html (Multi-Step Checkout)
- **Step 1**: Delivery address form
  - Full name, phone, address, city, zip code
  - Form validation
- **Step 2**: Rental dates selection
  - Start and end date pickers
  - Duration validation (min 2 days)
- **Step 3**: Payment method selection
  - Credit/Debit card (with card masking)
  - UPI (Unified Payments Interface)
  - Digital wallet option
- Order summary sidebar (always visible)
- Terms & conditions checkbox
- Submit order button

#### wishlist.html (Wishlist)
- Wishlist items grid
- Remove from wishlist button
- "Add to Cart" button
- "View Details" link
- Empty wishlist state

#### order-confirmation.html (Confirmation Page)
- Order success indicator (checkmark)
- Order ID and confirmation date
- Delivery address display
- Rental items summary
- Rental period display
- Order tracking status (4 steps)
- "What happens next?" information box
- Action buttons (View Rental, Continue Shopping)

### User Dashboard Pages

#### user-dashboard.html (Main Dashboard)
- Sidebar navigation menu
- 4 Stat cards (Active Rentals, Completed, Listed Items, Outstanding)
- Tabbed interface:
  - Active Rentals table
  - Rental History table
  - Earnings table with breakdown
- Quick actions

#### my-rentals.html (Rental History)
- 3 tabs (Active, Upcoming, Completed)
- Rental items table with:
  - Product name & image
  - Rental dates
  - Amount paid
  - Status badge
  - Action buttons (View, Manage, Return)

#### my-listings.html (User Listings)
- 4 Stat cards (Listed Items, Total Rents, Earnings, Rating)
- Active listings table with:
  - Product name & category
  - Rental price per day
  - Number of active rentals
  - Rating
  - Action buttons (Edit, Delete, View Analytics)
- Option to list new items

#### list-clothes.html (Item Listing Form)
- **Section 1**: Basic Information
  - Item name, category, designer
  - Item description (textarea)
- **Section 2**: Item Details
  - Size, color, material, condition, occasion
- **Section 3**: Pricing
  - 2-day rental rate
  - 3-day rental rate
  - 5-day rental rate
  - Security deposit percentage
- **Section 4**: Photos
  - Drag-drop image upload area
  - Multiple image support
  - Image preview with remove buttons
- **Section 5**: Availability
  - Start date for listing
  - End date for availability
  - Holiday blocks
- **Section 6**: Terms
  - Care instructions checkbox
  - Insurance option
  - Cancellation policy acceptance
  - Submit button

#### profile.html (User Profile)
- User information section
  - Profile picture upload/change
  - Name, email, phone (editable)
- Address book
  - Current address
  - Add/edit address
- Preferences
  - Email notifications toggle
  - Size preferences
  - Style preferences
- Security
  - Change password form
  - Two-factor authentication option
- Account
  - Account deletion (with warning)
  - Download data option

### Admin Pages

#### admin/login.html (Admin Authentication)
- Email and password login fields
- "Remember me" checkbox
- Admin-specific messaging
- Redirect to admin dashboard on success

#### admin/dashboard.html (Admin Dashboard)
- Sidebar navigation (Dashboard, Users, Products, Orders, Payments, Disputes, Settings)
- Header with notifications and admin info
- 4 Metric cards:
  - Total Users
  - Active Listings
  - Total Revenue
  - Total Rentals
- Revenue trend chart (last 30 days)
- Category breakdown chart
- Recent rentals table with:
  - Rental ID
  - User name
  - Item name
  - Amount
  - Status
  - Action buttons (View, Manage)
- Search and filter functionality
- Status filter buttons

## JavaScript Modules Documentation

### config.js (API & Auth Configuration)
**Existing functionality** - Main configuration hub
```javascript
// Constants
const API_URL = 'http://localhost:3000/api'

// Auth management
getToken() - Get JWT token from localStorage
getUser() - Get current user object
saveAuth(data) - Save token and user info
clearAuth() - Clear auth data on logout
isLoggedIn() - Check if user is authenticated

// API request helper
apiRequest(endpoint, options) - Centralized API call with auth header

// Utilities
formatCurrency(amount) - Format as Indian currency (₹)
formatDate(date) - Format date string
showToast(message, type) - Display notification
logout() - Clear auth and redirect
updateNavbar() - Update navbar based on auth status
```

### auth.js (Authentication Forms)
**Existing functionality** - Login and registration
```javascript
// Login form handler with validation
// Registration form with terms acceptance
// Auto-redirect if already logged in
// Password strength validation
```

### navbar.js (Navigation Logic)
```javascript
// Navbar initialization
setupDropdowns() - Dropdown menu functionality
toggleMobileMenu() - Mobile menu toggle
setupSearch() - Debounced search functionality
updateNavbar() - Update cart/wishlist counts on page load
```

### products.js (Product Management)
```javascript
// Load products from API
loadProducts() - Fetch all products
applyFilters() - Filter by category, size, price, rating
applySorting() - Sort by newest, popular, rating, price
displayProducts() - Render product grid
setupPagination() - Pagination controls
addToCart(productId) - Add product to localStorage cart
addToWishlist(productId) - Add to wishlist
```

### product-detail.js (Product Detail)
```javascript
// Load single product
loadProduct(productId) - Fetch product details
setupImageGallery() - Thumbnail switching
setupRentalOptions() - Rental duration selection
validateDates() - Date picker validation
addToCart() - Add to cart with rental options
```

### cart.js (Shopping Cart)
```javascript
// Cart management
loadCart() - Load cart from localStorage
displayCart() - Render cart items
updateQuantity(productId, quantity) - Update item quantity
removeFromCart(productId) - Remove item
calculateSummary() - Calculate subtotal, deposit, total
persistCart() - Save to localStorage
```

### wishlist.js (Wishlist Management)
```javascript
// Wishlist operations
loadWishlist() - Load wishlist from localStorage
displayWishlist() - Fetch and render wishlist items
removeFromWishlist(productId) - Remove item
addToCart() - Add from wishlist to cart
toggleWishlist(productId) - Add/remove from wishlist
```

### dashboard.js (User Dashboard)
```javascript
// Dashboard data loading
loadDashboardData() - Fetch user stats from API
displayStats() - Render stat cards
loadRentals() - Fetch rental history
displayRentals() - Render rental tables
manageRental(rentalId) - Rental actions (view, cancel, return)
```

### list-clothes.js (Item Listing)
```javascript
// Form handling
setupImageUpload() - Drag-drop and file upload
handleImageFiles() - Process uploaded images
displayImagePreview() - Show image previews with remove buttons
setupFormSubmission() - Form validation and submission
```

### admin.js (Admin Dashboard)
```javascript
// Admin functionality
isAdminLoggedIn() - Check admin auth
initializeAdminDashboard() - Load all data
loadDashboardMetrics() - Fetch admin metrics
loadRevenueChart() - Revenue trend data
loadCategoryBreakdown() - Category statistics
loadRecentRentals() - Fetch recent orders
filterRentals() - Search and filter rentals
viewRentalDetails() - Show rental modal
manageRental() - Rental management options
approveRental(rentalId) - Approve order
cancelRental(rentalId) - Cancel order
```

### checkout.js (Checkout Process)
```javascript
// Checkout handling
loadOrderSummary() - Display order total
setupFormHandlers() - Address and date forms
setupPaymentMethodTabs() - Payment method switching
validateAndSaveAddress() - Address validation
validateDates() - Rental period validation
submitCheckout() - Process order
initiateUPIPayment() - UPI payment flow
```

### order-confirmation.js (Confirmation Page)
```javascript
// Order confirmation display
loadOrderConfirmation() - Fetch order details
displayOrderConfirmation() - Render confirmation page
displayRentalItems() - Show order items
displayTracking() - Show order tracking status
trackOrder() - Get real-time tracking
emailReceipt() - Send receipt to email
downloadReceipt() - Download receipt as PDF
cancelOrder() - Cancel order (if allowed)
```

### pagination-utils.js (Pagination Helper)
```javascript
// Paginator class
Paginator - Reusable pagination class
setItems() - Set items to paginate
goToPage() - Navigate to page
nextPage() / previousPage() - Page navigation
render() - Render items and controls

// Render functions
renderProductCard() - Product card template
renderAdminRentalRow() - Admin table row template

// Utilities
TableSorter - Sort table columns
filterTableRows() - Filter table rows
exportTableToCSV() - Export data to CSV
setupLazyLoading() - Lazy load images
```

### form-validators.js (Form Validation)
```javascript
// FormValidator object
isValidEmail() - Email format
isValidPhone() - 10-digit phone
isValidPassword() - Password complexity rules
isValidName() - Name format
isValidCardNumber() - Card Luhn check
isValidCVV() - CVV format
isValidExpiry() - Card expiry date
isValidZipCode() - 6-digit pin code
isValidUPI() - UPI format
isValidGST() - Indian GST format
isValidAadhaar() - Aadhaar format
isValidPAN() - PAN format

// FormFieldValidator class
Required field validation
with custom error messages
Real-time error display

// InputMask utilities
cardNumber() - Format card number
phone() - Format phone number
expiry() - Format MM/YY
zipCode() - Format pin code
percentage() - Format 0-100

// Password strength indicator
setupPasswordStrengthIndicator() - Visual feedback
```

## Backend API Integration

### Expected API Endpoints

#### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/logout` - Logout (optional)
- `GET /auth/verify` - Verify token (optional)

#### Products
- `GET /products` - List all products (supports filters, sorting)
- `GET /products/:id` - Get single product
- `POST /products/list` - List new item (multipart/form-data)
- `PUT /products/:id` - Update product
- `DELETE /products/:id` - Delete product

#### Orders & Rentals
- `GET /orders` - List user orders
- `GET /orders/:id` - Get order details
- `POST /orders/create` - Create new order
- `POST /orders/:id/cancel` - Cancel order
- `GET /orders/:id/track` - Track order
- `POST /orders/:id/email-receipt` - Email receipt
- `GET /rentals` - List rentals
- `GET /rentals/:id` - Get rental details
- `POST /rentals/:id/cancel` - Cancel rental
- `POST /rentals/:id/return` - Return item

#### User Dashboard
- `GET /user/dashboard` - Get user stats
- `GET /user/profile` - Get user profile
- `PUT /user/profile` - Update profile
- `POST /user/change-password` - Change password
- `POST /user/delete-account` - Delete account

#### Admin
- `GET /admin/metrics` - Dashboard metrics
- `GET /admin/revenue-trend` - Revenue data
- `GET /admin/category-breakdown` - Category stats
- `GET /admin/recent-rentals` - Recent orders
- `GET /admin/rentals` - Rentals list with filters
- `GET /admin/rentals/:id` - Get rental details
- `POST /admin/rentals/:id/approve` - Approve rental
- `POST /admin/rentals/:id/cancel` - Cancel rental
- `GET /admin/users` - List users
- `POST /admin/users/:id/block` - Block user

#### Payments
- `POST /payments/upi/initiate` - Initiate UPI payment
- `GET /payments/status/:transactionId` - Check payment status
- `POST /payments/webhook` - Payment callback handler

#### Uploads
- `POST /uploads` - Upload images/files
- `DELETE /uploads/:fileId` - Delete uploaded file

## Setup Instructions

### 1. Prerequisites
- Node.js backend server running at `http://localhost:3000`
- Modern web browser (Chrome, Firefox, Safari, Edge)
- API endpoints configured and working

### 2. Configuration
Edit `js/config.js` to match your backend:
```javascript
const API_URL = 'http://localhost:3000/api'
```

### 3. File Structure
Ensure all files are in correct locations:
```
frontend/
├── css/
├── js/
├── admin/
├── [all HTML files]
```

### 4. Database Setup
Backend should have:
- Users table with roles (user, admin)
- Products table with rental data
- Rentals/Orders table
- Payments table

### 5. Authentication Flow
```
User Login → JWT Token → Stored in localStorage
↓
apiRequest() includes Authorization header
↓
401/403 Response → clearAuth() → Redirect to login
↓
Success → updateNavbar() → Show user info
```

## Key Features Implemented

### User Features
- ✅ User authentication (login/register)
- ✅ Product browsing with filters & sorting
- ✅ Product details with image gallery
- ✅ Shopping cart with localStorage
- ✅ Wishlist management
- ✅ Multi-step checkout process
- ✅ Multiple payment methods (Card, UPI, Wallet)
- ✅ Order confirmation with tracking
- ✅ User dashboard with rental history
- ✅ List new items for rent
- ✅ User profile management
- ✅ Rental management (view, extend, return)

### Admin Features
- ✅ Admin authentication
- ✅ Dashboard with metrics
- ✅ Revenue tracking
- ✅ Category analytics
- ✅ Recent rentals management
- ✅ Rental approval/rejection
- ✅ User management
- ✅ Dispute resolution interface

### Technical Features
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Form validation with custom error messages
- ✅ Real-time search with debounce
- ✅ Pagination for large lists
- ✅ Image upload with drag-drop
- ✅ Toast notifications
- ✅ Loading states
- ✅ Error handling
- ✅ SEO-friendly HTML structure
- ✅ Accessibility considerations

## Responsive Design
- **Mobile** (< 480px): Single column, stacked layout
- **Tablet** (480px - 768px): Two columns, adjusted spacing
- **Desktop** (> 768px): Full multi-column layout

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimizations
- Lazy loading for images
- Debounced search and filter
- LocalStorage for cart/wishlist (instant access)
- Efficient CSS with variables
- Minimal JavaScript bundle
- No third-party frameworks (vanilla JS)

## Security Considerations
- JWT authentication with localStorage
- Authorization header for API requests
- Form validation (client & server)
- HTTPS must be used in production
- CSRF token for state-changing requests
- Input sanitization before display
- Content Security Policy headers

## Environment Variables
Create `.env` file in frontend root:
```
REACT_APP_API_URL=http://localhost:3000/api
REACT_APP_JWT_TOKEN_KEY=token
```

## Troubleshooting

### Not loading products?
- Check API endpoint in config.js
- Verify backend API is running
- Check browser console for errors
- Ensure CORS is enabled on backend

### Cart not persisting?
- Check if localStorage is enabled
- Clear browser cache
- Check for JavaScript errors
- Verify localStorage key names

### Images not displaying?
- Check image URL format in product data
- Verify file paths in CSS
- Check image MIME types
- Use placeholder images for missing files

### Auth issues?
- Clear localStorage (token may be expired)
- Verify JWT token in API response
- Check Authorization header in requests
- Ensure token is being saved correctly

## Future Enhancement Ideas
- [ ] Real-time notifications (WebSocket)
- [ ] PDF receipt generation
- [ ] Advanced analytics dashboard
- [ ] Subscription plans
- [ ] Review and rating system
- [ ] Personalized recommendations
- [ ] Advanced search with Elasticsearch
- [ ] Community features (forums, blogs)
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Dark mode theme
- [ ] Payment gateway integration (Razorpay, Stripe)

## Support & Documentation
For API documentation, see backend README.
For component styling details, see individual CSS files.

## License
Proprietary - Clorele Platform

## Version
Frontend v1.0.0 - Production Ready
