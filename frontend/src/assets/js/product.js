// ========== PRODUCT.JS ==========

let currentProduct = null;
let quantity = 1;

// Get product ID from URL
function getProductIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

// Mock Product Data
const mockProducts = {
    1: { id: 1, name: "Vitamin C Serum", price: 48, brand: { id: 1, name: "The Ordinary" }, category: { id: 3, name: "Serums" }, rating: 4.8, image: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?w=500", images: ["https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?w=500", "https://images.pexels.com/photos/4041391/pexels-photo-4041391.jpeg?w=500", "https://images.pexels.com/photos/3738340/pexels-photo-3738340.jpeg?w=500"], description: "A powerful antioxidant serum that brightens skin, reduces dark spots, and boosts collagen production. Formulated with 15% Vitamin C, Hyaluronic Acid, and Vitamin E for maximum radiance.", ingredients: ["15% Vitamin C", "Hyaluronic Acid", "Vitamin E", "Ferulic Acid", "Aloe Vera"], howToUse: "Apply 2-3 drops to clean skin morning and night. Follow with moisturizer and sunscreen.", stock: 50 },
    2: { id: 2, name: "Hyaluronic Acid", price: 35, brand: { id: 1, name: "The Ordinary" }, category: { id: 3, name: "Serums" }, rating: 4.6, image: "https://images.pexels.com/photos/4041391/pexels-photo-4041391.jpeg?w=500", images: ["https://images.pexels.com/photos/4041391/pexels-photo-4041391.jpeg?w=500"], description: "Deep hydration for plump, youthful skin.", ingredients: ["Hyaluronic Acid", "Sodium Hyaluronate"], howToUse: "Apply to damp skin before moisturizer.", stock: 40 }
};

// Mock Reviews
let mockReviews = [
    { id: 1, productId: 1, userName: "Sarah M.", rating: 5, comment: "This serum completely transformed my skin! So glowy and smooth. Love it!", date: "2024-01-15" },
    { id: 2, productId: 1, userName: "Jessica L.", rating: 4, comment: "Great product, saw results in 2 weeks.", date: "2024-01-20" },
    { id: 3, productId: 1, userName: "Emily K.", rating: 5, comment: "Best serum I've ever used!", date: "2024-02-01" }
];

// Load Product Detail
async function loadProductDetail() {
    const productId = getProductIdFromURL();
    if (!productId) {
        window.location.href = 'shop.html';
        return;
    }
    
    try {
        // const response = await fetch(`http://localhost:8080/products/${productId}`);
        // currentProduct = await response.json();
        currentProduct = mockProducts[productId];
        if (!currentProduct) {
            window.location.href = 'shop.html';
            return;
        }
        renderProductDetail();
        loadReviews();
    } catch (error) {
        console.error('Error loading product:', error);
        currentProduct = mockProducts[productId];
        if (currentProduct) {
            renderProductDetail();
            loadReviews();
        }
    }
}

function renderProductDetail() {
    const container = document.getElementById('productDetailContent');
    if (!container) return;
    
    const ratingStars = getRatingStars(currentProduct.rating);
    
    container.innerHTML = `
        <div class="row">
            <!-- Product Images -->
            <div class="col-lg-6 mb-4">
                <div class="product-gallery">
                    <img src="${currentProduct.image}" alt="${currentProduct.name}" class="main-image" id="mainImage">
                    <div class="thumbnail-list" id="thumbnailList">
                        ${currentProduct.images.map(img => `<img src="${img}" class="thumbnail" onclick="changeImage('${img}')">`).join('')}
                    </div>
                </div>
            </div>
            
            <!-- Product Info -->
            <div class="col-lg-6">
                <div class="product-badge">BESTSELLER</div>
                <h1 class="product-title">${currentProduct.name}</h1>
                <div class="product-brand">${currentProduct.brand.name}</div>
                <div class="product-rating">
                    <div class="stars">${ratingStars}</div>
                    <span class="review-count ms-2" id="reviewCount">0 reviews</span>
                </div>
                <div class="product-price">$${currentProduct.price}</div>
                <p class="product-description">${currentProduct.description}</p>
                
                <div class="stock-info ${currentProduct.stock > 0 ? 'in-stock' : 'out-stock'}">
                    ${currentProduct.stock > 0 ? `<i class="fas fa-check-circle"></i> In Stock (${currentProduct.stock} items)` : '<i class="fas fa-times-circle"></i> Out of Stock'}
                </div>
                
                <!-- Quantity Selector -->
                <div class="quantity-selector">
                    <button class="quantity-btn" onclick="decrementQuantity()">-</button>
                    <input type="text" class="quantity-input" id="quantity" value="1" readonly>
                    <button class="quantity-btn" onclick="incrementQuantity()">+</button>
                </div>
                
                <!-- Action Buttons -->
                <div class="row g-3 mb-4">
                    <div class="col-8">
                        <button class="btn-add-cart w-100 py-2 " onclick="addToCartFromDetail()">
                            <i class="fas fa-shopping-bag me-2"></i> Add to Cart
                        </button>
                    </div>
                    <div class="col-4">
                        <button class="btn-wishlist w-100" onclick="toggleWishlist()">
                            <i class="far fa-heart"></i>
                        </button>
                    </div>
                </div>
                
                <!-- Benefits -->
                <div class="benefits">
                    <div><i class="fas fa-flask"></i> Dermatologist Tested</div>
                    <div><i class="fas fa-heart"></i> Cruelty Free</div>
                    <div><i class="fas fa-leaf"></i> Vegan Formula</div>
                </div>
            </div>
        </div>
        
        <!-- Tabs Section -->
        <div class="info-tabs mt-5">
            <ul class="nav nav-tabs" id="productTab" role="tablist">
                <li class="nav-item">
                    <button class="nav-link active" data-bs-toggle="tab" data-bs-target="#description">Description</button>
                </li>
                <li class="nav-item">
                    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#ingredients">Ingredients</button>
                </li>
                <li class="nav-item">
                    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#howto">How to Use</button>
                </li>
                <li class="nav-item">
                    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#reviews">Reviews (<span id="reviewTabCount">0</span>)</button>
                </li>
            </ul>
            <div class="tab-content">
                <div class="tab-pane fade show active" id="description">
                    <h4>Product Description</h4>
                    <p>${currentProduct.description}</p>
                    <h5 class="mt-4">Benefits</h5>
                    <ul>
                        <li>Brightens dull skin</li>
                        <li>Reduces hyperpigmentation</li>
                        <li>Protects against environmental damage</li>
                        <li>Boosts collagen production</li>
                    </ul>
                </div>
                <div class="tab-pane fade" id="ingredients">
                    <h4>Key Ingredients</h4>
                    <div class="ingredient-list">
                        ${currentProduct.ingredients.map(ing => `<span class="ingredient-item">${ing}</span>`).join('')}
                    </div>
                    <p class="mt-3">Full Ingredient List: Water (Aqua), ${currentProduct.ingredients.join(', ')}, Citric Acid, Sodium Citrate, Phenoxyethanol.</p>
                </div>
                <div class="tab-pane fade" id="howto">
                    <h4>How to Use</h4>
                    <ol>
                        <li><strong>Cleanse</strong> your face with a gentle cleanser.</li>
                        <li>Apply a few drops of the serum to your <strong>fingertips</strong>.</li>
                        <li>Gently <strong>pat</strong> onto your face and neck.</li>
                        <li>Follow with <strong>moisturizer</strong> and <strong>sunscreen</strong> (morning).</li>
                    </ol>
                    <p class="mt-3"><strong>Tip:</strong> Use daily in the morning for best results.</p>
                </div>
                <div class="tab-pane fade" id="reviews">
                    <div id="reviewsList"></div>
                    <button class="btn-glow mt-3" onclick="openReviewModal()">Write a Review</button>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('reviewCount').innerText = `${mockReviews.filter(r => r.productId === currentProduct.id).length} reviews`;
    document.getElementById('reviewTabCount').innerText = mockReviews.filter(r => r.productId === currentProduct.id).length;
}

function loadReviews() {
    const productReviews = mockReviews.filter(r => r.productId === currentProduct.id);
    const container = document.getElementById('reviewsList');
    
    if (productReviews.length === 0) {
        container.innerHTML = '<p class="text-muted">No reviews yet. Be the first to review!</p>';
        return;
    }
    
    container.innerHTML = productReviews.map(review => `
        <div class="review-item">
            <div class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
            <div class="review-text">"${review.comment}"</div>
            <div class="review-name">- ${review.userName}</div>
            <div class="review-date">${new Date(review.date).toLocaleDateString()}</div>
        </div>
    `).join('');
}

function getRatingStars(rating) {
    const fullStars = Math.floor(rating);
    let stars = '';
    for (let i = 0; i < fullStars; i++) stars += '<i class="fas fa-star"></i>';
    for (let i = fullStars; i < 5; i++) stars += '<i class="far fa-star"></i>';
    return stars;
}

function changeImage(src) {
    document.getElementById('mainImage').src = src;
    document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}

function incrementQuantity() {
    if (currentProduct && quantity < currentProduct.stock) {
        quantity++;
        document.getElementById('quantity').value = quantity;
    }
}

function decrementQuantity() {
    if (quantity > 1) {
        quantity--;
        document.getElementById('quantity').value = quantity;
    }
}

function addToCartFromDetail() {
    addToCart(currentProduct.id, currentProduct.name, currentProduct.price, quantity, currentProduct.image);
    showNotification(`${quantity} × ${currentProduct.name} added to cart!`);
}

// Review Modal Functions
let selectedRating = 0;

function openReviewModal() {
    selectedRating = 0;
    document.getElementById('reviewRating').value = 0;
    document.getElementById('reviewComment').value = '';
    document.querySelectorAll('.rating-stars i').forEach(s => s.className = 'far fa-star');
    new bootstrap.Modal(document.getElementById('reviewModal')).show();
}

document.querySelectorAll('.rating-stars i').forEach(star => {
    star.addEventListener('click', function() {
        selectedRating = parseInt(this.getAttribute('data-rating'));
        document.getElementById('reviewRating').value = selectedRating;
        document.querySelectorAll('.rating-stars i').forEach(s => {
            s.className = parseInt(s.getAttribute('data-rating')) <= selectedRating ? 'fas fa-star' : 'far fa-star';
        });
    });
});

document.getElementById('reviewForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const rating = parseInt(document.getElementById('reviewRating').value);
    const comment = document.getElementById('reviewComment').value;
    
    if (rating === 0) {
        alert('Please select a rating!');
        return;
    }
    
    const newReview = {
        id: Date.now(),
        productId: currentProduct.id,
        userName: localStorage.getItem('userName') || 'Anonymous',
        rating: rating,
        comment: comment,
        date: new Date().toISOString()
    };
    
    mockReviews.push(newReview);
    loadReviews();
    document.getElementById('reviewCount').innerText = `${mockReviews.filter(r => r.productId === currentProduct.id).length} reviews`;
    document.getElementById('reviewTabCount').innerText = mockReviews.filter(r => r.productId === currentProduct.id).length;
    
    alert('Thank you for your review!');
    bootstrap.Modal.getInstance(document.getElementById('reviewModal')).hide();
});

function toggleWishlist() {
    alert('Added to wishlist!');
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProductDetail();
});