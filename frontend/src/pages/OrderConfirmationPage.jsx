import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderById, uploadPaymentProof } from '../app/slice/orderSlice';

function OrderConfirmationPage() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { currentOrder, loading } = useSelector(state => state.orders);
    const { isAuthenticated } = useSelector(state => state.auth);
    
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadMessage, setUploadMessage] = useState('');
    const [isImagePreview, setIsImagePreview] = useState(null);

    useEffect(() => {
        if (orderId) {
            dispatch(fetchOrderById(orderId));
        }
    }, [dispatch, orderId]);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            setSelectedFile(file);
            setUploadMessage('');
            const reader = new FileReader();
            reader.onloadend = () => {
                setIsImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            alert('Please select an image file');
        }
    };

    const handleUploadSlip = async () => {
        if (!selectedFile) {
            setUploadMessage('Please select a file');
            return;
        }
        
        const payment = currentOrder?.payment;
        if (!payment || !payment.id) {
            setUploadMessage('Payment information not found');
            return;
        }
        
        setUploading(true);
        setUploadMessage('');
        
        try {
            await dispatch(uploadPaymentProof({ 
                paymentId: payment.id, 
                file: selectedFile 
            })).unwrap();
            
            setUploadMessage('✅ Payment slip uploaded successfully!');
            setSelectedFile(null);
            setIsImagePreview(null);
            dispatch(fetchOrderById(orderId));
            
            const fileInput = document.getElementById('slip-upload');
            if (fileInput) fileInput.value = '';
            
        } catch (error) {
            setUploadMessage('❌ Upload failed: ' + (error.message || 'Please try again'));
        } finally {
            setUploading(false);
        }
    };

    const formatPrice = (price) => {
        return price?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "0";
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleString('en-US', {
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

    if (loading) {
        return (
            <div className="order-loading" style={{ paddingTop: '80px' }}>
                <div className="loading-spinner">
                    <div className="spinner"></div>
                    <p>Loading order details...</p>
                </div>
            </div>
        );
    }

    if (!currentOrder) {
        return (
            <div className="order-not-found" style={{ paddingTop: '80px' }}>
                <div className="not-found-content">
                    <i className="fas fa-box-open"></i>
                    <h3>Order Not Found</h3>
                    <p>We couldn't find the order you're looking for.</p>
                    <button className="btn-glow" onClick={() => navigate('/shop')}>
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

    const payment = currentOrder.payment;
    const needsPaymentUpload = payment && payment.status === 'PENDING';
    
    // Calculate shipping based on order total (same as checkout)
    const orderTotal = currentOrder.totalPrice || 0;
    const shipping = orderTotal > 50000 ? 0 : 5000;
    const subtotal = orderTotal - shipping;

    return (
        <div className="order-confirmation-page" style={{ paddingTop: '100px', minHeight: '100vh' }}>
            <div className="container" style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 20px' }}>
                
                {/* Hero Section */}
                <div className="confirmation-hero" style={{ textAlign: 'center', padding: '20px 0' }}>
                    <div className="success-animation">
                        <div className="success-circle" style={{ 
                            width: '50px', 
                            height: '50px', 
                            background: 'rgba(212,165,116,0.15)', 
                            borderRadius: '50%', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            margin: '0 auto'
                        }}>
                            <i className="fas fa-check" style={{ color: '#D4A574', fontSize: '1.3rem' }}></i>
                        </div>
                    </div>
                    <h1 style={{ fontSize: '1.5rem', marginTop: '10px', fontFamily: "'Cormorant Garamond', serif" }}>Thank You for Your Order!</h1>
                    <p style={{ fontSize: '0.8rem', color: '#A89F94' }}>Order #{currentOrder.id} • {formatDate(currentOrder.createdAt)}</p>
                </div>

                <div className="order-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    
                    {/* Order Summary Card */}
                    <div className="order-summary-card" style={{ 
                        background: 'white', 
                        borderRadius: '16px', 
                        border: '1px solid rgba(212,165,116,0.15)', 
                        padding: '15px 20px' 
                    }}>
                        <div className="order-info-grid" style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                            <div className="info-item">
                                <div style={{ fontSize: '0.65rem', color: '#A89F94' }}>ORDER ID</div>
                                <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>#{currentOrder.id}</div>
                            </div>
                            <div className="info-item">
                                <div style={{ fontSize: '0.65rem', color: '#A89F94' }}>STATUS</div>
                                <span className={`status-badge ${getStatusBadge(currentOrder.status)}`} style={{ padding: '2px 10px', fontSize: '0.65rem', borderRadius: '20px', display: 'inline-block' }}>
                                    {getStatusText(currentOrder.status)}
                                </span>
                            </div>
                            <div className="info-item">
                                <div style={{ fontSize: '0.65rem', color: '#A89F94' }}>PAYMENT</div>
                                <span className={`status-badge ${payment ? getStatusBadge(payment.status) : 'status-pending'}`} style={{ padding: '2px 10px', fontSize: '0.65rem', borderRadius: '20px', display: 'inline-block' }}>
                                    {payment ? getStatusText(payment.status) : 'Pending'}
                                </span>
                            </div>
                            <div className="info-item">
                                <div style={{ fontSize: '0.65rem', color: '#A89F94' }}>TOTAL</div>
                                <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#D4A574' }}>{formatPrice(orderTotal)} Ks</div>
                            </div>
                        </div>
                    </div>

                    {/* Payment Slip Upload Section */}
                    {needsPaymentUpload && (
                        <div className="payment-upload-card" style={{ 
                            background: 'white', 
                            borderRadius: '16px', 
                            border: '1px solid rgba(212,165,116,0.15)', 
                            padding: '15px 20px' 
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                                <div className="bank-details" style={{ flex: 1, minWidth: '180px' }}>
                                    <div className="bank-info-box" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                                        <div style={{ fontSize: '0.7rem' }}>
                                            <span style={{ color: '#A89F94' }}>Bank:</span>
                                            <strong> KBZ Bank</strong>
                                        </div>
                                        <div style={{ fontSize: '0.7rem' }}>
                                            <span style={{ color: '#A89F94' }}>Account:</span>
                                            <strong> 1234-5678-9012</strong>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="upload-area" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                    <label className="upload-label" style={{ background: '#F9F5F0', padding: '8px 16px', borderRadius: '30px', fontSize: '0.7rem', cursor: 'pointer' }}>
                                        <i className="fas fa-cloud-upload-alt"></i> Choose File
                                        <input type="file" id="slip-upload" accept="image/*" onChange={handleFileChange} hidden />
                                    </label>
                                    
                                    {isImagePreview && (
                                        <div className="image-preview" style={{ position: 'relative', display: 'inline-block' }}>
                                            <img src={isImagePreview} alt="Preview" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                                            <button onClick={() => { setSelectedFile(null); setIsImagePreview(null); document.getElementById('slip-upload').value = ''; }} style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '50%', width: '16px', height: '16px', fontSize: '10px', cursor: 'pointer' }}>×</button>
                                        </div>
                                    )}
                                    
                                    <button className="btn-upload" onClick={handleUploadSlip} disabled={uploading || !selectedFile} style={{ background: '#D4A574', border: 'none', padding: '8px 20px', borderRadius: '30px', color: 'white', fontSize: '0.7rem', cursor: 'pointer' }}>
                                        {uploading ? 'Uploading...' : 'Upload Slip'}
                                    </button>
                                    
                                    {uploadMessage && (
                                        <div style={{ fontSize: '0.65rem', color: uploadMessage.includes('✅') ? '#27ae60' : '#e74c3c' }}>
                                            {uploadMessage}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Two Column Layout */}
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        
                        {/* Order Items */}
                        <div className="order-items-card" style={{ 
                            flex: '2', 
                            minWidth: '250px', 
                            background: 'white', 
                            borderRadius: '16px', 
                            border: '1px solid rgba(212,165,116,0.15)', 
                            overflow: 'hidden' 
                        }}>
                            <div className="card-header" style={{ padding: '12px 16px', borderBottom: '1px solid rgba(212,165,116,0.1)' }}>
                                <h3 style={{ fontSize: '0.9rem', margin: 0, fontFamily: "'Cormorant Garamond', serif" }}><i className="fas fa-shopping-bag"></i> Order Items</h3>
                            </div>
                            <div className="items-list">
                                {currentOrder.orderItems?.map((item, index) => (
                                    <div className="order-item" key={index} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 16px', borderBottom: '1px solid rgba(212,165,116,0.05)' }}>
                                        <div className="item-image" style={{ width: '40px', height: '40px', background: '#F9F5F0', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                            {item.product?.imageUrl ? (
                                                <img src={`http://localhost:8080${item.product.imageUrl}`} alt={item.product?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <i className="fas fa-box" style={{ color: '#A89F94' }}></i>
                                            )}
                                        </div>
                                        <div className="item-details" style={{ flex: 1 }}>
                                            <div style={{ fontSize: '0.8rem', fontWeight: '500', marginBottom: '2px' }}>{item.product?.name}</div>
                                            <div style={{ fontSize: '0.65rem', color: '#A89F94' }}>{formatPrice(item.price)} Ks × {item.quantity}</div>
                                        </div>
                                        <div className="item-total" style={{ fontSize: '0.8rem', fontWeight: '500' }}>{formatPrice(item.price * item.quantity)} Ks</div>
                                    </div>
                                ))}
                            </div>
                            
                            {/* 🔥 Price Summary with correct calculation */}
                            <div style={{ padding: '12px 16px', background: '#F9F5F0', borderTop: '1px solid rgba(212,165,116,0.1)' }}>
                                
                                {/* Subtotal */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '6px' }}>
                                    <span style={{ color: '#A89F94' }}>Subtotal</span>
                                    <span>{formatPrice(subtotal)} Ks</span>
                                </div>
                                
                                {/* Shipping */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '8px' }}>
                                    <span style={{ color: '#A89F94' }}>Shipping</span>
                                    <span style={{ fontWeight: '500' }}>{shipping === 0 ? 'Free' : `${formatPrice(shipping)} Ks`}</span>
                                </div>
                                
                                {/* Divider */}
                                <div style={{ borderTop: '1px dashed rgba(212,165,116,0.2)', margin: '6px 0' }}></div>
                                
                                {/* Total */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: '600' }}>
                                    <span>Total Amount</span>
                                    <span style={{ color: '#D4A574' }}>{formatPrice(orderTotal)} Ks</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Column */}
                        <div style={{ flex: '1', minWidth: '200px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            
                            {/* Shipping Information */}
                            <div className="shipping-card" style={{ background: 'white', borderRadius: '16px', border: '1px solid rgba(212,165,116,0.15)', padding: '12px 16px' }}>
                                <div style={{ marginBottom: '10px' }}>
                                    <h3 style={{ fontSize: '0.9rem', margin: 0, fontFamily: "'Cormorant Garamond', serif" }}><i className="fas fa-truck"></i> Shipping</h3>
                                </div>
                                <div style={{ fontSize: '0.7rem' }}>
                                    <div style={{ marginBottom: '6px' }}>
                                        <i className="fas fa-user" style={{ width: '20px', color: '#D4A574' }}></i> {currentOrder.customerName}
                                    </div>
                                    <div style={{ marginBottom: '6px' }}>
                                        <i className="fas fa-phone" style={{ width: '20px', color: '#D4A574' }}></i> {currentOrder.customerPhone}
                                    </div>
                                    <div style={{ marginBottom: '6px' }}>
                                        <i className="fas fa-envelope" style={{ width: '20px', color: '#D4A574' }}></i> 
                                        <span style={{ fontSize: '0.65rem', wordBreak: 'break-all' }}>{currentOrder.customerEmail}</span>
                                    </div>
                                    <div>
                                        <i className="fas fa-map-marker-alt" style={{ width: '20px', color: '#D4A574' }}></i> 
                                        <span style={{ fontSize: '0.65rem' }}>{currentOrder.shippingAddress}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button onClick={() => navigate('/shop')} style={{ flex: 1, background: 'transparent', border: '1px solid #D4A574', padding: '8px', borderRadius: '30px', fontSize: '0.7rem', cursor: 'pointer' }}>
                                    ← Shop
                                </button>
                                <button onClick={() => navigate('/account/orders')} style={{ flex: 1, background: '#2D2A24', border: 'none', padding: '8px', borderRadius: '30px', color: 'white', fontSize: '0.7rem', cursor: 'pointer' }}>
                                    My Orders →
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .status-pending { background: rgba(243,156,18,0.1); color: #f39c12; }
                .status-paid { background: rgba(39,174,96,0.1); color: #27ae60; }
                .status-shipped { background: rgba(52,152,219,0.1); color: #3498db; }
                .status-delivered { background: rgba(39,174,96,0.15); color: #27ae60; }
                .status-cancelled { background: rgba(231,76,60,0.1); color: #e74c3c; }
                
                @media (max-width: 768px) {
                    .order-info-grid {
                        flex-direction: column;
                        gap: 8px !important;
                    }
                    .payment-upload-card > div {
                        flex-direction: column;
                        align-items: flex-start !important;
                    }
                }
            `}</style>
        </div>
    );
}

export default OrderConfirmationPage;