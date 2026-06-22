// ========== SHOP.JS ==========

let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
const productsPerPage = 9;

// DOM Elements
const productsContainer = document.getElementById('productsContainer');
const productCount = document.getElementById('productCount');
const priceRange = document.getElementById('priceRange');
const minPriceInput = document.getElementById('minPrice');
const maxPriceInput = document.getElementById('maxPrice');

// Mock Products Data
const mockProducts = [
    { id: 1, name: "Vitamin C Serum", price: 48, brand: { id: 1, name: "The Ordinary" }, category: { id: 3, name: "Serums" }, rating: 4.8, image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?w=300", description: "Powerful antioxidant serum that brightens skin.", stock: 50 },
    { id: 2, name: "Hyaluronic Acid", price: 35, brand: { id: 1, name: "The Ordinary" }, category: { id: 3, name: "Serums" }, rating: 4.6, image: "https://images.pexels.com/photos/4041391/pexels-photo-4041391.jpeg?w=300", description: "Deep hydration for plump skin.", stock: 40 },
    { id: 3, name: "Niacinamide 10%", price: 42, brand: { id: 2, name: "Innisfree" }, category: { id: 3, name: "Serums" }, rating: 4.7, image: "https://images.pexels.com/photos/3738340/pexels-photo-3738340.jpeg?w=300", description: "Reduces pores and controls oil.", stock: 35 },
    { id: 4, name: "Moisturizing Cream", price: 28, brand: { id: 2, name: "Innisfree" }, category: { id: 2, name: "Moisturizers" }, rating: 4.5, image: "https://images.pexels.com/photos/4041390/pexels-photo-4041390.jpeg?w=300", description: "24-hour hydration.", stock: 60 },
    { id: 5, name: "Salicylic Cleanser", price: 22, brand: { id: 1, name: "The Ordinary" }, category: { id: 1, name: "Cleansers" }, rating: 4.4, image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?w=300", description: "Gentle exfoliating cleanser.", stock: 45 },
    { id: 6, name: "Retinol 0.5%", price: 52, brand: { id: 1, name: "The Ordinary" }, category: { id: 3, name: "Serums" }, rating: 4.9, image: "https://images.pexels.com/photos/4041391/pexels-photo-4041391.jpeg?w=300", description: "Anti-aging serum.", stock: 30 },
    { id: 7, name: "Green Tea Serum", price: 38, brand: { id: 2, name: "Innisfree" }, category: { id: 3, name: "Serums" }, rating: 4.7, image: "https://images.pexels.com/photos/3738340/pexels-photo-3738340.jpeg?w=300", description: "Antioxidant rich serum.", stock: 55 },
    { id: 8, name: "Cica Cream", price: 32, brand: { id: 2, name: "Innisfree" }, category: { id: 2, name: "Moisturizers" }, rating: 4.6, image: "https://images.pexels.com/photos/4041390/pexels-photo-4041390.jpeg?w=300", description: "Soothing cream for sensitive skin.", stock: 40 },
    { id: 9, name: "Lip Balm", price: 12, brand: { id: 1, name: "The Ordinary" }, category: { id: 5, name: "Lip Care" }, rating: 4.3, image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?w=300", description: "Hydrating lip balm.", stock: 100 }
];

const mockCategories = [
    { id: 1, name: "Cleansers" },
    { id: 2, name: "Moisturizers" },
    { id: 3, name: "Serums" },
    { id: 4, name: "Sunscreen" },
    { id: 5, name: "Lip Care" }
];

const mockBrands = [
    { id: 1, name: "The Ordinary" },
    { id: 2, name: "Innisfree" }
];

const mockSkinTypes = [
    { id: 1, name: "Oily" },
    { id: 2, name: "Dry" },
    { id: 3, name: "Sensitive" },
    { id: 4, name: "Combination" }
];

// Initialize
async function init() {
    await loadProducts();
    loadFilters();
    setupEventListeners();
    renderProducts();
}

async function loadProducts() {
    try {
        // const response = await fetch('http://localhost:8080/products/all');
        // allProducts = await response.json();
        allProducts = mockProducts;
        filteredProducts = [...allProducts];
    } catch (error) {
        console.error('Error loading products:', error);
        allProducts = mockProducts;
        filteredProducts = [...allProducts];
    }
}

function loadFilters() {
    // Categories
    const categoryContainer = document.getElementById('categoryFilters');
    if (categoryContainer) {
        categoryContainer.innerHTML = mockCategories.map(cat => `
            <div class="form-check">
                <input class="form-check-input" type="checkbox" value="${cat.id}" id="cat_${cat.id}" onchange="applyFilters()">
                <label class="form-check-label" for="cat_${cat.id}">${cat.name}</label>
            </div>
        `).join('');
    }
    
    // Brands
    const brandContainer = document.getElementById('brandFilters');
    if (brandContainer) {
        brandContainer.innerHTML = mockBrands.map(brand => `
            <div class="form-check">
                <input class="form-check-input" type="checkbox" value="${brand.id}" id="brand_${brand.id}" onchange="applyFilters()">
                <label class="form-check-label" for="brand_${brand.id}">${brand.name}</label>
            </div>
        `).join('');
    }
    
    // Skin Types
    const skinContainer = document.getElementById('skinTypeFilters');
    if (skinContainer) {
        skinContainer.innerHTML = mockSkinTypes.map(skin => `
            <div class="form-check">
                <input class="form-check-input" type="checkbox" value="${skin.id}" id="skin_${skin.id}" onchange="applyFilters()">
                <label class="form-check-label" for="skin_${skin.id}">${skin.name}</label>
            </div>
        `).join('');
    }
}

function setupEventListeners() {
    if (priceRange) {
        priceRange.addEventListener('input', function() {
            document.getElementById('maxPrice').innerText = this.value;
            applyFilters();
        });
    }
    
    if (minPriceInput && maxPriceInput) {
        minPriceInput.addEventListener('change', applyFilters);
        maxPriceInput.addEventListener('change', applyFilters);
    }
}

function applyFilters() {
    const selectedCategories = getSelectedValues('categoryFilters');
    const selectedBrands = getSelectedValues('brandFilters');
    const selectedSkinTypes = getSelectedValues('skinTypeFilters');
    const maxPrice = priceRange ? parseInt(priceRange.value) : 200;
    const minPrice = minPriceInput ? parseInt(minPriceInput.value) : 0;
    
    filteredProducts = allProducts.filter(product => {
        if (selectedCategories.length > 0 && !selectedCategories.includes(product.category.id)) return false;
        if (selectedBrands.length > 0 && !selectedBrands.includes(product.brand.id)) return false;
        if (product.price < minPrice || product.price > maxPrice) return false;
        return true;
    });
    
    currentPage = 1;
    updateProductCount();
    renderProducts();
}

function getSelectedValues(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return [];
    const checkboxes = container.querySelectorAll('input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(cb => parseInt(cb.value));
}

function resetFilters() {
    document.querySelectorAll('#categoryFilters input:checked, #brandFilters input:checked, #skinTypeFilters input:checked').forEach(cb => cb.checked = false);
    if (priceRange) {
        priceRange.value = 200;
        document.getElementById('maxPrice').innerText = 200;
    }
    if (minPriceInput) minPriceInput.value = 0;
    if (maxPriceInput) maxPriceInput.value = 200;
    filteredProducts = [...allProducts];
    currentPage = 1;
    updateProductCount();
    renderProducts();
}

function sortProducts() {
    const sortBy = document.getElementById('sortSelect').value;
    
    switch(sortBy) {
        case 'price_asc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price_desc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name_asc':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'rating':
            filteredProducts.sort((a, b) => b.rating - a.rating);
            break;
        default:
            filteredProducts = [...allProducts];
            applyFilters();
            return;
    }
    renderProducts();
}

function updateProductCount() {
    const countElement = document.getElementById('productCount');
    if (countElement) {
        const start = (currentPage - 1) * productsPerPage + 1;
        const end = Math.min(currentPage * productsPerPage, filteredProducts.length);
        countElement.innerText = `Showing ${start}-${end} of ${filteredProducts.length} products`;
    }
}

function renderProducts() {
    if (!productsContainer) return;
    
    const start = (currentPage - 1) * productsPerPage;
    const end = start + productsPerPage;
    const paginatedProducts = filteredProducts.slice(start, end);
    
    if (paginatedProducts.length === 0) {
        productsContainer.innerHTML = `
            <div class="col-12 no-results">
                <i class="fas fa-search"></i>
                <h4>No products found</h4>
                <p class="text-muted">Try adjusting your filters</p>
                <button class="btn-primary-custom mt-3" onclick="resetFilters()">Reset Filters</button>
            </div>
        `;
        renderPagination();
        return;
    }
    
    productsContainer.innerHTML = paginatedProducts.map(product => `
        <div class="col-md-4 col-6">
            <div class="product-card" onclick="location.href='product-detail.html?id=${product.id}'">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
                    ${product.discount ? '<div class="product-badge">-' + product.discount + '%</div>' : ''}
                </div>
                <div class="product-info">
                    <div class="product-brand">${product.brand?.name || 'LUMIÈRE'}</div>
                    <div class="product-title">${product.name}</div>
                    <div class="product-price">$${product.price}</div>
                    <div class="product-rating">${getRatingStars(product.rating)}</div>
                    <button class="btn-add-cart mt-2" onclick="event.stopPropagation(); addToCart(${product.id}, '${product.name}', ${product.price})">
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    renderPagination();
}

// ========== FILTER TOGGLE FUNCTION ==========
function toggleFilter(groupId) {
    const options = document.getElementById(groupId);
    const arrow = document.getElementById(groupId.replace('Group', 'Arrow'));
    
    if (options.classList.contains('open')) {
        options.classList.remove('open');
        arrow.classList.remove('rotated');
    } else {
        options.classList.add('open');
        arrow.classList.add('rotated');
    }
}

// Initialize all filter groups to be OPEN by default
document.addEventListener('DOMContentLoaded', function() {
    const groups = ['categoryGroup', 'brandGroup', 'skinGroup', 'priceGroup'];
    groups.forEach(group => {
        const options = document.getElementById(group);
        const arrow = document.getElementById(group.replace('Group', 'Arrow'));
        if (options && arrow) {
            options.classList.add('open');
            arrow.classList.add('rotated');
        }
    });
});

function getRatingStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '<i class="fas fa-star"></i>';
    if (hasHalfStar) stars += '<i class="fas fa-star-half-alt"></i>';
    for (let i = stars.length / 2; i < 5; i++) stars += '<i class="far fa-star"></i>';
    return stars;
}

function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer) return;
    
    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }
    
    let paginationHtml = '<nav><ul class="pagination">';
    
    // Previous button
    paginationHtml += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;">&laquo;</a>
        </li>
    `;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            paginationHtml += `
                <li class="page-item ${currentPage === i ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>
                </li>
            `;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            paginationHtml += '<li class="page-item disabled"><span class="page-link">...</span></li>';
        }
    }
    
    // Next button
    paginationHtml += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;">&raquo;</a>
        </li>
    `;
    
    paginationHtml += '</ul></nav>';
    paginationContainer.innerHTML = paginationHtml;
}

function changePage(page) {
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    updateProductCount();
    renderProducts();
    window.scrollTo({ top: 400, behavior: 'smooth' });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);