import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllReviews, deleteReview } from '../../app/slice/reviewSlice';
import toast from 'react-hot-toast';

function AdminReviews() {
    const dispatch = useDispatch();
    const { allReviews, loading } = useSelector(state => state.reviews);
    const [searchTerm, setSearchTerm] = useState('');
    const [ratingFilter, setRatingFilter] = useState('all');
    const [localReviews, setLocalReviews] = useState([]);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    useEffect(() => {
        dispatch(fetchAllReviews());
    }, [dispatch]);

    // Sync local reviews when Redux updates
    useEffect(() => {
        if (allReviews) {
            setLocalReviews(allReviews);
        }
    }, [allReviews]);

    // Filter reviews from local state
    const filteredReviews = (localReviews || []).filter(review => {
        const matchesSearch = review.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            review.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            review.productName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRating = ratingFilter === 'all' || review.rating === parseInt(ratingFilter);
        return matchesSearch && matchesRating;
    });

    // Stats from local state
    const totalReviews = localReviews?.length || 0;
    const positiveReviews = localReviews?.filter(r => r.rating >= 4).length || 0;
    const neutralReviews = localReviews?.filter(r => r.rating === 3).length || 0;
    const negativeReviews = localReviews?.filter(r => r.rating <= 2).length || 0;
    const avgRating = totalReviews > 0 
        ? (localReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / totalReviews).toFixed(1)
        : 0;

    const handleDelete = async (id) => {
        setDeleteConfirm(null);
        try {
            await dispatch(deleteReview(id)).unwrap();
            toast.success('Review deleted! 🗑️');
            setLocalReviews(prev => prev.filter(r => r.id !== id));
        } catch (error) {
            toast.error('Failed to delete review');
        }
    };

    const renderStars = (rating) => {
        return '★'.repeat(rating) + '☆'.repeat(5 - rating);
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getRatingColor = (rating) => {
        if (rating >= 4) return '#27ae60';
        if (rating === 3) return '#f39c12';
        return '#e74c3c';
    };

    if (loading && localReviews.length === 0) {
        return <div className="text-center py-5">Loading reviews...</div>;
    }

    return (
        <div>
            <div className="section-header">
                <h3>Reviews Management</h3>
            </div>

            {/* Stats Summary - Enhanced */}
            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                    <div className="stat-value">{totalReviews}</div>
                    <div className="stat-label">Total Reviews</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{avgRating}</div>
                    <div className="stat-label">Average Rating</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid #27ae60' }}>
                    <div className="stat-value" style={{ color: '#27ae60' }}>{positiveReviews}</div>
                    <div className="stat-label">Positive (4-5⭐)</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid #f39c12' }}>
                    <div className="stat-value" style={{ color: '#f39c12' }}>{neutralReviews}</div>
                    <div className="stat-label">Neutral (3⭐)</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid #e74c3c' }}>
                    <div className="stat-value" style={{ color: '#e74c3c' }}>{negativeReviews}</div>
                    <div className="stat-label">Negative (1-2⭐)</div>
                </div>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <input
                    type="text"
                    placeholder="Search by user, product or comment..."
                    className="form-control"
                    style={{ maxWidth: '300px', borderRadius: '30px', padding: '10px 18px', border: '1px solid rgba(212,165,116,0.3)' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(e.target.value)}
                    style={{ padding: '8px 16px', borderRadius: '30px', border: '1px solid #D4A574', background: 'white', cursor: 'pointer' }}
                >
                    <option value="all">All Ratings</option>
                    <option value="5">5 Stars ★★★★★</option>
                    <option value="4">4 Stars ★★★★☆</option>
                    <option value="3">3 Stars ★★★☆☆</option>
                    <option value="2">2 Stars ★★☆☆☆</option>
                    <option value="1">1 Star ★☆☆☆☆</option>
                </select>
            </div>

            {/* Reviews Table */}
            <div className="recent-orders">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Product</th>
                            <th>User</th>
                            <th>Rating</th>
                            <th>Comment</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredReviews.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="text-center py-4">
                                    <i className="fas fa-comment-slash" style={{ color: '#A89F94', marginRight: '8px' }}></i>
                                    No reviews found
                                </td>
                            </tr>
                        ) : (
                            filteredReviews.map(review => (
                                <tr key={review.id}>
                                    <td>{review.id}</td>
                                    <td style={{ fontWeight: '500' }}>{review.productName || `Product #${review.productId}`}</td>
                                    <td>{review.userName || `User #${review.userId}`}</td>
                                    <td style={{ color: getRatingColor(review.rating), fontWeight: '600' }}>
                                        {renderStars(review.rating)} ({review.rating})
                                    </td>
                                    <td style={{ maxWidth: '350px' }}>
                                        <div className="review-comment" title={review.comment}>
                                            {review.comment?.length > 80 
                                                ? review.comment.substring(0, 80) + '...' 
                                                : review.comment}
                                        </div>
                                    </td>
                                    <td style={{ fontSize: '0.75rem', color: '#A89F94' }}>{formatDate(review.createdAt)}</td>
                                    <td>
                                        {deleteConfirm === review.id ? (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    className="btn-confirm"
                                                    onClick={() => handleDelete(review.id)}
                                                    style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '4px 12px', borderRadius: '20px', cursor: 'pointer' }}
                                                >
                                                    Confirm
                                                </button>
                                                <button
                                                    className="btn-cancel"
                                                    onClick={() => setDeleteConfirm(null)}
                                                    style={{ background: '#A89F94', color: 'white', border: 'none', padding: '4px 12px', borderRadius: '20px', cursor: 'pointer' }}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <button 
                                                className="btn-delete" 
                                                onClick={() => setDeleteConfirm(review.id)}
                                                style={{ background: 'transparent', color: '#e74c3c', border: '1px solid #e74c3c', padding: '4px 12px', borderRadius: '20px', cursor: 'pointer', transition: 'all 0.3s' }}
                                                onMouseEnter={(e) => { e.target.style.background = '#e74c3c'; e.target.style.color = 'white'; }}
                                                onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#e74c3c'; }}
                                            >
                                                <i className="fas fa-trash-alt"></i> Delete
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <style>{`
                .recent-orders {
                    background: white;
                    border-radius: 20px;
                    border: 1px solid rgba(212, 165, 116, 0.15);
                    overflow: hidden;
                }
                .table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .table th {
                    text-align: left;
                    padding: 15px 20px;
                    background: #F9F5F0;
                    font-size: 0.75rem;
                    font-weight: 600;
                    color: #A89F94;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }
                .table td {
                    padding: 12px 20px;
                    border-bottom: 1px solid rgba(212, 165, 116, 0.05);
                    vertical-align: middle;
                }
                .section-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                }
                .section-header h3 {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 1.3rem;
                    margin: 0;
                }
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(5, 1fr);
                    gap: 20px;
                    margin-bottom: 24px;
                }
                .stat-card {
                    background: white;
                    border-radius: 20px;
                    padding: 20px;
                    text-align: center;
                    border: 1px solid rgba(212, 165, 116, 0.15);
                    transition: all 0.3s;
                }
                .stat-card:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 10px 25px rgba(212, 165, 116, 0.1);
                }
                .stat-value {
                    font-size: 1.8rem;
                    font-weight: 600;
                    color: #2D2A24;
                }
                .stat-label {
                    font-size: 0.7rem;
                    color: #A89F94;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }
                .review-comment {
                    font-size: 0.85rem;
                    color: #5A4D3E;
                    line-height: 1.4;
                }
                @media (max-width: 992px) {
                    .stats-grid {
                        grid-template-columns: repeat(3, 1fr);
                    }
                }
                @media (max-width: 768px) {
                    .stats-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }
                    .table {
                        min-width: 700px;
                    }
                    .recent-orders {
                        overflow-x: auto;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminReviews;