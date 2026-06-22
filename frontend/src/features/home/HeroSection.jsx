import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Carousel from 'react-bootstrap/Carousel';
import { useNavigate } from 'react-router-dom';
import { fetchProducts } from '../../app/slice/productSlice';
import { BACKEND_URL } from '../../api/axios';

const getImageUrl = (imagePath) => {
    if (!imagePath) return getPlaceholderImage();
    
    if (imagePath.startsWith('http://localhost:8080')) {
        return imagePath.replace('http://localhost:8080', BACKEND_URL);
    }
    if (imagePath.startsWith('http')) return imagePath;

    if (BACKEND_URL === '/api') {
        return imagePath.startsWith('/') ? `/api${imagePath}` : `/api/${imagePath}`;
    }
    return imagePath.startsWith('/') ? `${BACKEND_URL}${imagePath}` : `${BACKEND_URL}/${imagePath}`;
};

const getPlaceholderImage = () => {
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="500" height="400" viewBox="0 0 24 24" fill="%23F5F0E8"%3E%3Crect width="500" height="400" fill="%23F5F0E8"%3E%3C/rect%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23D4A574"%3ENo Image%3C/text%3E%3C/svg%3E';
};

const HeroSection = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items: products, loading, productsFetched } = useSelector(state => state.products);
    const [heroSlides, setHeroSlides] = useState([]);

    // Only fetch if not already fetched
    useEffect(() => {
        if (products.length === 0 && !productsFetched) {
            dispatch(fetchProducts());
        }
    }, [dispatch, products.length, productsFetched]);

    useEffect(() => {
        if (products.length > 0) {
            generateHeroSlides(products);
        }
    }, [products]);

    const generateHeroSlides = (productList) => {
        const sortedByRating = [...productList].sort((a, b) => {
            const ratingA = a.averageRating || a.rating || 0;
            const ratingB = b.averageRating || b.rating || 0;
            return ratingB - ratingA;
        });
        const topRatedProducts = sortedByRating.slice(0, 3);
        const slides = topRatedProducts.map((product, index) => ({
            id: product.id,
            title: product.name,
            subtitle: product.brand?.name || "LUMIÈRE EXCLUSIVE",
            description: product.description?.substring(0, 120) || "Discover our premium skincare products for radiant, healthy skin.",
            buttonText: "Shop Now →",
            buttonLink: `/product/${product.id}`,
            image: getImageUrl(product.imageUrl),
            highlight: `${product.price?.toLocaleString()} Ks`,
            badge: getBadgeByRating(product.averageRating || product.rating || 0, index),
            features: ["Premium Quality", "Skin Friendly"],
            rating: product.averageRating || product.rating || 0,
            reviewCount: product.reviewCount || 0
        }));
        setHeroSlides(slides);
    };

    const getBadgeByRating = (rating, index) => {
        if (rating >= 4.5) return "⭐ Top Rated";
        if (rating >= 4.0) return "★ Highly Rated";
        if (index === 0) return "Bestseller";
        if (index === 1) return "Popular Choice";
        return "Recommended";
    };

    const renderStars = (rating) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        return (
            <span style={{ color: '#f39c12', fontSize: '0.8rem' }}>
                {'★'.repeat(fullStars)}
                {hasHalfStar && '½'}
                {'☆'.repeat(emptyStars)}
            </span>
        );
    };

    const handleShopNow = (link) => {
        navigate(link || '/shop');
    };

    const getFeatureIcon = (feature) => {
        const featureLower = feature.toLowerCase();
        if (featureLower.includes('premium')) return 'gem';
        if (featureLower.includes('quality')) return 'check-circle';
        if (featureLower.includes('friendly')) return 'smile';
        return 'star';
    };

    if (loading && products.length === 0) {
        return (
            <section className="hero">
                <div className="container text-center py-5">
                    <div className="spinner-border text-gold" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </section>
        );
    }

    if (heroSlides.length === 0) {
        return (
            <section className="hero">
                <div className="container text-center py-5">
                    <p>Loading hero section...</p>
                </div>
            </section>
        );
    }

    return (
        <section id="home" className="hero">
            <Carousel fade interval={5000} pause={false} controls={true} indicators={true}>
                {heroSlides.map((slide) => (
                    <Carousel.Item key={slide.id}>
                        <div className="hero-slide">
                            <div className="container">
                                <div className="row align-items-center">
                                    <div className="col-lg-6 hero-content" data-aos="fade-right">
                                        <div className="hero-badge">{slide.subtitle}</div>
                                        <h1 className="hero-title">
                                            {slide.title.length > 40 ? slide.title.substring(0, 40) + '...' : slide.title}<br />
                                            <span className="text-highlight">{slide.highlight}</span>
                                        </h1>
                                        <div className="hero-rating mb-2">
                                            {renderStars(slide.rating)}
                                            <span className="ms-2 text-muted" style={{ fontSize: '0.75rem' }}>({slide.reviewCount} reviews)</span>
                                        </div>
                                        <p className="hero-description">{slide.description}</p>
                                        <div className="hero-buttons">
                                            <button className="btn-glow" onClick={() => handleShopNow(slide.buttonLink)}>{slide.buttonText}</button>
                                            <button className="btn-outline-glow" onClick={() => navigate('/shop')}>View All</button>
                                        </div>
                                        <div className="hero-features">
                                            {slide.features.map((feature, idx) => (
                                                <span key={idx}><i className={`fas fa-${getFeatureIcon(feature)}`}></i> {feature}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="col-lg-6 hero-image-wrapper" data-aos="fade-left">
                                        <div className="hero-image-container">
                                            <img src={slide.image || getPlaceholderImage()} alt={slide.subtitle} className="hero-main-img" onError={(e) => { e.target.src = getPlaceholderImage(); }} />
                                            <div className="floating-badge"><i className="fas fa-star"></i> {slide.badge}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Carousel.Item>
                ))}
            </Carousel>
        </section>
    );
};

export default HeroSection;