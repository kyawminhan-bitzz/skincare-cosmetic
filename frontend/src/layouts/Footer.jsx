import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="footer" style={{ 
            backgroundColor: '#1A1A1A', 
            color: '#A89F94',
            padding: '60px 0 30px',
            fontFamily: "'Cormorant Garamond', serif",
            borderTop: '1px solid #D4A574'
        }}>
            <div className="container">
                <div className="row">
                    {/* Brand Column */}
                    <div className="col-md-4 mb-4">
                        <h5 style={{ 
                            fontSize: '1.8rem', 
                            fontFamily: "'Cormorant Garamond', serif",
                            fontWeight: '600',
                            marginBottom: '1rem'
                        }}>
                            <span style={{ color: '#D4A574' }}>LUMIÈRE</span>
                        </h5>
                        <p style={{ lineHeight: '1.6', marginBottom: '1.5rem' }}>
                            Reveal your natural glow with our clean, non-toxic skincare.
                        </p>
                        <div className="social-icons" style={{ display: 'flex', gap: '15px' }}>
                            <a 
                                href="https://instagram.com" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{ 
                                    color: '#A89F94', 
                                    fontSize: '1.2rem',
                                    transition: 'color 0.3s',
                                    textDecoration: 'none'
                                }}
                                onMouseEnter={(e) => e.target.style.color = '#D4A574'}
                                onMouseLeave={(e) => e.target.style.color = '#A89F94'}
                            >
                                <i className="fab fa-instagram"></i>
                            </a>
                            <a 
                                href="https://facebook.com" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{ 
                                    color: '#A89F94', 
                                    fontSize: '1.2rem',
                                    transition: 'color 0.3s',
                                    textDecoration: 'none'
                                }}
                                onMouseEnter={(e) => e.target.style.color = '#D4A574'}
                                onMouseLeave={(e) => e.target.style.color = '#A89F94'}
                            >
                                <i className="fab fa-facebook-f"></i>
                            </a>
                            <a 
                                href="https://pinterest.com" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{ 
                                    color: '#A89F94', 
                                    fontSize: '1.2rem',
                                    transition: 'color 0.3s',
                                    textDecoration: 'none'
                                }}
                                onMouseEnter={(e) => e.target.style.color = '#D4A574'}
                                onMouseLeave={(e) => e.target.style.color = '#A89F94'}
                            >
                                <i className="fab fa-pinterest-p"></i>
                            </a>
                        </div>
                    </div>

                    {/* Shop Column */}
                    <div className="col-md-2 mb-4">
                        <h5 style={{ 
                            color: '#D4A574', 
                            fontSize: '1.2rem',
                            fontWeight: '600',
                            marginBottom: '1.2rem',
                            letterSpacing: '1px'
                        }}>Shop</h5>
                        <ul className="list-unstyled" style={{ lineHeight: '2' }}>
                            <li><Link to="/shop" style={{ color: '#A89F94', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => e.target.style.color = '#D4A574'} onMouseLeave={(e) => e.target.style.color = '#A89F94'}>All Products</Link></li>
                            <li><Link to="/shop?filter=bestseller" style={{ color: '#A89F94', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => e.target.style.color = '#D4A574'} onMouseLeave={(e) => e.target.style.color = '#A89F94'}>Bestsellers</Link></li>
                            <li><Link to="/shop?filter=new" style={{ color: '#A89F94', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => e.target.style.color = '#D4A574'} onMouseLeave={(e) => e.target.style.color = '#A89F94'}>New Arrivals</Link></li>
                        </ul>
                    </div>

                    {/* Support Column */}
                    <div className="col-md-2 mb-4">
                        <h5 style={{ 
                            color: '#D4A574', 
                            fontSize: '1.2rem',
                            fontWeight: '600',
                            marginBottom: '1.2rem',
                            letterSpacing: '1px'
                        }}>Support</h5>
                        <ul className="list-unstyled" style={{ lineHeight: '2' }}>
                            <li><Link to="/contact" style={{ color: '#A89F94', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => e.target.style.color = '#D4A574'} onMouseLeave={(e) => e.target.style.color = '#A89F94'}>Contact Us</Link></li>
                            <li><Link to="/faq" style={{ color: '#A89F94', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => e.target.style.color = '#D4A574'} onMouseLeave={(e) => e.target.style.color = '#A89F94'}>FAQ</Link></li>
                            <li><Link to="/shipping" style={{ color: '#A89F94', textDecoration: 'none', transition: 'color 0.3s' }} onMouseEnter={(e) => e.target.style.color = '#D4A574'} onMouseLeave={(e) => e.target.style.color = '#A89F94'}>Shipping & Returns</Link></li>
                        </ul>
                    </div>

                    {/* Contact Column */}
                    <div className="col-md-4 mb-4">
                        <h5 style={{ 
                            color: '#D4A574', 
                            fontSize: '1.2rem',
                            fontWeight: '600',
                            marginBottom: '1.2rem',
                            letterSpacing: '1px'
                        }}>Contact</h5>
                        <p style={{ marginBottom: '0.8rem' }}>
                            <i className="fas fa-envelope me-2" style={{ color: '#D4A574' }}></i> 
                            hello@lumiere.com
                        </p>
                        <p style={{ marginBottom: '0.8rem' }}>
                            <i className="fas fa-phone me-2" style={{ color: '#D4A574' }}></i> 
                            +95 123 456 789
                        </p>
                        <p>
                            <i className="fas fa-map-marker-alt me-2" style={{ color: '#D4A574' }}></i> 
                            Yangon, Myanmar
                        </p>
                    </div>
                </div>

                {/* Divider */}
                <hr style={{ 
                    borderColor: '#4A3F35', 
                    margin: '30px 0 20px',
                    opacity: '0.5'
                }} />

                {/* Copyright */}
                <div className="text-center small" style={{ 
                    fontSize: '0.8rem',
                    letterSpacing: '1px',
                    color: '#6B5E52'
                }}>
                    &copy; {new Date().getFullYear()} LUMIÈRE. All rights reserved.
                </div>
            </div>
        </footer>
    );
}

export default Footer;