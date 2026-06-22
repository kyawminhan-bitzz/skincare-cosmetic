// src/pages/admin/AdminOrders.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchOrders,
    updateOrderStatus,
    deleteOrder,
    fetchOrderStats
} from '../../app/slice/orderSlice';
import toast from 'react-hot-toast';

function AdminOrders() {
    const dispatch = useDispatch();
    const { orders, stats, loading } = useSelector(state => state.orders);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [localOrders, setLocalOrders] = useState([]);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    useEffect(() => {
        dispatch(fetchOrders());
        dispatch(fetchOrderStats());
    }, [dispatch]);

    // Sync local orders when Redux updates
    useEffect(() => {
        if (orders) {
            setLocalOrders(orders);
        }
    }, [orders]);

    //  Get customer name from order object
    const getCustomerName = (order) => {
        // Try multiple possible field names
        if (order.customerName) return order.customerName;
        if (order.customer_name) return order.customer_name;
        if (order.user?.name) return order.user.name;
        return 'Guest';
    };

    //  Get customer email from order object
    const getCustomerEmail = (order) => {
        if (order.customerEmail) return order.customerEmail;
        if (order.customer_email) return order.customer_email;
        if (order.user?.email) return order.user.email;
        return '-';
    };

    // Filter orders
    const filteredOrders = (localOrders || []).filter(order => {
        const matchesSearch =
            (order.id?.toString() || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            getCustomerName(order).toLowerCase().includes(searchTerm.toLowerCase()) ||
            getCustomerEmail(order).toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    // Stats
    const totalOrders = localOrders?.length || 0;
    const totalRevenue = localOrders?.reduce((sum, o) => sum + (o.totalPrice || 0), 0) || 0;
    const pendingOrders = localOrders?.filter(o => o.status === 'PENDING').length || 0;
    const shippedOrders = localOrders?.filter(o => o.status === 'SHIPPED').length || 0;
    const deliveredOrders = localOrders?.filter(o => o.status === 'DELIVERED').length || 0;
    const cancelledOrders = localOrders?.filter(o => o.status === 'CANCELLED').length || 0;

    const getStatusClass = (status) => {
        const statusMap = {
            'PENDING': 'status-pending',
            'PAID': 'status-paid',
            'PROCESSING': 'status-processing',
            'CONFIRMED': 'status-paid',
            'SHIPPED': 'status-shipped',
            'DELIVERED': 'status-delivered',
            'CANCELLED': 'status-cancelled'
        };
        return statusMap[status] || 'status-pending';
    };

    const getStatusBadgeText = (status) => {
        const statusMap = {
            'PENDING': 'Pending',
            'PAID': 'Paid',
            'PROCESSING': 'Processing',
            'CONFIRMED': 'Confirmed',
            'SHIPPED': 'Shipped',
            'DELIVERED': 'Delivered',
            'CANCELLED': 'Cancelled'
        };
        return statusMap[status] || status;
    };

    // Update status
    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            await dispatch(updateOrderStatus({ id: orderId, status: newStatus })).unwrap();
            toast.success(`Order #${orderId} status updated to ${newStatus}! 📦`);
            setSelectedOrder(null);
            // Update local state
            setLocalOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            dispatch(fetchOrderStats());
        } catch (error) {
            toast.error('Failed to update order status');
        }
    };

    // Delete order
    const handleDeleteOrder = async (orderId) => {
        setDeleteConfirm(null);
        try {
            await dispatch(deleteOrder(orderId)).unwrap();
            toast.success(`Order #${orderId} deleted! 🗑️`);
            setLocalOrders(prev => prev.filter(o => o.id !== orderId));
            dispatch(fetchOrderStats());
        } catch (error) {
            toast.error('Failed to delete order');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading && localOrders.length === 0) {
        return <div className="text-center py-5">Loading orders...</div>;
    }

    return (
        <div>
            <div className="section-header">
                <h3>Orders Management</h3>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid #D4A574', background: 'white' }}
                >
                    <option value="all">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="PAID">Paid</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
            </div>

            {/* Stats */}
            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card"><div className="stat-value">{totalOrders}</div><div className="stat-label">Total Orders</div></div>
                <div className="stat-card"><div className="stat-value">{totalRevenue.toLocaleString()} Ks</div><div className="stat-label">Total Revenue</div></div>
                <div className="stat-card"><div className="stat-value">{pendingOrders}</div><div className="stat-label">Pending</div></div>
                <div className="stat-card"><div className="stat-value">{shippedOrders}</div><div className="stat-label">Shipped</div></div>
                <div className="stat-card"><div className="stat-value">{deliveredOrders}</div><div className="stat-label">Delivered</div></div>
                <div className="stat-card"><div className="stat-value">{cancelledOrders}</div><div className="stat-label">Cancelled</div></div>
            </div>

            {/* Search */}
            <div style={{ marginBottom: '20px' }}>
                <input
                    type="text"
                    placeholder="Search by order ID, customer name or email..."
                    className="form-control"
                    style={{ maxWidth: '350px', borderRadius: '30px', padding: '10px 18px' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Orders Table */}
            <div className="recent-orders">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Email</th>
                            <th>Date</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.length === 0 ? (
                            <tr><td colSpan="8" className="text-center py-4">No orders found</td></tr>
                        ) : (
                            filteredOrders.map(order => (
                                <tr key={order.id}>
                                    <td style={{ fontWeight: '500' }}>#{order.id}</td>
                                    <td>{getCustomerName(order)}</td>
                                    <td>{getCustomerEmail(order)}</td>
                                    <td style={{ fontSize: '0.8rem' }}>{formatDate(order.createdAt)}</td>
                                    <td>{order.orderItems?.length || 0}</td>
                                    <td style={{ fontWeight: '500' }}>{order.totalPrice?.toLocaleString()} Ks</td>
                                    <td>
                                        <span className={`status-badge ${getStatusClass(order.status)}`}>
                                            {getStatusBadgeText(order.status)}
                                        </span>
                                    </td>
                                    <td>
                                        {selectedOrder === order.id ? (
                                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                <button className="btn-status" onClick={() => handleUpdateStatus(order.id, 'CONFIRMED')} style={{ background: '#27ae60', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '15px', cursor: 'pointer' }}>Confirm</button>
                                                <button className="btn-status" onClick={() => handleUpdateStatus(order.id, 'SHIPPED')} style={{ background: '#3498db', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '15px', cursor: 'pointer' }}>Ship</button>
                                                <button className="btn-status" onClick={() => handleUpdateStatus(order.id, 'DELIVERED')} style={{ background: '#2ecc71', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '15px', cursor: 'pointer' }}>Deliver</button>
                                                <button className="btn-status" onClick={() => handleUpdateStatus(order.id, 'CANCELLED')} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '15px', cursor: 'pointer' }}>Cancel</button>
                                                <button className="btn-cancel" onClick={() => setSelectedOrder(null)} style={{ background: '#A89F94', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '15px', cursor: 'pointer' }}>Close</button>
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button className="btn-edit" onClick={() => setSelectedOrder(order.id)}>Update Status</button>
                                                {deleteConfirm === order.id ? (
                                                    <div style={{ display: 'flex', gap: '4px' }}>
                                                        <button className="btn-confirm" onClick={() => handleDeleteOrder(order.id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '15px', cursor: 'pointer' }}>Confirm</button>
                                                        <button className="btn-cancel" onClick={() => setDeleteConfirm(null)} style={{ background: '#A89F94', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '15px', cursor: 'pointer' }}>No</button>
                                                    </div>
                                                ) : (
                                                    <button className="btn-delete" onClick={() => setDeleteConfirm(order.id)}>Delete</button>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <style>{`
                .recent-orders { background: white; border-radius: 20px; border: 1px solid rgba(212,165,116,0.15); overflow: hidden; }
                .table { width: 100%; border-collapse: collapse; }
                .table th { text-align: left; padding: 15px 20px; background: #F9F5F0; font-size: 0.75rem; font-weight: 600; color: #A89F94; text-transform: uppercase; }
                .table td { padding: 12px 20px; border-bottom: 1px solid rgba(212,165,116,0.05); vertical-align: middle; }
                .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
                .section-header h3 { font-family: 'Cormorant Garamond', serif; font-size: 1.3rem; margin: 0; }
                .stats-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 15px; margin-bottom: 24px; }
                .stat-card { background: white; border-radius: 16px; padding: 15px; text-align: center; border: 1px solid rgba(212,165,116,0.15); }
                .stat-value { font-size: 1.4rem; font-weight: 600; color: #2D2A24; }
                .stat-label { font-size: 0.65rem; color: #A89F94; text-transform: uppercase; }
                .btn-edit { background: #2D2A24; color: white; border: none; padding: 4px 12px; border-radius: 20px; font-size: 0.7rem; cursor: pointer; }
                .btn-edit:hover { background: #D4A574; }
                .btn-delete { background: transparent; color: #e74c3c; border: 1px solid #e74c3c; padding: 4px 12px; border-radius: 20px; font-size: 0.7rem; cursor: pointer; }
                .btn-delete:hover { background: #e74c3c; color: white; }
                @media (max-width: 1200px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
                @media (max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .table { min-width: 900px; } .recent-orders { overflow-x: auto; } }
            `}</style>
        </div>
    );
}

export default AdminOrders;