import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleCartSidebar, openLoginModal, openProfileModal } from '../app/slice/uiSlice';
import { logout } from '../app/slice/authSlice';
import logo from '../assets/images/lumiere-logo.png';
import { fetchWishlistCount } from '../app/slice/wishlistSlice';
import { useEffect } from 'react';
import toast from 'react-hot-toast';

function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { totalQuantity } = useSelector(state => state.cart);
    const { isAuthenticated, user } = useSelector(state => state.auth);
    const { wishlistCount } = useSelector(state => state.wishlist);

    const handleUserClick = () => {
        if (isAuthenticated) {
            dispatch(openProfileModal());
        } else {
            dispatch(openLoginModal());
        }
    };

    // Handle wishlist click - check authentication
    const handleWishlistClick = () => {
        if (!isAuthenticated) {
            dispatch(openLoginModal());
            toast.error('Please login to view your wishlist', {
                icon: '🔒',
                duration: 2000,
            });
            return;
        }
        navigate('/wishlist');
    };

    useEffect(() => {
        if (isAuthenticated) {
            dispatch(fetchWishlistCount());
        }
    }, [dispatch, isAuthenticated]);

    return (
        <nav className="navbar navbar-expand-lg fixed-top" id="navbar">
            <div className="container">
                <Link className="navbar-brand" to="/">
                    <div className="brand-wrapper">
                        {/* Logo Image */}
                        <div className="brand-logo-container">
                            <img
                                src={logo}
                                alt="LUMIÈRE"
                                className="brand-logo-img"
                            />
                            <div className="brand-logo-glow"></div>
                        </div>
                        
                        {/* Brand Text */}
                        <div className="brand-text-wrapper">
                            <div className="brand-name">
                                <span className="brand-star">✦</span>
                                LUMIÈRE
                                <span className="brand-star">✦</span>
                            </div>
                            <div className="brand-subtitle">
                                Skincare & Cosmetic
                            </div>
                            <div className="brand-divider">
                                <span></span>
                                <i className="fas fa-leaf"></i>
                                <span></span>
                            </div>
                        </div>
                    </div>
                </Link>

                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav mx-auto">
                        <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>
                        <li className="nav-item"><Link className="nav-link" to="/shop">Shop</Link></li>
                        <li className="nav-item"><Link className="nav-link" to="/categories">Categories</Link></li>
                        <li className="nav-item"><Link className="nav-link" to="/reviews">Reviews</Link></li>
                        <li className="nav-item"><Link className="nav-link" to="/contact">Contact</Link></li>
                    </ul>

                    <div className="d-flex gap-3 align-items-center">
                        <button className="nav-icon mx-2" onClick={handleUserClick}>
                            <i className="fas fa-user"></i>
                        </button>
                        <button className="nav-icon position-relative mx-2" onClick={() => dispatch(toggleCartSidebar())}>
                            <i className="fas fa-shopping-bag"></i>
                            {totalQuantity > 0 && <span className="cart-badge">{totalQuantity}</span>}
                        </button>
                        <button 
                            className="nav-icon position-relative mx-2" 
                            onClick={handleWishlistClick}
                        >
                            <i className="fas fa-heart"></i>
                            {isAuthenticated && wishlistCount > 0 && (
                                <span className="cart-badge">{wishlistCount}</span>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* CSS Styles for Classic Logo */}
            <style>{`
                .navbar-brand {
                    padding: 0;
                    margin: 0;
                }

                .brand-wrapper {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }

                /* Logo Image Container */
                .brand-logo-container {
                    position: relative;
                }

                .brand-logo-img {
                    height: 50px;
                    width: 50px;
                    border-radius: 50%;
                    object-fit: cover;
                    border: 2px solid #D4A574;
                    box-shadow: 0 2px 10px rgba(212, 165, 116, 0.3);
                    transition: all 0.3s ease;
                }

                .brand-logo-img:hover {
                    transform: scale(1.05);
                    box-shadow: 0 4px 20px rgba(212, 165, 116, 0.5);
                }

                .brand-logo-glow {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 55px;
                    height: 55px;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(212, 165, 116, 0.2) 0%, transparent 70%);
                    opacity: 0;
                    transition: opacity 0.3s ease;
                    pointer-events: none;
                }

                .brand-logo-container:hover .brand-logo-glow {
                    opacity: 1;
                }

                /* Brand Text Wrapper */
                .brand-text-wrapper {
                    text-align: center;
                }

                .brand-name {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 1.6rem;
                    font-weight: 600;
                    letter-spacing: 3px;
                    color: #2D2A24;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    line-height: 1;
                }

                .brand-star {
                    font-size: 1rem;
                    color: #D4A574;
                    opacity: 0.8;
                }

                .brand-subtitle {
                    font-family: 'Inter', sans-serif;
                    font-size: 0.55rem;
                    letter-spacing: 3px;
                    text-transform: uppercase;
                    color: #A89F94;
                    margin-top: 4px;
                }

                .brand-divider {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    margin-top: 5px;
                }

                .brand-divider span {
                    width: 25px;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, #D4A574, transparent);
                }

                .brand-divider i {
                    font-size: 0.6rem;
                    color: #D4A574;
                    opacity: 0.6;
                }

                /* Mobile Responsive */
                @media (max-width: 768px) {
                    .brand-logo-img {
                        height: 40px;
                        width: 40px;
                    }

                    .brand-name {
                        font-size: 1.2rem;
                        letter-spacing: 2px;
                        gap: 5px;
                    }

                    .brand-star {
                        font-size: 0.8rem;
                    }

                    .brand-subtitle {
                        font-size: 0.45rem;
                        letter-spacing: 2px;
                    }

                    .brand-divider span {
                        width: 15px;
                    }

                    .brand-wrapper {
                        gap: 8px;
                    }
                }

                @media (max-width: 576px) {
                    .brand-logo-img {
                        height: 35px;
                        width: 35px;
                    }

                    .brand-name {
                        font-size: 1rem;
                        letter-spacing: 1.5px;
                    }

                    .brand-star {
                        font-size: 0.7rem;
                    }

                    .brand-subtitle {
                        font-size: 0.4rem;
                        letter-spacing: 1.5px;
                    }

                    .brand-wrapper {
                        gap: 6px;
                    }
                }
            `}</style>
        </nav>
    );
}

export default Navbar;