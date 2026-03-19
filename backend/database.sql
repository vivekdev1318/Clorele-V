-- Create Database
CREATE DATABASE IF NOT EXISTS clorele_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE clorele_db;

-- Users Table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    account_type ENUM('user', 'shop', 'admin') DEFAULT 'user',
    avatar VARCHAR(255),
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_listings INT DEFAULT 0,
    total_rentals INT DEFAULT 0,
    total_earnings DECIMAL(10,2) DEFAULT 0.00,
    verified BOOLEAN DEFAULT FALSE,
    joined_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    status ENUM('active', 'suspended', 'deleted') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_account_type (account_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Products Table
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(250) UNIQUE,
    category ENUM('Men', 'Women', 'Kids', 'Unisex') NOT NULL,
    subcategory VARCHAR(50),
    occasion VARCHAR(50),
    size VARCHAR(20),
    brand VARCHAR(100),
    color VARCHAR(50),
    rental_price DECIMAL(10,2) NOT NULL,
    deposit DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2),
    images TEXT,
    primary_image VARCHAR(255),
    available BOOLEAN DEFAULT TRUE,
    owner_id INT NOT NULL,
    owner_type ENUM('user', 'shop') NOT NULL,
    condition_status ENUM('excellent', 'good', 'fair') DEFAULT 'good',
    description TEXT,
    fabric VARCHAR(100),
    tags TEXT,
    minimum_rental_days INT DEFAULT 1,
    maximum_rental_days INT DEFAULT 30,
    views INT DEFAULT 0,
    favorites INT DEFAULT 0,
    total_rentals INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    review_count INT DEFAULT 0,
    featured BOOLEAN DEFAULT FALSE,
    status ENUM('active', 'rented', 'maintenance', 'deleted') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_category (category),
    INDEX idx_owner (owner_id),
    INDEX idx_available (available),
    INDEX idx_status (status),
    FULLTEXT idx_search (name, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cart Table
CREATE TABLE cart (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    rental_days INT NOT NULL,
    rental_price DECIMAL(10,2) NOT NULL,
    deposit DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_product (user_id, product_id),
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Favorites Table
CREATE TABLE favorites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_favorite (user_id, product_id),
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rentals/Orders Table
CREATE TABLE rentals (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    total_deposit DECIMAL(10,2) NOT NULL,
    grand_total DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cod', 'online') DEFAULT 'cod',
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    order_status ENUM('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'active', 'returned', 'completed', 'cancelled') DEFAULT 'pending',
    shipping_address TEXT,
    delivery_date DATE,
    return_date DATE,
    actual_return_date DATE,
    late_fee DECIMAL(10,2) DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_user (user_id),
    INDEX idx_order_number (order_number),
    INDEX idx_status (order_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rental Items Table
CREATE TABLE rental_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    rental_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(200),
    product_image VARCHAR(255),
    owner_id INT NOT NULL,
    owner_name VARCHAR(100),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    rental_days INT NOT NULL,
    rental_price DECIMAL(10,2) NOT NULL,
    deposit DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    item_status ENUM('pending', 'confirmed', 'active', 'returned', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rental_id) REFERENCES rentals(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (owner_id) REFERENCES users(id),
    INDEX idx_rental (rental_id),
    INDEX idx_product (product_id),
    INDEX idx_owner (owner_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reviews Table
CREATE TABLE reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    rental_id INT NOT NULL,
    user_id INT NOT NULL,
    rating DECIMAL(2,1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(200),
    comment TEXT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'approved',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (rental_id) REFERENCES rentals(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_product (product_id),
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notifications Table
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    type ENUM('order', 'rental', 'review', 'system') NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    link VARCHAR(255),
    read_status BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_read (read_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Occasions Table
CREATE TABLE occasions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(120) UNIQUE NOT NULL,
    description TEXT,
    image VARCHAR(255),
    active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Default Admin (Password: Admin@Clorele2024)
INSERT INTO users (name, email, password, account_type, verified, status) VALUES
('CLORELE Admin', 'admin@clorele.com', '$2a$10$rqK3p9xKJ.kXZ3Q8.YfH2OxvZ8qE.9kKqXE8Y8F5yQ3e', 'admin', TRUE, 'active');

-- Insert Sample Occasions
INSERT INTO occasions (name, slug, description, active, display_order) VALUES
('Wedding', 'wedding', 'Perfect outfits for wedding ceremonies', TRUE, 1),
('Sangeet', 'sangeet', 'Vibrant clothes for sangeet functions', TRUE, 2),
('Mehendi', 'mehendi', 'Comfortable attire for mehendi', TRUE, 3),
('Reception', 'reception', 'Elegant dresses for reception', TRUE, 4),
('Birthday Party', 'birthday-party', 'Stylish outfits for birthdays', TRUE, 5),
('Cocktail Party', 'cocktail-party', 'Chic dresses for cocktails', TRUE, 6),
('Festival', 'festival', 'Traditional wear for festivals', TRUE, 7),
('Corporate Event', 'corporate-event', 'Professional business attire', TRUE, 8),
('Casual Party', 'casual-party', 'Trendy casual clothes', TRUE, 9),
('Photoshoot', 'photoshoot', 'Instagram-worthy outfits', TRUE, 10);

-- Insert Sample Shop User (Password: Shop@123)
INSERT INTO users (name, email, password, phone, address, city, state, account_type, avatar, verified, status) VALUES
('CLORELE Shop', 'shop@clorele.com', '$2a$10$xvZ8qE.9kKqXE8Y8F5yQ3.QkJxJ7p8YLqWZxR4F5Y', '9876543210', 'Fashion Street, Colaba', 'Mumbai', 'Maharashtra', 'shop', 'https://ui-avatars.com/api/?name=CLORELE+Shop&background=6366f1&color=fff', TRUE, 'active');

-- Insert Sample Products
INSERT INTO products (name, slug, category, subcategory, occasion, size, brand, color, rental_price, deposit, original_price, images, primary_image, owner_id, owner_type, condition_status, description, fabric, tags, featured, status) VALUES
('Elegant Red Evening Gown', 'elegant-red-evening-gown', 'Women', 'Gowns', 'Wedding', 'M', 'Sabyasachi', 'Red', 2500.00, 5000.00, 45000.00, '["https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600", "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600"]', 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600', 2, 'shop', 'excellent', 'Stunning red evening gown perfect for weddings. Features intricate embroidery and premium silk fabric.', 'Silk', '["wedding", "party", "formal", "designer", "sabyasachi"]', TRUE, 'active'),

('Classic Black Tuxedo', 'classic-black-tuxedo', 'Men', 'Suits', 'Wedding', 'L', 'Raymond', 'Black', 1800.00, 3500.00, 35000.00, '["https://images.unsplash.com/photo-1594938328870-f0d09d3fc004?w=600", "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600"]', 'https://images.unsplash.com/photo-1594938328870-f0d09d3fc004?w=600', 2, 'shop', 'excellent', 'Sophisticated black tuxedo for formal events. Tailored fit with premium wool blend.', 'Wool', '["wedding", "formal", "tuxedo", "raymond"]', TRUE, 'active'),

('Traditional Blue Lehenga', 'traditional-blue-lehenga', 'Women', 'Lehengas', 'Sangeet', 'S', 'Manish Malhotra', 'Blue', 3500.00, 7000.00, 65000.00, '["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600"]', 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600', 2, 'shop', 'excellent', 'Beautiful blue lehenga with golden embroidery. Perfect for sangeet and mehendi.', 'Silk', '["wedding", "traditional", "designer", "sangeet", "lehenga"]', TRUE, 'active'),

('Designer Sherwani', 'designer-sherwani', 'Men', 'Sherwanis', 'Wedding', 'M', 'Manyavar', 'Ivory', 2800.00, 5500.00, 48000.00, '["https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=600"]', 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=600', 2, 'shop', 'excellent', 'Elegant ivory sherwani with zari work. Perfect for weddings.', 'Silk', '["wedding", "traditional", "groom", "sherwani"]', FALSE, 'active'),

('Cocktail Party Dress', 'cocktail-party-dress', 'Women', 'Dresses', 'Cocktail Party', 'M', 'Zara', 'Emerald Green', 1200.00, 2500.00, 18000.00, '["https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600"]', 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600', 2, 'shop', 'good', 'Chic emerald green cocktail dress perfect for parties.', 'Polyester', '["party", "cocktail", "modern", "dress"]', FALSE, 'active'),

('Navy Blue Suit', 'navy-blue-suit', 'Men', 'Suits', 'Corporate Event', 'L', 'Peter England', 'Navy Blue', 1500.00, 3000.00, 25000.00, '["https://images.unsplash.com/photo-1593030668469-d04f3a2683e5?w=600"]', 'https://images.unsplash.com/photo-1593030668469-d04f3a2683e5?w=600', 2, 'shop', 'excellent', 'Professional navy blue suit for corporate events and meetings.', 'Cotton Blend', '["corporate", "formal", "suit", "business"]', FALSE, 'active');