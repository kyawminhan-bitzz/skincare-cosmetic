import { useEffect, useState, useRef } from 'react';  // ✅ ADD useRef
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../app/slice/productSlice';
import { addItem } from '../app/slice/cartSlice';
import { openCartSidebar, openLoginModal } from '../app/slice/uiSlice';
import { fetchProductReviews, fetchReviewStats, createReview, checkUserReviewed, clearReviewSubmitted } from '../app/slice/reviewSlice';

function ProductDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { items: products, loading, productsFetched } = useSelector(state => state.products);
    const { isAuthenticated, user } = useSelector(state => state.auth);
    const { reviews: reviewsState, stats: statsState, loading: reviewsLoading, reviewSubmitted } = useSelector(state => state.reviews);
    
    const hasFetchedProducts = useRef(false); 

    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');

    const [productReviews, setProductReviews] = useState([]);
    const [reviewStats, setReviewStats] = useState({ averageRating: 0, reviewCount: 0, ratingDistribution: {} });
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [newRating, setNewRating] = useState(0);
    const [newComment, setNewComment] = useState('');
    const [hoverRating, setHoverRating] = useState(0);
    const [userHasReviewed, setUserHasReviewed] = useState(false);

    //  Only fetch products once
    useEffect(() => {
        if (products.length === 0 && !productsFetched && !hasFetchedProducts.current) {
            hasFetchedProducts.current = true;
            dispatch(fetchProducts());
        }
    }, [dispatch, products.length, productsFetched]);

    useEffect(() => {
        if (products.length > 0 && id) {
            const found = products.find(p => p.id === parseInt(id));
            setProduct(found);
            setQuantity(1);
        }
    }, [products, id]);

    useEffect(() => {
        if (product?.id) {
            dispatch(fetchProductReviews(product.id));
            dispatch(fetchReviewStats(product.id));
            if (isAuthenticated) {
                dispatch(checkUserReviewed(product.id)).then((res) => {
                    setUserHasReviewed(res.payload);
                });
            }
        }
    }, [dispatch, product?.id, isAuthenticated]);

    useEffect(() => {
        if (reviewsState[product?.id]) {
            setProductReviews(reviewsState[product?.id]);
        }
        if (statsState[product?.id]) {
            setReviewStats(statsState[product?.id]);
        }
    }, [reviewsState, statsState, product?.id]);

    useEffect(() => {
        if (reviewSubmitted) {
            setShowReviewForm(false);
            setNewRating(0);
            setNewComment('');
            dispatch(clearReviewSubmitted());
            dispatch(fetchProductReviews(product?.id));
            dispatch(fetchReviewStats(product?.id));
            if (isAuthenticated) {
                dispatch(checkUserReviewed(product?.id)).then((res) => {
                    setUserHasReviewed(res.payload);
                });
            }
        }
    }, [reviewSubmitted, dispatch, product?.id, isAuthenticated]);

    // Rest of the component remains the same...
    const handleQuantityChange = (type) => {
        if (!product) return;
        if (type === 'increase' && quantity < product.stock) {
            setQuantity(prev => prev + 1);
        } else if (type === 'decrease' && quantity > 1) {
            setQuantity(prev => prev - 1);
        }
    };

    const handleAddToCart = () => {
        if (product && product.stock > 0) {
            dispatch(addItem({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.imageUrl ? `http://localhost:8080${product.imageUrl}` : null,
                quantity: quantity,
                stock: product.stock
            }));
            dispatch(openCartSidebar());
        }
    };

    const handleBuyNow = () => {
        if (product && product.stock > 0) {
            dispatch(addItem({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.imageUrl ? `http://localhost:8080${product.imageUrl}` : null,
                quantity: quantity,
                stock: product.stock
            }));
            navigate('/checkout');
        }
    };

    const handleSubmitReview = async () => {
        if (!isAuthenticated) {
            dispatch(openLoginModal());
            return;
        }
        if (newRating === 0) {
            alert('Please select a rating');
            return;
        }
        await dispatch(createReview({
            productId: product.id,
            rating: newRating,
            comment: newComment
        }));
    };

    const formatPrice = (price) => {
        return price?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "0";
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const renderStars = (rating, size = '1rem') => {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - Math.ceil(rating);
        return (
            <span style={{ color: '#f39c12', fontSize: size }}>
                {'★'.repeat(fullStars)}
                {halfStar && '½'}
                {'☆'.repeat(emptyStars)}
            </span>
        );
    };

    const renderRatingInput = () => {
        return (
            <div className="rating-input">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span
                        key={star}
                        className={`star ${star <= (hoverRating || newRating) ? 'active' : ''}`}
                        onClick={() => setNewRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        style={{ cursor: 'pointer', fontSize: '1.5rem', marginRight: '5px', color: star <= (hoverRating || newRating) ? '#f39c12' : '#ddd' }}
                    >
                        ★
                    </span>
                ))}
            </div>
        );
    };

    if (loading && !product) {
        return (
            <div className="container text-center py-5" style={{ paddingTop: '100px' }}>
                <div className="spinner-border text-gold" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container text-center py-5" style={{ paddingTop: '100px' }}>
                <h3>Product not found</h3>
                <button className="btn-glow mt-3" onClick={() => navigate('/shop')}>
                    Back to Shop
                </button>
            </div>
        );
    }

    const isOutOfStock = product.stock <= 0;

    return (
        <div style={{ paddingTop: '100px', minHeight: '100vh' }}>
            <div className="container">
                <div className="row">
                    <div className="col-md-5 text-center">
                        <img
                            src={product.imageUrl ? `http://localhost:8080${product.imageUrl}` : 'https://via.placeholder.com/400'}
                            alt={product.name}
                            style={{ width: '100%', maxWidth: '350px', borderRadius: '20px' }}
                        />
                    </div>

                    <div className="col-md-7">
                        <div style={{ color: '#D4A574', letterSpacing: '2px', fontSize: '0.75rem', marginBottom: '10px' }}>
                            {product.brand?.name || 'LUMIÈRE'}
                        </div>
                        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '2rem', marginBottom: '15px' }}>
                            {product.name}
                        </h1>

                        <div style={{ marginBottom: '15px' }}>
                            {renderStars(reviewStats.averageRating || 0)}
                            <span className="ms-2 text-muted" style={{ fontSize: '0.8rem' }}>
                                ({reviewStats.reviewCount || 0} reviews)
                            </span>
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <span style={{ fontSize: '1.5rem', fontWeight: '600', color: '#D4A574' }}>
                                {formatPrice(product.price)} Ks
                            </span>
                        </div>

                        <p style={{ color: '#666', lineHeight: '1.6', marginBottom: '20px' }}>
                            {product.description}
                        </p>

                        {isOutOfStock ? (
                            <div style={{ marginBottom: '20px' }}>
                                <span style={{ color: '#e74c3c', fontSize: '1rem' }}>
                                    ✗ Out of Stock
                                </span>
                            </div>
                        ) : (
                            <>
                                <div style={{ marginBottom: '20px' }}>
                                    {product.stock < 10 ? (
                                        <span style={{ color: '#f39c12' }}>
                                            ⚠️ Only {product.stock} left in stock! Order soon.
                                        </span>
                                    ) : (
                                        <span style={{ color: '#27ae60' }}>
                                            ✓ In Stock ({product.stock} items)
                                        </span>
                                    )}
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
                                    <span style={{ fontWeight: '500' }}>Quantity:</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <button
                                            onClick={() => handleQuantityChange('decrease')}
                                            disabled={quantity <= 1}
                                            style={{ 
                                                width: '35px', 
                                                height: '35px', 
                                                borderRadius: '50%', 
                                                border: '1px solid #D4A574', 
                                                background: 'white', 
                                                cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                                                opacity: quantity <= 1 ? 0.5 : 1
                                            }}
                                        >-</button>
                                        <span style={{ minWidth: '40px', textAlign: 'center', fontSize: '1.1rem' }}>{quantity}</span>
                                        <button
                                            onClick={() => handleQuantityChange('increase')}
                                            disabled={quantity >= product.stock}
                                            style={{ 
                                                width: '35px', 
                                                height: '35px', 
                                                borderRadius: '50%', 
                                                border: '1px solid #D4A574', 
                                                background: 'white', 
                                                cursor: quantity >= product.stock ? 'not-allowed' : 'pointer',
                                                opacity: quantity >= product.stock ? 0.5 : 1
                                            }}
                                        >+</button>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                                    <button
                                        className="btn-glow"
                                        onClick={handleAddToCart}
                                        style={{ padding: '12px 35px' }}
                                    >
                                        <i className="fas fa-shopping-cart me-2"></i>
                                        Add to Cart
                                    </button>
                                    <button
                                        className="btn-outline-glow"
                                        onClick={handleBuyNow}
                                        style={{ padding: '12px 35px' }}
                                    >
                                        Buy Now
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Tabs - keep same as before */}
                <div className="row mt-5">
                    <div className="col-12">
                        <hr style={{ borderColor: 'rgba(212,165,116,0.2)' }} />
                        <div style={{ display: 'flex', gap: '30px', marginBottom: '20px' }}>
                            <button
                                onClick={() => setActiveTab('description')}
                                style={{ background: 'none', border: 'none', padding: '10px 0', fontSize: '1rem', cursor: 'pointer', color: activeTab === 'description' ? '#D4A574' : '#A89F94', borderBottom: activeTab === 'description' ? '2px solid #D4A574' : 'none' }}
                            >
                                Description
                            </button>
                            <button
                                onClick={() => setActiveTab('reviews')}
                                style={{ background: 'none', border: 'none', padding: '10px 0', fontSize: '1rem', cursor: 'pointer', color: activeTab === 'reviews' ? '#D4A574' : '#A89F94', borderBottom: activeTab === 'reviews' ? '2px solid #D4A574' : 'none' }}
                            >
                                Reviews ({reviewStats.reviewCount || 0})
                            </button>
                        </div>

                        {activeTab === 'description' && (
                            <div style={{ background: '#F9F5F0', padding: '20px', borderRadius: '15px' }}>
                                <p>{product.description || 'No description available.'}</p>
                            </div>
                        )}

                        {activeTab === 'reviews' && (
                            <div className="reviews-section">
                                <div className="reviews-header">
                                    <div className="reviews-summary">
                                        <div className="average-rating">
                                            <span className="rating-value">{reviewStats.averageRating || 0}</span>
                                            <span className="rating-stars">{renderStars(reviewStats.averageRating || 0)}</span>
                                            <span className="rating-count">Based on {reviewStats.reviewCount || 0} reviews</span>
                                        </div>
                                        {isAuthenticated && !userHasReviewed && !isOutOfStock && (
                                            <button className="btn-write-review" onClick={() => setShowReviewForm(!showReviewForm)}>
                                                <i className="fas fa-pen"></i> Write a Review
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {showReviewForm && (
                                    <div className="write-review-form">
                                        <h4>Write Your Review</h4>
                                        <div className="form-group">
                                            <label>Rating *</label>
                                            {renderRatingInput()}
                                        </div>
                                        <div className="form-group">
                                            <label>Your Review *</label>
                                            <textarea
                                                className="form-control"
                                                rows="4"
                                                value={newComment}
                                                onChange={(e) => setNewComment(e.target.value)}
                                                placeholder="Share your experience with this product..."
                                            />
                                        </div>
                                        <div className="form-actions">
                                            <button className="btn-outline-glow" onClick={() => setShowReviewForm(false)}>Cancel</button>
                                            <button className="btn-glow" onClick={handleSubmitReview} disabled={reviewsLoading}>
                                                {reviewsLoading ? 'Submitting...' : 'Submit Review'}
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="reviews-list">
                                    {reviewsLoading ? (
                                        <div className="text-center py-4">Loading reviews...</div>
                                    ) : productReviews.length === 0 ? (
                                        <div className="no-reviews">
                                            <p>No reviews yet. Be the first to review this product!</p>
                                        </div>
                                    ) : (
                                        productReviews.map((review) => (
                                            <div className="review-item" key={review.id}>
                                                <div className="review-header">
                                                    <div className="reviewer-info">
                                                        <strong>{review.userName}</strong>
                                                        <span className="review-date">{formatDate(review.createdAt)}</span>
                                                    </div>
                                                    <div className="review-rating">
                                                        {renderStars(review.rating)}
                                                    </div>
                                                </div>
                                                <div className="review-comment">
                                                    <p>{review.comment}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .reviews-section { margin-top: 20px; }
                .reviews-header { margin-bottom: 25px; }
                .reviews-summary {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 20px;
                }
                .average-rating {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .rating-value {
                    font-size: 1.5rem;
                    font-weight: 600;
                    color: #D4A574;
                }
                .btn-write-review {
                    background: none;
                    border: 1px solid #D4A574;
                    border-radius: 40px;
                    padding: 8px 20px;
                    cursor: pointer;
                    transition: all 0.3s;
                }
                .btn-write-review:hover {
                    background: #D4A574;
                    color: white;
                }
                .write-review-form {
                    background: #F9F5F0;
                    padding: 20px;
                    border-radius: 20px;
                    margin-bottom: 30px;
                }
                .write-review-form h4 { margin-bottom: 15px; }
                .rating-input { margin-bottom: 10px; }
                .form-actions {
                    display: flex;
                    gap: 10px;
                    margin-top: 15px;
                }
                .review-item {
                    padding: 20px 0;
                    border-bottom: 1px solid rgba(212, 165, 116, 0.1);
                }
                .review-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 10px;
                    margin-bottom: 10px;
                }
                .reviewer-info {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }
                .review-date {
                    font-size: 0.75rem;
                    color: #A89F94;
                }
                .review-comment p {
                    color: #666;
                    line-height: 1.6;
                }
                .no-reviews {
                    text-align: center;
                    padding: 40px;
                    color: #A89F94;
                }
            `}</style>
        </div>
    );
}

export default ProductDetailPage;