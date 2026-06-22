import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchWishlist, removeFromWishlist } from '../app/slice/wishlistSlice';
import { addItem } from '../app/slice/cartSlice';
import { openCartSidebar, openLoginModal } from '../app/slice/uiSlice';
import toast from 'react-hot-toast';

function WishlistPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items, loading } = useSelector(state => state.wishlist);
    const { isAuthenticated } = useSelector(state => state.auth);
    const [removingId, setRemovingId] = useState(null);

    useEffect(() => {
        // If not authenticated, redirect to home or show login modal
        if (!isAuthenticated) {
            dispatch(openLoginModal());
            toast.error('Please login to view your wishlist', {
                icon: '🔒',
                duration: 2000,
            });
            navigate('/');
            return;
        }
        dispatch(fetchWishlist());
    }, [dispatch, isAuthenticated, navigate]);

    const handleRemove = async (productId, productName) => {
        setRemovingId(productId);
        try {
            const result = await dispatch(removeFromWishlist(productId)).unwrap();
            console.log('Remove result:', result);
            toast.success(`${productName} removed from wishlist`);
            dispatch(fetchWishlist());
        } catch (error) {
            console.error('Remove error:', error);
            toast.error(error?.message || 'Failed to remove item');
        } finally {
            setRemovingId(null);
        }
    };

    const handleAddToCart = (product) => {
        dispatch(addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.imageUrl ? `http://localhost:8080${product.imageUrl}` : null,
            quantity: 1,
        }));
        dispatch(openCartSidebar());
        toast.success(`Added ${product.name} to cart!`);
    };

    const formatPrice = (price) => {
        return price?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "0";
    };

    const getImageUrl = (imageUrl) => {
        if (!imageUrl) return 'https://via.placeholder.com/300x300?text=No+Image';
        if (imageUrl.startsWith('http')) return imageUrl;
        return `http://localhost:8080${imageUrl}`;
    };

    if (loading) {
        return (
            <div className="container text-center py-5" style={{ paddingTop: '100px' }}>
                <div className="spinner-border text-gold" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div style={{ paddingTop: '100px', minHeight: '100vh' }}>
            <div className="container">
                <div className="row">
                    <div className="col-12">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h2>My Wishlist</h2>
                            <span className="text-muted">{items.length} items</span>
                        </div>

                        {items.length === 0 ? (
                            <div className="text-center py-5">
                                <i className="fas fa-heart fa-4x mb-3" style={{ color: '#A89F94' }}></i>
                                <h4>Your wishlist is empty</h4>
                                <p className="text-muted">Save your favorite items here</p>
                                <button className="btn-glow mt-3" onClick={() => navigate('/shop')}>
                                    Continue Shopping
                                </button>
                            </div>
                        ) : (
                            <div className="row g-4">
                                {items.map((item) => (
                                    <div className="col-md-3 col-6" key={item.id}>
                                        <div className="product-card position-relative">
                                            <div className="product-image" onClick={() => navigate(`/product/${item.product.id}`)}>
                                                <img 
                                                    src={getImageUrl(item.product.imageUrl)} 
                                                    alt={item.product.name}
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
                                                    }}
                                                />
                                            </div>
                                            
                                            <button 
                                                className="wishlist-remove-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleRemove(item.product.id, item.product.name);
                                                }}
                                                disabled={removingId === item.product.id}
                                                style={{
                                                    position: 'absolute',
                                                    top: '10px',
                                                    right: '10px',
                                                    width: '32px',
                                                    height: '32px',
                                                    background: 'white',
                                                    border: '1px solid #ddd',
                                                    borderRadius: '50%',
                                                    cursor: 'pointer',
                                                    zIndex: 10,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    transition: 'all 0.3s',
                                                    color: removingId === item.product.id ? '#D4A574' : '#e74c3c'
                                                }}
                                            >
                                                {removingId === item.product.id ? (
                                                    <i className="fas fa-spinner fa-spin"></i>
                                                ) : (
                                                    <i className="fas fa-trash-alt"></i>
                                                )}
                                            </button>
                                            
                                            <div className="product-info">
                                                <div className="product-brand">{item.product.brand?.name || 'LUMIÈRE'}</div>
                                                <div className="product-title">{item.product.name}</div>
                                                <div className="product-price">{formatPrice(item.product.price)} Ks</div>
                                                <button 
                                                    className="btn-add-cart w-100 mt-2"
                                                    onClick={() => handleAddToCart(item.product)}
                                                >
                                                    Add to Cart
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .wishlist-remove-btn:hover {
                    background: #e74c3c !important;
                    color: white !important;
                    transform: scale(1.05);
                }
                
                .wishlist-remove-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                
                .product-card {
                    position: relative;
                    transition: all 0.3s ease;
                    background: white;
                    border-radius: 20px;
                    overflow: hidden;
                    border: 1px solid rgba(212, 165, 116, 0.1);
                }
                
                .product-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 15px 35px rgba(212, 165, 116, 0.15);
                }
                
                .product-image {
                    cursor: pointer;
                    height: 240px;
                    overflow: hidden;
                }
                
                .product-image img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.4s;
                }
                
                .product-card:hover .product-image img {
                    transform: scale(1.05);
                }
                
                .product-info {
                    padding: 15px;
                }
                
                .product-brand {
                    font-size: 0.7rem;
                    color: #D4A574;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }
                
                .product-title {
                    font-size: 0.9rem;
                    font-weight: 600;
                    margin: 8px 0;
                    color: #2D2A24;
                }
                
                .product-price {
                    font-weight: 600;
                    color: #D4A574;
                    font-size: 1rem;
                }
                
                .btn-add-cart {
                    background: #2D2A24;
                    color: white;
                    border: none;
                    padding: 8px 12px;
                    border-radius: 30px;
                    font-size: 0.75rem;
                    cursor: pointer;
                    transition: all 0.3s;
                }
                
                .btn-add-cart:hover {
                    background: #D4A574;
                    transform: translateY(-2px);
                }
            `}</style>
        </div>
    );
}

export default WishlistPage;