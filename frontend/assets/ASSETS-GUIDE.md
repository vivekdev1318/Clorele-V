# Assets Guide - Clorele Frontend

## Overview
This directory contains all visual assets (images, icons, media) for the Clorele platform.

## Folder Structure

```
assets/
├── images/
│   ├── placeholder-product.svg       - Default product image placeholder
│   ├── hero-banner.svg               - Landing page hero section image
│   ├── category-dresses.svg          - Category card for dresses
│   ├── category-tops.svg             - Category card for tops & blouses
│   ├── category-formal.svg           - Category card for formal wear
│   ├── avatar-placeholder.svg        - Default user avatar
│   └── [future product images]
│
└── icons/
    ├── check-circle.svg              - Success/completion icon
    ├── star.svg                      - Rating/favorite star
    ├── error-circle.svg              - Error/alert icon
    ├── empty-cart.svg                - Empty state illustration
    └── [future icons]
```

## Available Assets

### Images

#### `placeholder-product.svg`
- **Size**: 400x400px
- **Usage**: Default product image when actual product image is not available
- **Where Used**: Product grid, product detail, cart, wishlist
- **HTML Example**:
```html
<img src="/assets/images/placeholder-product.svg" alt="Product Name">
```

#### `hero-banner.svg`
- **Size**: 1200x600px
- **Usage**: Landing page hero section background/banner
- **Where Used**: `index.html` hero section
- **CSS Example**:
```css
background-image: url('/assets/images/hero-banner.svg');
background-size: cover;
```

#### `category-dresses.svg`, `category-tops.svg`, `category-formal.svg`
- **Size**: 300x300px each
- **Usage**: Category showcase cards on landing page
- **Where Used**: `index.html` features section
- **HTML Example**:
```html
<div class="category-card">
  <img src="/assets/images/category-dresses.svg" alt="Dresses">
  <h3>Dresses</h3>
</div>
```

#### `avatar-placeholder.svg`
- **Size**: 200x200px
- **Usage**: Default user profile picture/avatar
- **Where Used**: `user-dashboard.html`, `profile.html`, navbar user menu
- **HTML Example**:
```html
<img src="/assets/images/avatar-placeholder.svg" class="user-avatar" alt="User Avatar">
```

### Icons

#### `check-circle.svg`
- **Size**: 100x100px
- **Usage**: Success checkmark, order confirmation, completed items
- **Where Used**: `order-confirmation.html`, status indicators
- **HTML Example**:
```html
<img src="/assets/icons/check-circle.svg" class="status-icon" alt="Confirmed">
```

#### `star.svg`
- **Size**: 100x100px
- **Usage**: Product ratings, favorite indicators
- **Where Used**: Product cards, product detail, review sections
- **HTML Example**:
```html
<img src="/assets/icons/star.svg" class="rating-star" alt="Rating">
```

#### `error-circle.svg`
- **Size**: 100x100px
- **Usage**: Error states, alerts, warning messages
- **Where Used**: Error modals, validation messages
- **HTML Example**:
```html
<img src="/assets/icons/error-circle.svg" class="error-icon" alt="Error">
```

#### `empty-cart.svg`
- **Size**: 400x400px
- **Usage**: Empty state illustration for cart/wishlist/rentals
- **Where Used**: `cart.html`, `wishlist.html`, empty listings
- **HTML Example**:
```html
<img src="/assets/icons/empty-cart.svg" class="empty-state-icon" alt="Empty">
```

## Adding New Assets

### For Product Images
1. Place product images in `/assets/images/`
2. Name format: `product-{id}.jpg` or `product-{name}.jpg`
3. Recommended size: 400x500px (aspect ratio 4:5)
4. Format: JPG for photos, PNG for transparency

### For Category Images
1. Place in `/assets/images/`
2. Name format: `category-{name}.svg` or `.jpg`
3. Size: 300x300px square format
4. Should match color scheme

### For Icons
1. Place in `/assets/icons/`
2. Name format: `icon-{name}.svg`
3. Size: 100x100px (will scale with CSS)
4. SVG preferred for vector graphics
5. PNG/JPG acceptable for raster

### For User Avatars
1. Place in `/assets/images/avatars/`
2. Name format: `user-{userId}.jpg` or `avatar-{id}.jpg`
3. Size: 200x200px minimum
4. Square aspect ratio (1:1)

## Using SVG Assets

### Inline SVG
```html
<img src="/assets/icons/star.svg" alt="Star" class="icon">
```

### SVG as Background
```css
background-image: url('/assets/images/hero-banner.svg');
background-size: cover;
background-position: center;
```

### SVG with Color Override (if setup correctly)
```css
/* In CSS */
.icon-purple {
  filter: invert(1) sepia(1) hue-rotate(250deg);
}
```

### Responsive Images
```html
<picture>
  <source media="(min-width: 768px)" srcset="/assets/images/hero-banner.svg">
  <source media="(max-width: 480px)" srcset="/assets/images/hero-banner-mobile.svg">
  <img src="/assets/images/hero-banner.svg" alt="Hero">
</picture>
```

## Image Optimization Tips

1. **SVGs**: Use for logos, icons, simple illustrations (always vector)
2. **JPG**: Use for product photos and complex images (smaller file size)
3. **PNG**: Use when transparency needed (icons, logos with background)
4. **WebP**: Use for modern browsers (better compression)

### Lazy Loading
```html
<img src="/assets/images/placeholder-product.svg" 
     data-src="/assets/images/actual-product.jpg" 
     class="lazy" 
     alt="Product">
```

## File Size Guide

- Product images: 50-200KB each
- Category images: 20-50KB
- Icons: 5-20KB
- Hero images: 100-300KB
- Avatars: 30-80KB

## Copyright & License

- Placeholder assets: Clorele proprietary (included in project)
- Product images: To be added by Clorele team
- User avatars: User-uploaded content
- All assets must comply with copyright regulations

## CDN & Hosting

**Note**: Font Awesome icons are served via CDN, not locally stored:
```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
```

Used for:
- Navigation icons (hamburger menu, search, cart, heart)
- UI icons (arrows, chevrons, close buttons)
- All FontAwesome icons in the design

## Common Image Paths in Code

### Product images
```javascript
const imageUrl = `/assets/images/products/${productId}.jpg`;
```

### User avatars
```javascript
const avatarUrl = `/assets/images/avatars/${userId}.jpg`;
const fallbackAvatar = `/assets/images/avatar-placeholder.svg`;
```

### Category images
```javascript
const categoryImage = `/assets/images/category-${categoryName}.svg`;
```

### Error/Empty states
```html
<img src="/assets/icons/empty-cart.svg" alt="Empty">
<img src="/assets/icons/error-circle.svg" alt="Error">
```

## Responsive Image Example

```html
<picture>
  <source media="(min-width: 1024px)" srcset="/assets/images/product-large.jpg">
  <source media="(min-width: 768px)" srcset="/assets/images/product-medium.jpg">
  <img src="/assets/images/placeholder-product.svg" alt="Product" class="product-image">
</picture>
```

## Accessibility

All images must have:
1. **alt text**: Descriptive alternative text
2. **title**: Hover tooltip (optional)
3. **role**: Specified role if needed (e.g., `role="img"`)

### Good Example
```html
<img src="/assets/images/product.jpg" 
     alt="Summer dress in blue floral pattern"
     title="Premium summer wear"
     class="product-image">
```

## Troubleshooting

### Images not loading?
- Check file path is correct
- Verify file exists in assets folder
- Check for typos in filename
- Verify file permissions
- Check browser console for 404 errors

### SVG not displaying colors correctly?
- Check for inline styles that override color
- Verify CSS selectors are correct
- Use CSS filters for color adjustments
- Consider converting to PNG if SVG is problematic

### Performance issues?
- Compress images before adding
- Use appropriate file format
- Consider using WebP for modern browsers
- Enable lazy loading for off-screen images
- Use CDN for image delivery in production

## Future Enhancements

Planned asset additions:
- [ ] Product photography (actual items)
- [ ] High-resolution mobile variants
- [ ] Dark mode asset variants
- [ ] Seasonal promotional banners
- [ ] Social media sharing images
- [ ] Email template graphics
- [ ] PDF invoice logos

## Contact & Support

For asset-related issues or questions about adding new images, refer to the main README.md or contact the development team.
