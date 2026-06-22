import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addItem } from '../../app/slice/cartSlice';
import { openCartSidebar } from '../../app/slice/uiSlice';
import WishlistButton from './WishlistButton';

const getBackendUrl = () => {
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return 'http://localhost:8080';
        }
        // If we are browsing via an ngrok tunnel, use the relative Vite proxy prefix
        if (hostname.includes('ngrok-free.dev') || hostname.includes('ngrok-free.app')) {
            return '/api';
        }
        return `http://${hostname}:8080`;
    }
    return 'http://localhost:8080';
};

const BACKEND_URL = getBackendUrl();

function ProductCard({ product }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    const isOutOfStock = product.stock <= 0;

    const getImageUrl = () => {
        if (!product.imageUrl) {
            return 'https://via.placeholder.com/300x300?text=No+Image';
        }
        
        // If the URL in the database is already an absolute HTTP link, clean it up for ngrok
        if (product.imageUrl.startsWith('http://localhost:8080')) {
            return product.imageUrl.replace('http://localhost:8080', BACKEND_URL);
        }
        if (product.imageUrl.startsWith('http')) {
            return product.imageUrl;
        }
        
        let imagePath = product.imageUrl;
        
        // When BACKEND_URL is '/api', we want to make sure it joins cleanly as '/api/uploads/...'
        if (BACKEND_URL === '/api') {
            if (imagePath.startsWith('/')) {
                return `/api${imagePath}`;
            }
            return `/api/${imagePath}`;
        }

        if (imagePath.startsWith('/')) {
            return `${BACKEND_URL}${imagePath}`;
        }
        return `${BACKEND_URL}/${imagePath}`;
    };

    const handleAddToCart = (e) => {
        e.stopPropagation();
        if (isOutOfStock) return; // ✅ Prevent adding if out of stock
        dispatch(addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            image: getImageUrl(),
            quantity: 1,
        }));
        dispatch(openCartSidebar());
    };

    const handleClick = () => {
        navigate(`/product/${product.id}`);
    };

    const formatPrice = (price) => {
        return price?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "0";
    };

    const averageRating = product.averageRating || product.rating || 0;
    const reviewCount = product.reviewCount || 0;

    const renderStars = (rating) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        return (
            <>
                {'★'.repeat(fullStars)}
                {hasHalfStar && '½'}
                {'☆'.repeat(emptyStars)}
            </>
        );
    };

    return (
        <div className="product-card" onClick={handleClick}>
            <div className="product-image">
                <img
                    src={getImageUrl()}
                    alt={product.name}
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
                    }}
                />
                {/* Out of Stock Badge */}
                {isOutOfStock && (
                    <div className="out-of-stock-badge">
                        Out of Stock
                    </div>
                )}
                <div className="wishlist-overlay">
                    <WishlistButton productId={product.id} />
                </div>
            </div>
            <div className="product-info">
                <div className="product-brand">{product.brand?.name || 'LUMIÈRE'}</div>
                <div className="product-title">{product.name}</div>
                <div className="product-price">{formatPrice(product.price)} Ks</div>

                {product.stock > 0 && product.stock < 10 && (
                    <div className="stock-warning">Only {product.stock} left!</div>
                )}

                {reviewCount > 0 ? (
                    <div className="product-rating">
                        <span style={{ color: '#f39c12' }}>{renderStars(averageRating)}</span>
                        <span className="ms-1 text-muted" style={{ fontSize: '0.7rem' }}>({reviewCount})</span>
                    </div>
                ) : (
                    <div className="product-rating" style={{ opacity: 0.5 }}>
                        <span style={{ color: '#ccc' }}>☆☆☆☆☆</span>
                        <span className="ms-1 text-muted" style={{ fontSize: '0.7rem' }}>(0)</span>
                    </div>
                )}

                <button 
                    className={`btn-add-cart ${isOutOfStock ? 'disabled' : ''}`}
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    style={{
                        background: isOutOfStock ? '#A89F94' : '#D4A574',
                        cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                        opacity: isOutOfStock ? 0.6 : 1
                    }}
                >
                    {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>

            <style>{`
                .out-of-stock-badge {
                    position: absolute;
                    top: 10px;
                    left: 10px;
                    background: #e74c3c;
                    color: white;
                    padding: 4px 12px;
                    border-radius: 20px;
                    font-size: 0.7rem;
                    font-weight: 500;
                    z-index: 2;
                }
                .stock-warning {
                    color: #f39c12;
                    font-size: 0.7rem;
                    margin: 5px 0;
                }
                .btn-add-cart.disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
            `}</style>
        </div>
    );
}

export default ProductCard;