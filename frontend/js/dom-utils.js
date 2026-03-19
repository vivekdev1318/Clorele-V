// dom-utils.js - DOM manipulation and common utility functions

// DOM Query helpers
const DOM = {
    // Get elements
    get: (selector) => document.querySelector(selector),
    getAll: (selector) => document.querySelectorAll(selector),
    getById: (id) => document.getElementById(id),
    getByClass: (className) => document.querySelector(`.${className}`),
    
    // Create elements
    create: (tag, className = '', innerHTML = '') => {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (innerHTML) el.innerHTML = innerHTML;
        return el;
    },

    // Add/Remove/Toggle classes
    addClass: (el, className) => {
        if (el) el.classList.add(className);
    },
    removeClass: (el, className) => {
        if (el) el.classList.remove(className);
    },
    toggleClass: (el, className) => {
        if (el) el.classList.toggle(className);
    },
    hasClass: (el, className) => {
        return el ? el.classList.contains(className) : false;
    },

    // Set attributes
    attr: (el, attr, value = null) => {
        if (value === null) return el?.getAttribute(attr);
        el?.setAttribute(attr, value);
    },

    // Set content
    html: (el, content = null) => {
        if (content === null) return el?.innerHTML;
        if (el) el.innerHTML = content;
    },
    text: (el, content = null) => {
        if (content === null) return el?.textContent;
        if (el) el.textContent = content;
    },

    // Set styles
    style: (el, styles) => {
        if (el) {
            Object.assign(el.style, styles);
        }
    },

    // Show/Hide elements
    show: (el) => {
        if (el) el.style.display = '';
    },
    hide: (el) => {
        if (el) el.style.display = 'none';
    },
    toggle: (el) => {
        if (el) {
            el.style.display = el.style.display === 'none' ? '' : 'none';
        }
    },

    // Event handling
    on: (el, event, handler) => {
        el?.addEventListener(event, handler);
    },
    off: (el, event, handler) => {
        el?.removeEventListener(event, handler);
    },
    once: (el, event, handler) => {
        el?.addEventListener(event, handler, { once: true });
    },

    // Append/Remove
    append: (parent, child) => {
        if (parent && child) parent.appendChild(child);
    },
    remove: (el) => {
        el?.remove();
    },
    empty: (el) => {
        if (el) el.innerHTML = '';
    }
};

// String utilities
const StringUtils = {
    // Capitalize first letter
    capitalize: (str) => {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    // Slug format (lowercase, hyphens)
    slug: (str) => {
        return str.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-');
    },

    // Truncate string
    truncate: (str, length, suffix = '...') => {
        return str.length > length ? str.substring(0, length - suffix.length) + suffix : str;
    },

    // Remove HTML tags
    stripHTML: (str) => {
        const tmp = document.createElement('DIV');
        tmp.innerHTML = str;
        return tmp.textContent || tmp.innerText || '';
    },

    // Escape HTML
    escapeHTML: (str) => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },

    // Format price as currency
    formatPrice: (price, currency = '₹') => {
        return currency + parseFloat(price).toLocaleString('en-IN', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });
    },

    // Format number with commas
    formatNumber: (num) => {
        return num.toLocaleString('en-IN');
    }
};

// Array utilities
const ArrayUtils = {
    // Unique values
    unique: (arr) => [...new Set(arr)],

    // Flatten nested array
    flatten: (arr) => arr.reduce((flat, item) => {
        return flat.concat(Array.isArray(item) ? arguments.callee(item) : item);
    }, []),

    // Group by property
    groupBy: (arr, key) => {
        return arr.reduce((result, item) => {
            const group = item[key];
            if (!result[group]) result[group] = [];
            result[group].push(item);
            return result;
        }, {});
    },

    // Sort by property
    sortBy: (arr, key, order = 'asc') => {
        return arr.sort((a, b) => {
            if (a[key] < b[key]) return order === 'asc' ? -1 : 1;
            if (a[key] > b[key]) return order === 'asc' ? 1 : -1;
            return 0;
        });
    },

    // Chunk array
    chunk: (arr, size) => {
        const chunks = [];
        for (let i = 0; i < arr.length; i += size) {
            chunks.push(arr.slice(i, i + size));
        }
        return chunks;
    },

    // Find index
    findIndex: (arr, predicate) => {
        for (let i = 0; i < arr.length; i++) {
            if (predicate(arr[i], i, arr)) return i;
        }
        return -1;
    }
};

// Object utilities
const ObjectUtils = {
    // Merge objects (shallow)
    merge: (target, source) => {
        return Object.assign({}, target, source);
    },

    // Deep merge
    deepMerge: (target, source) => {
        for (let key in source) {
            if (source[key] instanceof Object && key in target) {
                target[key] = ObjectUtils.deepMerge(target[key], source[key]);
            } else {
                target[key] = source[key];
            }
        }
        return target;
    },

    // Get nested value
    getNestedValue: (obj, path) => {
        return path.split('.').reduce((current, prop) => current?.[prop], obj);
    },

    // Set nested value
    setNestedValue: (obj, path, value) => {
        const keys = path.split('.');
        let current = obj;
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) current[keys[i]] = {};
            current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
    },

    // Clone object
    clone: (obj) => JSON.parse(JSON.stringify(obj))
};

// Storage utilities
const StorageUtils = {
    // LocalStorage with JSON support
    setLocal: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error('LocalStorage error:', e);
        }
    },

    getLocal: (key) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('LocalStorage error:', e);
            return null;
        }
    },

    removeLocal: (key) => {
        localStorage.removeItem(key);
    },

    clearLocal: () => {
        localStorage.clear();
    },

    // SessionStorage
    setSession: (key, value) => {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error('SessionStorage error:', e);
        }
    },

    getSession: (key) => {
        try {
            const item = sessionStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('SessionStorage error:', e);
            return null;
        }
    },

    removeSession: (key) => {
        sessionStorage.removeItem(key);
    }
};

// Date utilities
const DateUtils = {
    // Format date
    format: (date, format = 'DD/MM/YYYY') => {
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();

        return format
            .replace('DD', day)
            .replace('MM', month)
            .replace('YYYY', year);
    },

    // Add days to date
    addDays: (date, days) => {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    },

    // Get days between dates
    daysBetween: (date1, date2) => {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffTime = Math.abs(d2 - d1);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    // Check if date is today
    isToday: (date) => {
        const today = new Date();
        const d = new Date(date);
        return d.getDate() === today.getDate() &&
               d.getMonth() === today.getMonth() &&
               d.getFullYear() === today.getFullYear();
    },

    // Check if date is in past
    isPast: (date) => {
        return new Date(date) < new Date();
    },

    // Check if date is in future
    isFuture: (date) => {
        return new Date(date) > new Date();
    }
};

// HTTP utilities
const HTTPUtils = {
    // Query string builder
    buildQuery: (params) => {
        return Object.keys(params)
            .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
            .join('&');
    },

    // Parse query string
    parseQuery: (str) => {
        const params = new URLSearchParams(str);
        const result = {};
        params.forEach((value, key) => {
            result[key] = value;
        });
        return result;
    },

    // Get URL parameter
    getParam: (name) => {
        const params = new URLSearchParams(window.location.search);
        return params.get(name);
    },

    // Redirect
    redirect: (url) => {
        window.location.href = url;
    },

    // Replace URL state
    pushState: (url) => {
        window.history.pushState({}, '', url);
    }
};

// Sleep/Delay utility
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Debounce function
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

// Throttle function
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Request animation frame debounce
function rAFDebounce(func) {
    let raf = null;
    return function(...args) {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
            func.apply(this, args);
        });
    };
}

// Check if element is in viewport
function isInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Scroll to element smoothly
function scrollToElement(el, offset = 0) {
    const top = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({
        top: top,
        behavior: 'smooth'
    });
}

// Get scroll position
function getScrollPosition() {
    return {
        x: window.pageXOffset || document.documentElement.scrollLeft,
        y: window.pageYOffset || document.documentElement.scrollTop
    };
}

// Track scroll position
function onScroll(callback, debounceTime = 100) {
    window.addEventListener('scroll', debounce(callback, debounceTime));
}

// Detect scroll direction
let lastScrollTop = 0;
function onScrollDirection(callback) {
    window.addEventListener('scroll', () => {
        const st = window.pageYOffset || document.documentElement.scrollTop;
        callback(st > lastScrollTop ? 'down' : 'up');
        lastScrollTop = st <= 0 ? 0 : st;
    }, false);
}

// Generate UUID
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Generate random ID
function generateRandomId(length = 8) {
    return Math.random().toString(36).substring(2, length + 2);
}

// Parse JSON safely
function parseJSON(str, defaultValue = null) {
    try {
        return JSON.parse(str);
    } catch (e) {
        console.error('JSON parse error:', e);
        return defaultValue;
    }
}

// Copy to clipboard
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!', 'success');
        return true;
    } catch (err) {
        console.error('Failed to copy:', err);
        return false;
    }
}

// Detect browser
function detectBrowser() {
    const ua = navigator.userAgent;
    if (ua.includes('Chrome')) return 'Chrome';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Safari')) return 'Safari';
    if (ua.includes('Edge')) return 'Edge';
    return 'Unknown';
}

// Check internet connection
function isOnline() {
    return navigator.onLine;
}

// Listen for connection changes
function onConnectionChange(callback) {
    window.addEventListener('online', () => callback(true));
    window.addEventListener('offline', () => callback(false));
}

// Performance monitoring
const PerformanceUtils = {
    // Mark performance
    mark: (name) => {
        performance.mark(name);
    },

    // Measure performance
    measure: (name, startMark, endMark) => {
        performance.measure(name, startMark, endMark);
        const measure = performance.getEntriesByName(name)[0];
        return measure.duration;
    },

    // Get page load time
    getPageLoadTime: () => {
        const perfData = window.performance.timing;
        return perfData.loadEventEnd - perfData.navigationStart;
    },

    // Get resource timing
    getResourceTiming: (resourceName) => {
        const resources = performance.getEntriesByType('resource');
        return resources.filter(r => r.name.includes(resourceName));
    }
};

// Accessibility utilities
const A11y = {
    // Set focus
    setFocus: (el) => {
        el?.focus();
    },

    // Announce to screen readers
    announce: (message, priority = 'polite') => {
        const div = DOM.create('div');
        div.setAttribute('role', 'status');
        div.setAttribute('aria-live', priority);
        div.setAttribute('aria-atomic', 'true');
        DOM.text(div, message);
        document.body.appendChild(div);
        setTimeout(() => DOM.remove(div), 1000);
    },

    // Check keyboard trap
    isKeyboardTrap: (el) => {
        const focusableElements = el.querySelectorAll('[tabindex], a, button, input, select, textarea');
        return focusableElements.length === 0;
    }
};
