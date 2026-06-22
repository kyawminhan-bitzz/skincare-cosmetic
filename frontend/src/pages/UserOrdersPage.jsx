import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserOrders } from '../app/slice/orderSlice';

function UserOrdersPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user, isAuthenticated } = useSelector(state => state.auth);
    const { orders, loading } = useSelector(state => state.orders);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        
        if (user?.id) {
            dispatch(fetchUserOrders(user.id));
        }
    }, [dispatch, user?.id, isAuthenticated, navigate]);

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

    const getStatusBadge = (status) => {
        const statusMap = {
            'PENDING': 'status-pending',
            'SUCCESS': 'status-paid',
            'FAILED': 'status-pending',
            'CONFIRMED': 'status-paid',
            'SHIPPED': 'status-shipped',
            'DELIVERED': 'status-delivered',
            'CANCELLED': 'status-cancelled'
        };
        return statusMap[status] || 'status-pending';
    };

    const getStatusText = (status) => {
        const statusMap = {
            'PENDING': 'Pending',
            'SUCCESS': 'Success',
            'FAILED': 'Failed',
            'CONFIRMED': 'Confirmed',
            'SHIPPED': 'Shipped',
            'DELIVERED': 'Delivered',
            'CANCELLED': 'Cancelled'
        };
        return statusMap[status] || status;
    };

    // Calculate shipping and subtotal for an order
    const calculateOrderBreakdown = (orderTotal) => {
        const shipping = orderTotal > 50000 ? 0 : 5000;
        const subtotal = orderTotal - shipping;
        return { shipping, subtotal };
    };

    const handleViewDetails = (order) => {
        setSelectedOrder(order);
        setShowDetailModal(true);
    };

    if (loading && orders.length === 0) {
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
                    <div className="col-lg-10 mx-auto">
                        <div className="page-header mb-4">
                            <h2>My Orders</h2>
                            <p className="text-muted">View and track your order history</p>
                        </div>

                        {orders.length === 0 ? (
                            <div className="empty-orders text-center py-5">
                                <i className="fas fa-shopping-bag fa-4x mb-3" style={{ color: '#A89F94' }}></i>
                                <h4>No orders yet</h4>
                                <p className="text-muted">You haven't placed any orders yet.</p>
                                <button className="btn-glow mt-3" onClick={() => navigate('/shop')}>
                                    Start Shopping
                                </button>
                            </div>
                        ) : (
                            <div className="orders-list">
                                {orders.map(order => {
                                    const { shipping, subtotal } = calculateOrderBreakdown(order.totalPrice);
                                    return (
                                        <div className="order-card" key={order.id}>
                                            <div className="order-card-header">
                                                <div>
                                                    <span className="order-label">Order ID</span>
                                                    <h4>#{order.id}</h4>
                                                </div>
                                                <div>
                                                    <span className="order-label">Order Date</span>
                                                    <p>{formatDate(order.createdAt)}</p>
                                                </div>
                                                <div>
                                                    <span className="order-label">Total Amount</span>
                                                    <p className="order-total">{formatPrice(order.totalPrice)} Ks</p>
                                                </div>
                                                <div>
                                                    <span className="order-label">Status</span>
                                                    <span className={`status-badge ${getStatusBadge(order.status)}`}>
                                                        {getStatusText(order.status)}
                                                    </span>
                                                </div>
                                                <button 
                                                    className="btn-view-details"
                                                    onClick={() => handleViewDetails(order)}
                                                >
                                                    View Details <i className="fas fa-arrow-right"></i>
                                                </button>
                                            </div>
                                            
                                            <div className="order-card-items">
                                                <div className="items-preview">
                                                    {order.orderItems?.slice(0, 2).map((item, idx) => (
                                                        <div className="preview-item" key={idx}>
                                                            <span className="item-name">{item.product?.name}</span>
                                                            <span className="item-qty">× {item.quantity}</span>
                                                        </div>
                                                    ))}
                                                    {order.orderItems?.length > 2 && (
                                                        <div className="more-items">
                                                            +{order.orderItems.length - 2} more items
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Order Detail Modal */}
            {showDetailModal && selectedOrder && (
                <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                        <div className="modal-header">
                            <h3>Order Details #{selectedOrder.id}</h3>
                            <button className="modal-close" onClick={() => setShowDetailModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="order-info">
                                <div className="info-row">
                                    <span>Order Date:</span>
                                    <strong>{formatDate(selectedOrder.createdAt)}</strong>
                                </div>
                                <div className="info-row">
                                    <span>Status:</span>
                                    <span className={`status-badge ${getStatusBadge(selectedOrder.status)}`}>
                                        {getStatusText(selectedOrder.status)}
                                    </span>
                                </div>
                                <div className="info-row">
                                    <span>Payment Method:</span>
                                    <strong>{selectedOrder.paymentMethod === 'bank_transfer' ? 'Bank Transfer' : 
                                              selectedOrder.paymentMethod === 'kbz_pay' ? 'KBZ Pay' : 'Wave Pay'}</strong>
                                </div>
                            </div>

                            <hr />

                            <h4>Order Items</h4>
                            <div className="order-items-list">
                                {selectedOrder.orderItems?.map((item, idx) => (
                                    <div className="order-item-row" key={idx}>
                                        <div className="item-name">{item.product?.name}</div>
                                        <div className="item-price">
                                            {formatPrice(item.price)} Ks × {item.quantity}
                                        </div>
                                        <div className="item-total">
                                            {formatPrice(item.price * item.quantity)} Ks
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Price Summary with Shipping */}
                            <div className="order-summary">
                                <div className="summary-row">
                                    <span>Subtotal:</span>
                                    <span>{formatPrice(selectedOrder.totalPrice - (selectedOrder.totalPrice > 50000 ? 0 : 5000))} Ks</span>
                                </div>
                                <div className="summary-row">
                                    <span>Shipping:</span>
                                    <span>{selectedOrder.totalPrice > 50000 ? 'Free' : '5,000 Ks'}</span>
                                </div>
                                <div className="summary-row grand-total">
                                    <span>Total:</span>
                                    <span>{formatPrice(selectedOrder.totalPrice)} Ks</span>
                                </div>
                            </div>

                            <hr />

                            <h4>Shipping Information</h4>
                            <div className="shipping-info">
                                <p><strong>{selectedOrder.customerName}</strong></p>
                                <p>{selectedOrder.customerPhone}</p>
                                <p>{selectedOrder.customerEmail}</p>
                                <p>{selectedOrder.shippingAddress}</p>
                                {selectedOrder.orderNote && (
                                    <p><strong>Note:</strong> {selectedOrder.orderNote}</p>
                                )}
                            </div>

                            {selectedOrder.payment?.status === 'PENDING' && (
                                <div className="payment-action mt-3">
                                    <button 
                                        className="btn-glow w-100"
                                        onClick={() => {
                                            setShowDetailModal(false);
                                            navigate(`/order-confirmation/${selectedOrder.id}`);
                                        }}
                                    >
                                        Upload Payment Slip
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn-reset" onClick={() => setShowDetailModal(false)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .page-header h2 {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 2rem;
                }
                .order-card {
                    background: white;
                    border-radius: 20px;
                    padding: 20px;
                    margin-bottom: 20px;
                    border: 1px solid rgba(212, 165, 116, 0.15);
                    transition: all 0.3s;
                }
                .order-card:hover {
                    box-shadow: 0 10px 30px rgba(212, 165, 116, 0.1);
                }
                .order-card-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    flex-wrap: wrap;
                    gap: 15px;
                    padding-bottom: 15px;
                    border-bottom: 1px solid rgba(212, 165, 116, 0.1);
                }
                .order-label {
                    font-size: 0.65rem;
                    color: #A89F94;
                    letter-spacing: 1px;
                }
                .order-card-header h4 {
                    font-family: 'Cormorant Garamond', serif;
                    margin: 5px 0 0;
                }
                .order-total {
                    font-weight: 600;
                    color: #D4A574;
                }
                .btn-view-details {
                    background: none;
                    border: none;
                    color: #D4A574;
                    cursor: pointer;
                    font-size: 0.85rem;
                }
                .order-card-items {
                    padding-top: 15px;
                }
                .items-preview {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 15px;
                }
                .preview-item {
                    font-size: 0.85rem;
                }
                .item-name {
                    color: #2D2A24;
                }
                .item-qty {
                    color: #A89F94;
                    margin-left: 5px;
                }
                .more-items {
                    font-size: 0.8rem;
                    color: #D4A574;
                }
                .order-info {
                    background: #F9F5F0;
                    padding: 15px;
                    border-radius: 12px;
                }
                .info-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 5px 0;
                }
                .order-items-list {
                    max-height: 300px;
                    overflow-y: auto;
                }
                .order-item-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 10px 0;
                    border-bottom: 1px solid rgba(212, 165, 116, 0.05);
                }
                .order-summary {
                    margin-top: 15px;
                    padding-top: 15px;
                    border-top: 1px solid rgba(212, 165, 116, 0.1);
                }
                .summary-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 5px 0;
                }
                .shipping-info p {
                    margin-bottom: 5px;
                    color: #666;
                }
                .status-badge {
                    display: inline-block;
                    padding: 2px 10px;
                    border-radius: 20px;
                    font-size: 0.7rem;
                    font-weight: 500;
                }
                .status-pending { background: rgba(243,156,18,0.1); color: #f39c12; }
                .status-paid { background: rgba(39,174,96,0.1); color: #27ae60; }
                .status-shipped { background: rgba(52,152,219,0.1); color: #3498db; }
                .status-delivered { background: rgba(39,174,96,0.15); color: #27ae60; }
                .status-cancelled { background: rgba(231,76,60,0.1); color: #e74c3c; }
                
                /* Modal Styles */
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    z-index: 2000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .modal-content {
                    background: white;
                    border-radius: 20px;
                    width: 90%;
                    max-width: 550px;
                    max-height: 85vh;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }
                .modal-header {
                    padding: 15px 20px;
                    border-bottom: 1px solid rgba(212,165,116,0.15);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .modal-close {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: #A89F94;
                }
                .modal-body {
                    flex: 1;
                    overflow-y: auto;
                    padding: 20px;
                }
                .modal-footer {
                    padding: 12px 20px;
                    border-top: 1px solid rgba(212,165,116,0.15);
                    display: flex;
                    justify-content: flex-end;
                }
                .btn-reset {
                    background: transparent;
                    border: 1px solid #D4A574;
                    padding: 8px 20px;
                    border-radius: 30px;
                    cursor: pointer;
                }
                .btn-glow {
                    background: #D4A574;
                    border: none;
                    padding: 10px 20px;
                    color: white;
                    border-radius: 40px;
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
}

export default UserOrdersPage;