import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchPayments,
    approvePayment,
    rejectPayment,
    fetchPaymentStats
} from '../../app/slice/paymentSlice';
import toast from 'react-hot-toast';

function AdminPayments() {
    const dispatch = useDispatch();
    const { payments, stats, loading } = useSelector(state => state.payments);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [modalType, setModalType] = useState(null);
    const [adminNote, setAdminNote] = useState('');
    const [transactionId, setTransactionId] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);

    useEffect(() => {
        dispatch(fetchPayments());
        dispatch(fetchPaymentStats());
    }, [dispatch]);

    // Debug: Log payments data
    useEffect(() => {
        if (payments && payments.length > 0) {
            console.log('📦 Payments data sample:', payments[0]);
            console.log('🔍 Order object:', payments[0]?.order);
        }
    }, [payments]);

    // Helper function to get order ID safely
    const getOrderId = (payment) => {
        if (payment.order?.id) return payment.order.id;
        if (payment.orderId) return payment.orderId;
        // Try to see what's actually in the payment object
        console.log('Payment object keys:', Object.keys(payment));
        return '-';
    };

    const filteredPayments = (payments || []).filter(payment => {
        const matchesSearch =
            payment.id?.toString().includes(searchTerm) ||
            payment.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            getOrderId(payment).toString().includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const totalPayments = payments?.length || 0;
    const pendingPayments = payments?.filter(p => p.status === 'PENDING' || p.status === 'PENDING_VERIFICATION').length || 0;
    const successPayments = payments?.filter(p => p.status === 'SUCCESS').length || 0;
    const failedPayments = payments?.filter(p => p.status === 'FAILED').length || 0;
    const totalRevenue = payments?.filter(p => p.status === 'SUCCESS').reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

    const getStatusClass = (status) => {
        if (status === 'SUCCESS') return 'status-paid';
        if (status === 'FAILED') return 'status-pending';
        if (status === 'PENDING' || status === 'PENDING_VERIFICATION') return 'status-pending';
        return 'status-pending';
    };

    const getStatusText = (status) => {
        if (status === 'SUCCESS') return 'Success';
        if (status === 'FAILED') return 'Failed';
        if (status === 'PENDING') return 'Pending';
        if (status === 'PENDING_VERIFICATION') return 'Pending Verification';
        return status;
    };

    const closeModals = () => {
        setSelectedPayment(null);
        setModalType(null);
        setAdminNote('');
        setTransactionId('');
    };

    const handleApprove = async () => {
        if (!selectedPayment) return;
        try {
            await dispatch(approvePayment({
                id: selectedPayment.id,
                adminNote: adminNote || 'Payment verified by admin',
                transactionId: transactionId || `TXN-${Date.now()}`
            })).unwrap();

            toast.success(`Payment #${selectedPayment.id} approved! 💳`);
            closeModals();
            dispatch(fetchPayments()); // 🔥 Refresh list
            dispatch(fetchPaymentStats());
        } catch (error) {
            toast.error(error?.message || 'Failed to approve payment');
        }
    };

    const handleReject = async () => {
        if (!selectedPayment) return;
        if (!adminNote) {
            toast.error('Please enter a reason for rejection');
            return;
        }
        try {
            await dispatch(rejectPayment({
                id: selectedPayment.id,
                adminNote: adminNote
            })).unwrap();

            toast.warning(`Payment #${selectedPayment.id} rejected`);
            closeModals();
            dispatch(fetchPayments()); // 🔥 Refresh list
            dispatch(fetchPaymentStats());
        } catch (error) {
            toast.error(error?.message || 'Failed to reject payment');
        }
    };

    const handleConfirm = () => {
        if (modalType === 'approve') {
            handleApprove();
        } else if (modalType === 'reject') {
            handleReject();
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleString();
    };

    const getImageUrl = (imageUrl) => {
        if (!imageUrl) return null;
        if (imageUrl.startsWith('http')) return imageUrl;
        return `http://localhost:8080${imageUrl}`;
    };

    const needsAction = (status) => {
        return status === 'PENDING' || status === 'PENDING_VERIFICATION';
    };

    const openApproveModal = (payment) => {
        setSelectedPayment(payment);
        setModalType('approve');
        setAdminNote('');
        setTransactionId('');
    };

    const openRejectModal = (payment) => {
        setSelectedPayment(payment);
        setModalType('reject');
        setAdminNote('');
    };

    if (loading && payments.length === 0) {
        return <div className="text-center py-5">Loading payments...</div>;
    }

    return (
        <div>
            <div className="section-header">
                <h3>Payments Management</h3>
            </div>

            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                    <div className="stat-value">{totalPayments}</div>
                    <div className="stat-label">Total Payments</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid #f39c12' }}>
                    <div className="stat-value" style={{ color: '#f39c12' }}>{pendingPayments}</div>
                    <div className="stat-label">Pending</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid #27ae60' }}>
                    <div className="stat-value" style={{ color: '#27ae60' }}>{successPayments}</div>
                    <div className="stat-label">Success</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid #e74c3c' }}>
                    <div className="stat-value" style={{ color: '#e74c3c' }}>{failedPayments}</div>
                    <div className="stat-label">Failed</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{totalRevenue.toLocaleString()} Ks</div>
                    <div className="stat-label">Total Revenue</div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <input
                    type="text"
                    placeholder="Search by ID, order ID, transaction ID..."
                    className="form-control"
                    style={{ maxWidth: '300px', borderRadius: '30px', padding: '10px 18px', border: '1px solid rgba(212,165,116,0.3)' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{ padding: '8px 16px', borderRadius: '30px', border: '1px solid #D4A574', background: 'white', cursor: 'pointer' }}
                >
                    <option value="all">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="PENDING_VERIFICATION">Pending Verification</option>
                    <option value="SUCCESS">Success</option>
                    <option value="FAILED">Failed</option>
                </select>
            </div>

            <div className="recent-orders">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Order ID</th>
                            <th>Amount</th>
                            <th>Method</th>
                            <th>Transaction ID</th>
                            <th>Proof Image</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPayments.length === 0 ? (
                            <tr>
                                <td colSpan="9" className="text-center py-4">
                                    <i className="fas fa-credit-card" style={{ color: '#A89F94', marginRight: '8px' }}></i>
                                    No payments found
                                </td>
                            </tr>
                        ) : (
                            filteredPayments.map(payment => (
                                <tr key={payment.id}>
                                    <td>#{payment.id}</td>
                                    <td style={{ fontWeight: '500' }}>#{getOrderId(payment)}</td>
                                    <td>{payment.amount?.toLocaleString()} Ks</td>
                                    <td>{payment.method || 'Bank Transfer'}</td>
                                    <td><code style={{ fontSize: '0.7rem' }}>{payment.transactionId || '-'}</code></td>
                                    <td>
                                        {payment.proofImage ? (
                                            <img
                                                src={getImageUrl(payment.proofImage)}
                                                alt="Payment Slip"
                                                style={{
                                                    width: '45px',
                                                    height: '45px',
                                                    objectFit: 'cover',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer',
                                                    border: '1px solid #D4A574'
                                                }}
                                                onClick={() => setSelectedImage(getImageUrl(payment.proofImage))}
                                                onError={(e) => {
                                                    e.target.src = 'https://via.placeholder.com/45?text=No+Image';
                                                }}
                                            />
                                        ) : (
                                            <span style={{ color: '#A89F94', fontSize: '0.65rem' }}>No upload</span>
                                        )}
                                    </td>
                                    <td>
                                        <span className={`status-badge ${getStatusClass(payment.status)}`}>
                                            {getStatusText(payment.status)}
                                        </span>
                                    </td>
                                    <td style={{ fontSize: '0.75rem', color: '#A89F94' }}>{formatDate(payment.paidAt)}</td>
                                    <td>
                                        {needsAction(payment.status) ? (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    className="btn-approve"
                                                    onClick={() => openApproveModal(payment)}
                                                    style={{ background: '#27ae60', color: 'white', border: 'none', padding: '4px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.7rem' }}
                                                    onMouseEnter={(e) => e.target.style.background = '#219a52'}
                                                    onMouseLeave={(e) => e.target.style.background = '#27ae60'}
                                                >
                                                    <i className="fas fa-check"></i> Approve
                                                </button>
                                                <button
                                                    className="btn-reject"
                                                    onClick={() => openRejectModal(payment)}
                                                    style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '4px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.7rem' }}
                                                    onMouseEnter={(e) => e.target.style.background = '#c0392b'}
                                                    onMouseLeave={(e) => e.target.style.background = '#e74c3c'}
                                                >
                                                    <i className="fas fa-times"></i> Reject
                                                </button>
                                            </div>
                                        ) : (
                                            <span style={{ color: '#A89F94', fontSize: '0.7rem' }}>Processed</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modals - same as before */}
            {selectedImage && (
                <div className="modal-overlay" onClick={() => setSelectedImage(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px', textAlign: 'center' }}>
                        <div className="modal-header">
                            <h3>Payment Slip</h3>
                            <button className="modal-close" onClick={() => setSelectedImage(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <img src={selectedImage} alt="Payment Slip" style={{ width: '100%', borderRadius: '12px' }} />
                        </div>
                        <div className="modal-footer">
                            <button className="btn-reset" onClick={() => setSelectedImage(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {selectedPayment && modalType === 'approve' && (
                <div className="modal-overlay" onClick={closeModals}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
                        <div className="modal-header">
                            <h3>Approve Payment</h3>
                            <button className="modal-close" onClick={closeModals}>×</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Order ID:</strong> #{getOrderId(selectedPayment)}</p>
                            <p><strong>Amount:</strong> {selectedPayment.amount?.toLocaleString()} Ks</p>
                            {selectedPayment.proofImage && (
                                <div style={{ marginBottom: '15px' }}>
                                    <label>Payment Slip:</label>
                                    <div>
                                        <img src={getImageUrl(selectedPayment.proofImage)} alt="Slip" style={{ width: '80px', borderRadius: '8px', cursor: 'pointer' }} onClick={() => setSelectedImage(getImageUrl(selectedPayment.proofImage))} />
                                    </div>
                                </div>
                            )}
                            <div className="form-group">
                                <label>Transaction ID (Optional)</label>
                                <input type="text" className="form-control" value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="e.g., TXN-123456" />
                            </div>
                            <div className="form-group">
                                <label>Admin Note (Optional)</label>
                                <textarea className="form-control" rows="2" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} placeholder="Add a note (optional)" />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-reset" onClick={closeModals}>Cancel</button>
                            <button className="btn-glow" onClick={handleConfirm} style={{ background: '#27ae60' }}>Confirm Approve</button>
                        </div>
                    </div>
                </div>
            )}

            {selectedPayment && modalType === 'reject' && (
                <div className="modal-overlay" onClick={closeModals}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
                        <div className="modal-header">
                            <h3>Reject Payment</h3>
                            <button className="modal-close" onClick={closeModals}>×</button>
                        </div>
                        <div className="modal-body">
                            <p><strong>Order ID:</strong> #{getOrderId(selectedPayment)}</p>
                            <p><strong>Amount:</strong> {selectedPayment.amount?.toLocaleString()} Ks</p>
                            {selectedPayment.proofImage && (
                                <div style={{ marginBottom: '15px' }}>
                                    <label>Payment Slip:</label>
                                    <div>
                                        <img src={getImageUrl(selectedPayment.proofImage)} alt="Slip" style={{ width: '80px', borderRadius: '8px', cursor: 'pointer' }} onClick={() => setSelectedImage(getImageUrl(selectedPayment.proofImage))} />
                                    </div>
                                </div>
                            )}
                            <div className="form-group">
                                <label>Reason for Rejection *</label>
                                <textarea className="form-control" rows="2" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} placeholder="Enter reason for rejection" required />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-reset" onClick={closeModals}>Cancel</button>
                            <button className="btn-delete" onClick={handleConfirm}>Confirm Reject</button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .recent-orders {
                    background: white;
                    border-radius: 20px;
                    border: 1px solid rgba(212, 165, 116, 0.15);
                    overflow: hidden;
                }
                .table { width: 100%; border-collapse: collapse; }
                .table th { text-align: left; padding: 15px 20px; background: #F9F5F0; font-size: 0.75rem; font-weight: 600; color: #A89F94; text-transform: uppercase; letter-spacing: 1px; }
                .table td { padding: 12px 20px; border-bottom: 1px solid rgba(212, 165, 116, 0.05); vertical-align: middle; }
                .stats-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 20px; margin-bottom: 24px; }
                .stat-card { background: white; border-radius: 20px; padding: 20px; text-align: center; border: 1px solid rgba(212, 165, 116, 0.15); }
                .stat-value { font-size: 1.6rem; font-weight: 600; color: #2D2A24; }
                .stat-label { font-size: 0.7rem; color: #A89F94; text-transform: uppercase; }
                .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
                .modal-content { background: white; border-radius: 28px; width: 90%; max-width: 450px; max-height: 90vh; overflow-y: auto; }
                .btn-reset { background: transparent; border: 1px solid #D4A574; padding: 8px 20px; border-radius: 40px; cursor: pointer; }
                .btn-glow { background: #2D2A24; color: white; border: none; padding: 8px 24px; border-radius: 40px; cursor: pointer; }
                .btn-glow:hover { background: #27ae60; }
                .btn-delete { background: #e74c3c; color: white; border: none; padding: 8px 24px; border-radius: 40px; cursor: pointer; }
                @media (max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .table { min-width: 900px; } .recent-orders { overflow-x: auto; } }
            `}</style>
        </div>
    );
}

export default AdminPayments;