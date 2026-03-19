require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const slugify = require('slugify');
const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests from localhost and 127.0.0.1 on any port
    const allowedOrigins = [
      'http://localhost:5500',
      'http://127.0.0.1:5500',
      'http://localhost:8080',
      'http://127.0.0.1:8080',
      'http://localhost:3000',
      'http://127.0.0.1:3000'
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET;

// ============= AUTHENTICATION MIDDLEWARE =============

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

const isAdmin = (req, res, next) => {
  if (req.user.accountType !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// ============= AUTH ROUTES =============

// Register
app.post('/api/auth/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Invalid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').matches(/^[0-9]{10}$/).withMessage('Invalid phone number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, phone, address, city, state, pincode } = req.body;

    // Check if user exists
    const [existingUsers] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate avatar
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=200`;

    // Insert user
    const [result] = await db.query(
      `INSERT INTO users (name, email, password, phone, address, city, state, pincode, avatar, account_type) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'user')`,
      [name, email, hashedPassword, phone, address || null, city || null, state || null, pincode || null, avatar]
    );

    // Generate JWT
    const token = jwt.sign(
      { id: result.insertId, email, accountType: 'user' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: result.insertId,
        name,
        email,
        avatar,
        accountType: 'user'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    // Get user
    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ? AND status = "active"',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = users[0];

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Update last login
    await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, accountType: user.account_type },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        accountType: user.account_type,
        rating: user.rating,
        verified: user.verified
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get current user
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, name, email, phone, address, city, state, pincode, avatar, account_type, rating, total_listings, total_rentals, total_earnings, verified, joined_date FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user dashboard
app.get('/api/user/dashboard', authenticateToken, async (req, res) => {
  try {
    // Get user stats
    const [users] = await db.query(
      'SELECT total_rentals, total_listings, total_earnings, verified FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = users[0];

    res.json({
      stats: {
        activeRentals: 0,
        totalRentals: user.total_rentals || 0,
        totalListings: user.total_listings || 0,
        totalEarnings: user.total_earnings || 0,
        verified: user.verified
      },
      rentals: [],
      earnings: {
        total: user.total_earnings || 0,
        pending: 0,
        completed: 0
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============= PRODUCTS ROUTES =============

// Get all products with filters
app.get('/api/products', async (req, res) => {
  try {
    const {
      category,
      subcategory,
      occasion,
      size,
      color,
      brand,
      condition,
      minPrice,
      maxPrice,
      search,
      sort = 'newest',
      page = 1,
      limit = 12
    } = req.query;

    let query = `
      SELECT p.*, u.name as owner_name, u.avatar as owner_avatar, u.rating as owner_rating
      FROM products p
      JOIN users u ON p.owner_id = u.id
      WHERE p.status = 'active'
    `;
    const params = [];

    if (search) {
      query += ` AND (p.name LIKE ? OR p.description LIKE ? OR p.tags LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (category) {
      query += ` AND p.category = ?`;
      params.push(category);
    }

    if (subcategory) {
      query += ` AND p.subcategory = ?`;
      params.push(subcategory);
    }

    if (occasion) {
      query += ` AND p.occasion = ?`;
      params.push(occasion);
    }

    if (size) {
      query += ` AND p.size = ?`;
      params.push(size);
    }

    if (color) {
      query += ` AND p.color = ?`;
      params.push(color);
    }

    if (brand) {
      query += ` AND p.brand = ?`;
      params.push(brand);
    }

    if (condition) {
      query += ` AND p.condition_status = ?`;
      params.push(condition);
    }

    if (minPrice) {
      query += ` AND p.rental_price >= ?`;
      params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
      query += ` AND p.rental_price <= ?`;
      params.push(parseFloat(maxPrice));
    }

    // Sorting
    switch (sort) {
      case 'price-low':
        query += ` ORDER BY p.rental_price ASC`;
        break;
      case 'price-high':
        query += ` ORDER BY p.rental_price DESC`;
        break;
      case 'popular':
        query += ` ORDER BY p.total_rentals DESC`;
        break;
      case 'rating':
        query += ` ORDER BY p.rating DESC`;
        break;
      case 'featured':
        query += ` ORDER BY p.featured DESC, p.created_at DESC`;
        break;
      default:
        query += ` ORDER BY p.created_at DESC`;
    }

    // Pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const [products] = await db.query(query, params);

    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM products p WHERE p.status = 'active'`;
    const countParams = [];

    if (search) {
      countQuery += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm);
    }
    // Add other filters to count query...

    const [countResult] = await db.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single product
app.get('/api/products/:id', async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT p.*, u.name as owner_name, u.avatar as owner_avatar, u.rating as owner_rating, u.total_listings as owner_listings
       FROM products p
       JOIN users u ON p.owner_id = u.id
       WHERE p.id = ? AND p.status = 'active'`,
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = products[0];

    // Increment views
    await db.query('UPDATE products SET views = views + 1 WHERE id = ?', [req.params.id]);

    // Get reviews
    const [reviews] = await db.query(
      `SELECT r.*, u.name as reviewer_name, u.avatar as reviewer_avatar
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ? AND r.status = 'approved'
       ORDER BY r.created_at DESC`,
      [req.params.id]
    );

    product.reviews_list = reviews;

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============= CART ROUTES =============

// Add to cart
app.post('/api/cart', authenticateToken, async (req, res) => {
  try {
    const { productId, startDate, endDate } = req.body;

    // Check if product exists and is available
    const [products] = await db.query(
      'SELECT * FROM products WHERE id = ? AND status = "active" AND available = TRUE',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not available' });
    }

    const product = products[0];

    // Calculate days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    if (days < 1) {
      return res.status(400).json({ message: 'Invalid rental period' });
    }

    const totalPrice = days * product.rental_price;

    // Check if already in cart
    const [existing] = await db.query(
      'SELECT id FROM cart WHERE user_id = ? AND product_id = ?',
      [req.user.id, productId]
    );

    if (existing.length > 0) {
      // Update existing
      await db.query(
        `UPDATE cart SET start_date = ?, end_date = ?, rental_days = ?, total_price = ? 
         WHERE user_id = ? AND product_id = ?`,
        [startDate, endDate, days, totalPrice, req.user.id, productId]
      );
    } else {
      // Insert new
      await db.query(
        `INSERT INTO cart (user_id, product_id, start_date, end_date, rental_days, rental_price, deposit, total_price)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, productId, startDate, endDate, days, product.rental_price, product.deposit, totalPrice]
      );
    }

    res.json({ message: 'Added to cart successfully' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get cart
app.get('/api/cart', authenticateToken, async (req, res) => {
  try {
    const [cartItems] = await db.query(
      `SELECT c.*, p.name as product_name, p.images, p.category, p.size, p.color
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [req.user.id]
    );

    const totalAmount = cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0);
    const totalDeposit = cartItems.reduce((sum, item) => sum + parseFloat(item.deposit), 0);

    res.json({
      items: cartItems,
      summary: {
        totalItems: cartItems.length,
        totalAmount,
        totalDeposit,
        grandTotal: totalAmount + totalDeposit
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Remove from cart
app.delete('/api/cart/:productId', authenticateToken, async (req, res) => {
  try {
    await db.query(
      'DELETE FROM cart WHERE user_id = ? AND product_id = ?',
      [req.user.id, req.params.productId]
    );

    res.json({ message: 'Removed from cart' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============= FAVORITES/WISHLIST =============

// Add to favorites
app.post('/api/favorites/:productId', authenticateToken, async (req, res) => {
  try {
    await db.query(
      'INSERT IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)',
      [req.user.id, req.params.productId]
    );

    await db.query(
      'UPDATE products SET favorites = favorites + 1 WHERE id = ?',
      [req.params.productId]
    );

    res.json({ message: 'Added to favorites' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Remove from favorites
app.delete('/api/favorites/:productId', authenticateToken, async (req, res) => {
  try {
    await db.query(
      'DELETE FROM favorites WHERE user_id = ? AND product_id = ?',
      [req.user.id, req.params.productId]
    );

    await db.query(
      'UPDATE products SET favorites = favorites - 1 WHERE id = ? AND favorites > 0',
      [req.params.productId]
    );

    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get favorites
app.get('/api/favorites', authenticateToken, async (req, res) => {
  try {
    const [favorites] = await db.query(
      `SELECT p.*, f.added_at
       FROM favorites f
       JOIN products p ON f.product_id = p.id
       WHERE f.user_id = ? AND p.status = 'active'
       ORDER BY f.added_at DESC`,
      [req.user.id]
    );

    res.json(favorites);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
// ============= SERVER START =============

app.get('/', (req, res) => {
  res.json({
    message: 'CLORELE API Server',
    version: '1.0.0',
    status: 'Running'
  });
});

db.getConnection().then(() => {
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║           🎉 CLORELE Backend Server 🎉                ║
║                                                        ║
║  Server:     http://localhost:${PORT}                    ║
║  Status:     ✅ Running                                ║
║  Mode:       ${process.env.NODE_ENV}                   ║
║  Database:   ✅ Connected (${process.env.DB_NAME})     ║
║                                                        ║
║  Ready to accept requests!                             ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
    `);
  });
}).catch(err => {
  console.error('Failed to connect to database:', err.message);
  process.exit(1);
});
// ============= CONTINUE? =============

// This is getting VERY long. Should I continue with:
// 1. Checkout/Order Creation
// 2. User Dashboard
// 3. List Clothes
// 4. Admin Panel APIs
// 5. Reviews
// 6. Notifications

// OR provide frontend files first?