import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPublicReviews } from '../../app/slice/reviewSlice';

function ReviewSection() {
    const dispatch = useDispatch();
    const { publicReviews, loading, error } = useSelector(state => state.reviews);

    useEffect(() => {
        dispatch(fetchPublicReviews());
    }, [dispatch]);

    // Use sample data if no reviews
    const sampleReviews = [
        { id: 1, rating: 5, comment: "Absolutely love this product! My skin feels amazing.", userName: "Sarah M.", createdAt: new Date().toISOString() },
        { id: 2, rating: 4, comment: "Great quality, fast shipping. Will buy again.", userName: "Jessica L.", createdAt: new Date().toISOString() },
        { id: 3, rating: 5, comment: "Best skincare I've ever used! Highly recommend.", userName: "Emily C.", createdAt: new Date().toISOString() },
    ];

    const displayReviews = (publicReviews && publicReviews.length > 0) ? publicReviews.slice(0, 6) : sampleReviews;

    if (loading) {
        return (
            <section id="reviews" className="py-5">
                <div className="container py-5">
                    <div className="text-center mb-5">
                        <div className="spinner-border" style={{ color: '#D4A574' }} role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3" style={{ color: '#A89F94' }}>Loading customer reviews...</p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section id="reviews" className="py-5">
            <div className="container py-5">
                <div className="text-center mb-5 py-2" data-aos="fade-up">
                    <span style={{ color: '#D4A574', letterSpacing: '3px', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                        Testimonials
                    </span>
                    <h2 className="display-5" style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 500 }}>
                        What Our Customers Say
                    </h2>
                    <div className="mt-3">
                        <i className="fas fa-star" style={{ color: '#f39c12' }}></i>
                        <i className="fas fa-star" style={{ color: '#f39c12' }}></i>
                        <i className="fas fa-star" style={{ color: '#f39c12' }}></i>
                        <i className="fas fa-star" style={{ color: '#f39c12' }}></i>
                        <i className="fas fa-star" style={{ color: '#f39c12' }}></i>
                        <p className="mt-2" style={{ color: '#A89F94', fontSize: '0.85rem' }}>
                            {displayReviews.length}+ happy customers
                        </p>
                    </div>
                </div>

                <div className="row g-4">
                    {displayReviews.map((review, index) => (
                        <div className="col-md-4 col-sm-6" key={review.id || index} data-aos="fade-up" data-aos-delay={index * 100}>
                            <div className="review-card">
                                <div className="review-avatar">
                                    <i className="fa-regular fa-user"></i>
                                </div>
                                <div className="review-rating" style={{ color: '#f39c12', fontSize: '0.9rem', marginBottom: '12px' }}>
                                    {'★'.repeat(review.rating || 5)}{'☆'.repeat(5 - (review.rating || 5))}
                                </div>
                                <div className="review-text">
                                    "{review.comment || review.content || 'Amazing product!'}"
                                </div>
                                <div className="review-name">
                                    - {review.userName || review.name || 'Happy Customer'}
                                </div>
                                {review.createdAt && (
                                    <div className="review-date" style={{ fontSize: '0.65rem', color: '#A89F94', marginTop: '8px' }}>
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <style>{`
                .review-card {
                    background: white;
                    border-radius: 20px;
                    padding: 1.5rem;
                    height: 100%;
                    transition: all 0.3s ease;
                    border: 1px solid rgba(212, 165, 116, 0.1);
                    text-align: center;
                }
                .review-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 15px 35px rgba(212, 165, 116, 0.15);
                    border-color: #D4A574;
                }
                .review-avatar {
                    width: 60px;
                    height: 60px;
                    background: #F9F5F0;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 1rem;
                    transition: all 0.3s ease;
                }
                .review-card:hover .review-avatar {
                    background: #D4A574;
                }
                .review-avatar i {
                    font-size: 1.5rem;
                    color: #D4A574;
                    transition: all 0.3s ease;
                }
                .review-card:hover .review-avatar i {
                    color: white;
                }
                .review-text {
                    font-style: italic;
                    color: #5A4D3E;
                    font-size: 0.9rem;
                    line-height: 1.6;
                }
                .review-name {
                    margin-top: 15px;
                    font-weight: 600;
                    color: #2D2A24;
                }
                @media (max-width: 768px) {
                    .review-card { padding: 1rem; }
                    .review-avatar { width: 50px; height: 50px; }
                    .review-avatar i { font-size: 1.2rem; }
                    .review-text { font-size: 0.8rem; }
                    .display-5 { font-size: 1.8rem; }
                }
                @media (max-width: 576px) {
                    .col-sm-6 { width: 100%; }
                    .display-5 { font-size: 1.5rem; }
                }
            `}</style>
        </section>
    );
}

export default ReviewSection;