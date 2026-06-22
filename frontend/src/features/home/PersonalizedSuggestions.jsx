import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { suggestionsApi } from '../../api/suggestions';

function PersonalizedSuggestions() {
    const { isAuthenticated } = useSelector(state => state.auth);
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        if (isAuthenticated) {
            fetchSuggestions();
        }
    }, [isAuthenticated, refreshKey]);

    const fetchSuggestions = async () => {
        setLoading(true);
        try {
            const response = await suggestionsApi.getSuggestionsForMe();
            setSuggestions(response.data || []);
        } catch (error) {
            console.error('Failed to fetch suggestions:', error);
        } finally {
            setLoading(false);
        }
    };

    const refreshSuggestions = () => {
        setRefreshKey(prev => prev + 1);
    };

    const getLevelColor = (level) => {
        if (level === 3) return '#D4A574';
        if (level === 2) return '#BFA05A';
        return '#A89F94';
    };

    const getLevelText = (level) => {
        if (level === 3) return 'BEST CHOICE';
        if (level === 2) return 'HIGHLY RECOMMENDED';
        return 'RECOMMENDED';
    };

    if (loading) return null;
    if (!suggestions.length) return null;

    return (
        <div className="personalized-suggestions">
            <div className="container">
                {/* Classic Header with Floral Decoration */}
                <div className="section-header">
                    <div className="header-decoration">
                        <span className="decoration-line"></span>
                        <i className="fas fa-spa"></i>
                        <span className="decoration-line"></span>
                    </div>
                    <span className="section-subtitle">Curated For You</span>
                    <h2 className="section-title">Personalized Recommendations</h2>
                    <p className="section-description">Based on your unique skin profile, we've selected these premium products just for you</p>
                </div>

                {/* Products Grid */}
                <div className="suggestions-grid">
                    {suggestions.slice(0, 4).map((item, index) => (
                        <div 
                            key={item.product.id}
                            className="suggestion-card"
                            onClick={() => navigate(`/product/${item.product.id}`)}
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="card-badge" style={{ background: getLevelColor(item.recommendationLevel) }}>
                                {getLevelText(item.recommendationLevel)}
                            </div>
                            <div className="card-image-wrapper">
                                <div className="image-glow"></div>
                                <img 
                                    src={item.product.imageUrl ? `http://localhost:8080${item.product.imageUrl}` : '/placeholder.jpg'}
                                    alt={item.product.name}
                                    className="card-image"
                                    onError={(e) => e.target.src = '/placeholder.jpg'}
                                />
                            </div>
                            <div className="card-content">
                                <h3 className="product-brand">{item.product.brand?.name || 'LUMIÈRE'}</h3>
                                <h4 className="product-title">{item.product.name}</h4>
                                <div className="product-price-wrapper">
                                    <span className="product-price">{item.product.price?.toLocaleString()} Ks</span>
                                    {item.product.originalPrice && (
                                        <span className="product-original-price">{item.product.originalPrice?.toLocaleString()} Ks</span>
                                    )}
                                </div>
                                <p className="recommendation-reason">
                                    <i className="fas fa-check-circle"></i> {item.reason}
                                </p>
                                <button className="btn-shop-now">
                                    Discover <i className="fas fa-arrow-right"></i>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <style>{`
                .personalized-suggestions {
                    padding: 80px 0;
                    background: linear-gradient(135deg, #FFFDF9 0%, #F9F5F0 100%);
                    position: relative;
                    overflow: hidden;
                }
                
                /* Decorative Background */
                .personalized-suggestions::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: radial-gradient(circle at 10% 20%, rgba(212,165,116,0.03) 0%, transparent 50%);
                    pointer-events: none;
                }
                
                /* Section Header */
                .section-header {
                    text-align: center;
                    margin-bottom: 60px;
                }
                
                .header-decoration {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 15px;
                    margin-bottom: 20px;
                }
                
                .decoration-line {
                    width: 50px;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, #D4A574, transparent);
                }
                
                .header-decoration i {
                    font-size: 1.2rem;
                    color: #D4A574;
                    opacity: 0.7;
                }
                
                .section-subtitle {
                    font-size: 0.7rem;
                    letter-spacing: 4px;
                    text-transform: uppercase;
                    color: #D4A574;
                    display: block;
                    margin-bottom: 10px;
                }
                
                .section-title {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 2.2rem;
                    font-weight: 500;
                    color: #2D2A24;
                    margin-bottom: 15px;
                    letter-spacing: 1px;
                }
                
                .section-description {
                    font-size: 0.85rem;
                    color: #A89F94;
                    max-width: 500px;
                    margin: 0 auto;
                }
                
                /* Products Grid */
                .suggestions-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 30px;
                }
                
                /* Product Card */
                .suggestion-card {
                    background: white;
                    border-radius: 24px;
                    overflow: hidden;
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                    border: 1px solid rgba(212,165,116,0.12);
                    animation: fadeInUp 0.6s ease-out forwards;
                    opacity: 0;
                    transform: translateY(20px);
                    cursor: pointer;
                }
                
                @keyframes fadeInUp {
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                .suggestion-card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 40px rgba(212,165,116,0.15);
                    border-color: #D4A574;
                }
                
                /* Card Badge */
                .card-badge {
                    position: absolute;
                    top: 15px;
                    left: 15px;
                    padding: 5px 14px;
                    border-radius: 30px;
                    font-size: 0.65rem;
                    font-weight: 600;
                    letter-spacing: 1px;
                    color: white;
                    z-index: 2;
                    backdrop-filter: blur(4px);
                }
                
                /* Image Section */
                .card-image-wrapper {
                    position: relative;
                    padding: 30px 20px 20px;
                    background: linear-gradient(135deg, #F9F5F0 0%, #F0EAE3 100%);
                }
                
                .image-glow {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 120px;
                    height: 120px;
                    background: radial-gradient(circle, rgba(212,165,116,0.15) 0%, transparent 70%);
                    border-radius: 50%;
                    opacity: 0;
                    transition: opacity 0.4s;
                }
                
                .suggestion-card:hover .image-glow {
                    opacity: 1;
                }
                
                .card-image {
                    width: 140px;
                    height: 140px;
                    object-fit: cover;
                    border-radius: 50%;
                    margin: 0 auto;
                    display: block;
                    transition: transform 0.5s ease;
                    box-shadow: 0 10px 20px rgba(0,0,0,0.05);
                    border: 2px solid white;
                }
                
                .suggestion-card:hover .card-image {
                    transform: scale(1.05);
                }
                
                /* Card Content */
                .card-content {
                    padding: 20px;
                    text-align: center;
                }
                
                .product-brand {
                    font-size: 0.7rem;
                    letter-spacing: 2px;
                    text-transform: uppercase;
                    color: #D4A574;
                    margin-bottom: 8px;
                    font-weight: 500;
                }
                
                .product-title {
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: #2D2A24;
                    margin-bottom: 8px;
                    line-height: 1.3;
                    min-height: 45px;
                }
                
                .product-price-wrapper {
                    margin-bottom: 12px;
                }
                
                .product-price {
                    font-size: 1rem;
                    font-weight: 600;
                    color: #D4A574;
                }
                
                .product-original-price {
                    font-size: 0.75rem;
                    color: #A89F94;
                    text-decoration: line-through;
                    margin-left: 8px;
                }
                
                .recommendation-reason {
                    font-size: 0.7rem;
                    color: #A89F94;
                    margin: 12px 0;
                    line-height: 1.4;
                }
                
                .recommendation-reason i {
                    color: #27ae60;
                    margin-right: 5px;
                    font-size: 0.65rem;
                }
                
                /* Shop Now Button */
                .btn-shop-now {
                    background: transparent;
                    border: 1.5px solid #D4A574;
                    padding: 8px 16px;
                    border-radius: 40px;
                    font-size: 0.7rem;
                    font-weight: 500;
                    letter-spacing: 1px;
                    color: #2D2A24;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                }
                
                .btn-shop-now i {
                    font-size: 0.7rem;
                    transition: transform 0.3s;
                }
                
                .btn-shop-now:hover {
                    background: #D4A574;
                    color: white;
                    border-color: #D4A574;
                }
                
                .btn-shop-now:hover i {
                    transform: translateX(3px);
                }
                
                /* Responsive */
                @media (max-width: 1200px) {
                    .suggestions-grid {
                        gap: 20px;
                    }
                    
                    .card-image {
                        width: 120px;
                        height: 120px;
                    }
                }
                
                @media (max-width: 992px) {
                    .personalized-suggestions {
                        padding: 60px 0;
                    }
                    
                    .suggestions-grid {
                        grid-template-columns: repeat(2, 1fr);
                        gap: 24px;
                    }
                    
                    .section-title {
                        font-size: 1.8rem;
                    }
                }
                
                @media (max-width: 576px) {
                    .personalized-suggestions {
                        padding: 40px 0;
                    }
                    
                    .suggestions-grid {
                        grid-template-columns: 1fr;
                        gap: 20px;
                    }
                    
                    .section-title {
                        font-size: 1.5rem;
                    }
                    
                    .section-description {
                        font-size: 0.8rem;
                        padding: 0 20px;
                    }
                    
                    .card-image {
                        width: 100px;
                        height: 100px;
                    }
                    
                    .product-title {
                        font-size: 0.85rem;
                    }
                    
                    .product-price {
                        font-size: 0.9rem;
                    }
                }
            `}</style>
        </div>
    );
}

export default PersonalizedSuggestions;