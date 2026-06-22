import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchProducts } from '../../app/slice/productSlice';
import { addItem } from '../../app/slice/cartSlice';
import { openCartSidebar } from '../../app/slice/uiSlice';
// ❌ REMOVED: fetchOrders import - don't fetch admin orders on public page

// Get backend URL dynamically
const getBackendUrl = () => {
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return 'http://localhost:8080';
        }
        return `http://${hostname}:8080`;
    }
    return 'http://localhost:8080';
};

const BACKEND_URL = getBackendUrl();

const getImageUrl = (imagePath) => {
    if (!imagePath) {
        return getPlaceholderImage();
    }
    if (imagePath.startsWith('http')) {
        return imagePath;
    }
    if (imagePath.startsWith('/')) {
        return `${BACKEND_URL}${imagePath}`;
    }
    return `${BACKEND_URL}/${imagePath}`;
};

const getPlaceholderImage = () => {
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 24 24" fill="%23F5F0E8"%3E%3Crect width="300" height="300" fill="%23F5F0E8"%3E%3C/rect%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23D4A574"%3ENo Image%3C/text%3E%3C/svg%3E';
};

function BestSellerSection() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items: products, loading, productsFetched } = useSelector(state => state.products);
    // ❌ REMOVED: orders from Redux - we won't use it
    const [bestsellers, setBestsellers] = useState([]);

    // Only fetch products, NOT admin orders
    useEffect(() => {
        if (products.length === 0 && !productsFetched) {
            dispatch(fetchProducts());
        }
        // REMOVED: fetchOrders() - DON'T call admin endpoint on public page
    }, [dispatch, products.length, productsFetched]);

    // Generate bestsellers based on product ratings only (not order data)
    useEffect(() => {
        if (products.length > 0) {
            const bestsellersList = getBestsellersFromRatings(products);
            setBestsellers(bestsellersList);
        }
    }, [products]);

    // Get bestsellers based on ratings instead of order data
    const getBestsellersFromRatings = (productList) => {
        // Sort by rating and review count
        const scoredProducts = productList.map(product => {
            let score = 0;
            const rating = product.averageRating || product.rating || 0;
            score += rating * 20;
            const reviewCount = product.reviewCount || 0;
            score += Math.min(reviewCount, 50);
            if (product.stock > 0) {
                score += 10;
            }
            return { product, score };
        });
        
        scoredProducts.sort((a, b) => b.score - a.score);
        const topProducts = scoredProducts.slice(0, 4).map(item => item.product);
        return topProducts;
    };

    const getRatingStars = (rating) => {
        const numRating = rating || 0;
        const fullStars = Math.floor(numRating);
        const hasHalfStar = numRating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        let stars = '';
        for (let i = 0; i < fullStars; i++) stars += '★';
        if (hasHalfStar) stars += '½';
        for (let i = 0; i < emptyStars; i++) stars += '☆';
        return stars;
    };

    const handleAddToCart = (e, product) => {
        e.stopPropagation();
        dispatch(addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            image: getImageUrl(product.imageUrl),
            quantity: 1,
        }));
        dispatch(openCartSidebar());
    };

    const handleProductClick = (productId) => {
        navigate(`/product/${productId}`);
    };

    const formatPrice = (price) => {
        if (!price) return '0';
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    };

    if (loading && products.length === 0) {
        return (
            <section className="py-5 bg-light">
                <div className="container text-center">
                    <div className="spinner-border text-gold" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </section>
        );
    }

    if (bestsellers.length === 0) {
        return null;
    }

    return (
        <section id="shop" className="py-5 bg-light">
            <div className="container">
                <div className="text-center mb-5" data-aos="fade-up">
                    <span style={{ color: '#D4A574', letterSpacing: '3px', fontSize: '0.8rem' }}>
                        Our Best
                    </span>
                    <h2 className="display-5" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                        Bestsellers
                    </h2>
                    <div className="divider mx-auto" style={{ width: '60px', height: '2px', background: '#D4A574', marginTop: '10px' }}></div>
                    <p className="text-muted mt-2" style={{ fontSize: '0.8rem' }}>Most loved by our customers</p>
                </div>
                
                <div className="row g-4">
                    {bestsellers.map((product) => {
                        const imageUrl = getImageUrl(product.imageUrl);
                        const rating = product.averageRating || product.rating || 0;
                        const reviewCount = product.reviewCount || 0;
                        return (
                            <div className="col-md-3 col-6" key={product.id}>
                                <div className="product-card" onClick={() => handleProductClick(product.id)} style={{ cursor: 'pointer', height: '100%' }}>
                                    <div className="product-image">
                                        <img src={imageUrl} alt={product.name} onError={(e) => { e.target.src = getPlaceholderImage(); }} />
                                        {rating >= 4.5 && <div className="product-badge hot-badge">🔥 Best</div>}
                                        {product.stock <= 0 && <div className="product-badge sold-out">Sold Out</div>}
                                    </div>
                                    <div className="product-info">
                                        <div className="product-brand">{product.brand?.name || 'LUMIÈRE'}</div>
                                        <div className="product-title">{product.name}</div>
                                        <div className="product-price">{formatPrice(product.price)} Ks</div>
                                        <div className="product-rating">
                                            <span className="stars">{getRatingStars(rating)}</span>
                                            <span className="review-count">({reviewCount})</span>
                                        </div>
                                        <button className="add-to-cart-btn" onClick={(e) => handleAddToCart(e, product)} disabled={product.stock <= 0}>
                                            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                
                <div className="text-center mt-5">
                    <Link className="view-all-btn" to="/shop">View All Products →</Link>
                </div>
            </div>

            <style>{`
                .product-card { background: white; border-radius: 20px; overflow: hidden; transition: all 0.3s ease; box-shadow: 0 5px 20px rgba(0,0,0,0.03); border: 1px solid rgba(212,165,116,0.1); }
                .product-card:hover { transform: translateY(-5px); box-shadow: 0 15px 35px rgba(212,165,116,0.12); border-color: rgba(212,165,116,0.3); }
                .product-image { position: relative; padding-top: 100%; overflow: hidden; background: #F9F5F0; }
                .product-image img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; }
                .product-card:hover .product-image img { transform: scale(1.05); }
                .product-badge { position: absolute; top: 12px; left: 12px; background: #D4A574; color: white; padding: 4px 10px; border-radius: 30px; font-size: 0.65rem; font-weight: 500; z-index: 2; }
                .hot-badge { left: auto; right: 12px; background: #e74c3c; }
                .sold-out { background: #A89F94; left: 12px; right: auto; }
                .product-info { padding: 15px; }
                .product-brand { font-size: 0.65rem; color: #D4A574; letter-spacing: 1px; margin-bottom: 6px; text-transform: uppercase; }
                .product-title { font-size: 0.8rem; font-weight: 500; color: #2D2A24; margin-bottom: 8px; line-height: 1.35; height: 2.15rem; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
                .product-price { font-size: 0.9rem; font-weight: 600; color: #D4A574; margin-bottom: 8px; }
                .product-rating { display: flex; align-items: center; gap: 6px; margin-bottom: 12px; }
                .stars { color: #f39c12; font-size: 0.7rem; letter-spacing: 1px; }
                .review-count { font-size: 0.6rem; color: #A89F94; }
                .add-to-cart-btn { width: 100%; background: #D4A574; border: none; padding: 8px; border-radius: 40px; color: white; font-size: 0.7rem; font-weight: 500; cursor: pointer; transition: all 0.3s ease; }
                .add-to-cart-btn:hover:not(:disabled) { background: #B8915E; }
                .add-to-cart-btn:disabled { background: #A89F94; cursor: not-allowed; opacity: 0.6; }
                .view-all-btn { display: inline-block; background: transparent; border: 1px solid #D4A574; padding: 10px 30px; color: #D4A574; border-radius: 40px; text-decoration: none; font-size: 0.8rem; transition: all 0.3s ease; }
                .view-all-btn:hover { background: #D4A574; color: white; }
                @media (max-width: 768px) { .product-title { font-size: 0.7rem; height: 1.8rem; } .product-price { font-size: 0.75rem; } .product-info { padding: 10px; } }
            `}</style>
        </section>
    );
}

export default BestSellerSection;