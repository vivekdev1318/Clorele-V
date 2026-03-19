// pagination-utils.js - Shared pagination utilities for products and admin pages

class Paginator {
    constructor(containerId, itemsPerPage = 12) {
        this.container = document.getElementById(containerId);
        this.itemsPerPage = itemsPerPage;
        this.currentPage = 1;
        this.totalItems = 0;
        this.items = [];
        this.renderFunction = null;
    }

    setItems(items) {
        this.items = items;
        this.totalItems = items.length;
        this.currentPage = 1;
        this.render();
    }

    setRenderFunction(func) {
        this.renderFunction = func;
    }

    getTotalPages() {
        return Math.ceil(this.totalItems / this.itemsPerPage);
    }

    getCurrentItems() {
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        return this.items.slice(start, end);
    }

    goToPage(page) {
        const totalPages = this.getTotalPages();
        if (page < 1 || page > totalPages) return;
        
        this.currentPage = page;
        this.render();
    }

    nextPage() {
        if (this.currentPage < this.getTotalPages()) {
            this.currentPage++;
            this.render();
        }
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.render();
        }
    }

    render() {
        if (!this.container) return;

        const items = this.getCurrentItems();
        const totalPages = this.getTotalPages();

        let html = '';

        // Render items
        if (items.length > 0) {
            if (this.renderFunction) {
                html += items.map(item => this.renderFunction(item)).join('');
            }
        } else {
            html += '<p style="text-align: center; padding: 40px; color: #999;">No items found</p>';
        }

        // Render pagination controls
        if (totalPages > 1) {
            html += this.renderPaginationControls(totalPages);
        }

        this.container.innerHTML = html;
        this.attachEventListeners();
    }

    renderPaginationControls(totalPages) {
        let html = '<div style="display: flex; justify-content: center; gap: 8px; margin-top: 40px; flex-wrap: wrap;">';

        // Previous button
        html += `
            <button 
                class="btn btn-outline pagination-btn" 
                onclick="paginator.previousPage()" 
                ${this.currentPage === 1 ? 'disabled' : ''}
                style="width: auto; padding: 8px 12px;"
            >
                ← Previous
            </button>
        `;

        // Page numbers
        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);

        if (startPage > 1) {
            html += `<button class="btn btn-outline pagination-btn" onclick="paginator.goToPage(1)" style="width: auto; padding: 8px 12px;">1</button>`;
            if (startPage > 2) {
                html += '<span style="padding: 8px 4px;">...</span>';
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `
                <button 
                    class="btn ${i === this.currentPage ? 'btn-primary' : 'btn-outline'} pagination-btn" 
                    onclick="paginator.goToPage(${i})"
                    style="width: auto; padding: 8px 12px;"
                >
                    ${i}
                </button>
            `;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                html += '<span style="padding: 8px 4px;">...</span>';
            }
            html += `<button class="btn btn-outline pagination-btn" onclick="paginator.goToPage(${totalPages})" style="width: auto; padding: 8px 12px;">${totalPages}</button>`;
        }

        // Next button
        html += `
            <button 
                class="btn btn-outline pagination-btn" 
                onclick="paginator.nextPage()" 
                ${this.currentPage === totalPages ? 'disabled' : ''}
                style="width: auto; padding: 8px 12px;"
            >
                Next →
            </button>
        `;

        html += '</div>';

        // Info text
        const totalDisplayed = Math.min(this.itemsPerPage * this.currentPage, this.totalItems);
        const startNum = (this.currentPage - 1) * this.itemsPerPage + 1;
        html += `
            <div style="text-align: center; color: #999; font-size: 13px; margin-top: 15px;">
                Showing ${startNum} - ${totalDisplayed} of ${this.totalItems} items
            </div>
        `;

        return html;
    }

    attachEventListeners() {
        const buttons = this.container.querySelectorAll('.pagination-btn');
        buttons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
            });
        });
    }
}

// Product grid render function
function renderProductCard(product) {
    return `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.images?.[0] || '/assets/images/placeholder.jpg'}" alt="${product.name}">
                <div class="product-actions">
                    <button class="btn btn-sm btn-primary" onclick="addToCart('${product.id}')">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="addToWishlist('${product.id}')">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="designer">${product.designer}</p>
                <div class="product-rating">
                    <div style="color: #f59e0b;">
                        ${'★'.repeat(Math.floor(product.rating || 0))}${'☆'.repeat(5 - Math.floor(product.rating || 0))}
                    </div>
                    <span>${product.rating || 0}/5 (${product.reviews || 0})</span>
                </div>
                <div class="product-price">
                    <span style="font-weight: bold; font-size: 16px;">₹${formatCurrency(product.pricePerDay)}</span>
                    <span style="font-size: 12px; color: #999;"> /day</span>
                    <br>
                    <span style="text-decoration: line-through; color: #999; font-size: 12px;">₹${formatCurrency(product.originalPrice)}</span>
                </div>
            </div>
        </div>
    `;
}

// Admin rentals table render function
function renderAdminRentalRow(rental) {
    return `
        <tr>
            <td>#${rental.id?.substring(0, 8).toUpperCase()}</td>
            <td>${rental.userName || 'User'}</td>
            <td>${rental.itemName || 'Item'}</td>
            <td>₹${formatCurrency(rental.amount)}</td>
            <td><span class="status-badge status-${rental.status?.toLowerCase()}">${rental.status}</span></td>
            <td style="white-space: nowrap;">
                <button class="btn btn-sm btn-outline" onclick="viewRentalDetails('${rental.id}')">View</button>
                <button class="btn btn-sm btn-primary" onclick="manageRental('${rental.id}')">Manage</button>
            </td>
        </tr>
    `;
}

// Table sorter utility
class TableSorter {
    constructor(tableSelector) {
        this.table = document.querySelector(tableSelector);
        this.rows = [];
        this.currentSort = { column: null, direction: 'asc' };
        this.init();
    }

    init() {
        if (!this.table) return;

        const headers = this.table.querySelectorAll('th');
        headers.forEach((header, index) => {
            if (!header.textContent.includes('Action')) {
                header.style.cursor = 'pointer';
                header.addEventListener('click', () => this.sort(index, header.textContent));
            }
        });
    }

    sort(columnIndex, columnName) {
        const tbody = this.table.querySelector('tbody');
        this.rows = Array.from(tbody.querySelectorAll('tr'));

        if (this.currentSort.column === columnIndex) {
            this.currentSort.direction = this.currentSort.direction === 'asc' ? 'desc' : 'asc';
        } else {
            this.currentSort.column = columnIndex;
            this.currentSort.direction = 'asc';
        }

        this.rows.sort((a, b) => {
            let aValue = a.cells[columnIndex].textContent.trim();
            let bValue = b.cells[columnIndex].textContent.trim();

            // Try to parse as number
            const aNum = parseFloat(aValue.replace(/[^0-9.-]/g, ''));
            const bNum = parseFloat(bValue.replace(/[^0-9.-]/g, ''));

            if (!isNaN(aNum) && !isNaN(bNum)) {
                return this.currentSort.direction === 'asc' ? aNum - bNum : bNum - aNum;
            }

            // String comparison
            aValue = aValue.toLowerCase();
            bValue = bValue.toLowerCase();

            if (this.currentSort.direction === 'asc') {
                return aValue.localeCompare(bValue);
            } else {
                return bValue.localeCompare(aValue);
            }
        });

        this.rows.forEach(row => tbody.appendChild(row));

        // Update header indicators
        const headers = this.table.querySelectorAll('th');
        headers.forEach(header => header.textContent = header.textContent.replace(/\s*[↑↓]/g, ''));

        if (columnIndex < headers.length) {
            const direction = this.currentSort.direction === 'asc' ? '↑' : '↓';
            headers[columnIndex].textContent += ' ' + direction;
        }
    }
}

// Search and filter utilities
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

function filterTableRows(searchInput, tableSelector, columnIndices = null) {
    const table = document.querySelector(tableSelector);
    const rows = table.querySelectorAll('tbody tr');
    const searchTerm = searchInput.toLowerCase();

    rows.forEach(row => {
        let match = false;

        if (!columnIndices) {
            // Search all columns
            match = row.textContent.toLowerCase().includes(searchTerm);
        } else {
            // Search specific columns
            columnIndices.forEach(index => {
                if (row.cells[index]?.textContent.toLowerCase().includes(searchTerm)) {
                    match = true;
                }
            });
        }

        row.style.display = match ? '' : 'none';
    });
}

// Export data utilities
function exportTableToCSV(tableSelector, filename) {
    const table = document.querySelector(tableSelector);
    let csv = [];

    // Get headers
    const headers = Array.from(table.querySelectorAll('th')).map(th => th.textContent.trim());
    csv.push(headers.join(','));

    // Get rows
    const rows = table.querySelectorAll('tbody tr');
    rows.forEach(row => {
        const cells = Array.from(row.querySelectorAll('td')).map((td, index) => {
            // Skip action buttons
            if (index === row.cells.length - 1) return '';
            return `"${td.textContent.trim()}"`;
        });
        csv.push(cells.join(','));
    });

    // Create and download file
    const csvContent = csv.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    link.click();
}

// Lazy loading images
const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.classList.remove('lazy');
            observer.unobserve(img);
        }
    });
});

function setupLazyLoading() {
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}
