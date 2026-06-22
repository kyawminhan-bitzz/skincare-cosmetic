import { useEffect, useRef } from 'react';  
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchOrders } from '../../app/slice/orderSlice';

function RecentOrders() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const hasFetched = useRef(false);  
    const { orders, loading } = useSelector(state => state.orders);

    // Only fetch once
    useEffect(() => {
        if (!hasFetched.current && orders.length === 0) {
            hasFetched.current = true;
            dispatch(fetchOrders());
        }
    }, [dispatch, orders.length]);

    const getStatusClass = (status) => {
        const statusMap = {
            'PENDING': 'status-pending',
            'PAID': 'status-paid',
            'PROCESSING': 'status-processing',
            'SHIPPED': 'status-shipped',
            'DELIVERED': 'status-delivered',
            'CANCELLED': 'status-cancelled'
        };
        return statusMap[status] || 'status-pending';
    };

    const getStatusText = (status) => {
        const statusMap = {
            'PENDING': 'Pending',
            'PAID': 'Paid',
            'PROCESSING': 'Processing',
            'SHIPPED': 'Shipped',
            'DELIVERED': 'Delivered',
            'CANCELLED': 'Cancelled'
        };
        return statusMap[status] || status;
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const recentOrders = orders?.slice(0, 5) || [];

    if (loading && orders.length === 0) {
        return (
            <div className="recent-orders">
                <div className="section-header">
                    <h3>Recent Orders</h3>
                </div>
                <div className="text-center py-4">Loading orders...</div>
            </div>
        );
    }

    return (
        <div className="recent-orders">
            <div className="section-header">
                <h3>Recent Orders</h3>
                <button className="btn-edit" onClick={() => navigate('/admin/orders')}>View All</button>
            </div>
            <table className="table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {recentOrders.length === 0 ? (
                        <tr>
                            <td colSpan="5" className="text-center py-4">No orders found</td>
                        </tr>
                    ) : (
                        recentOrders.map(order => (
                            <tr key={order.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/orders/${order.id}`)}>
                                <td>#{order.id}</td>
                                <td>{order.user?.name || 'Guest'}</td>
                                <td>{formatDate(order.createdAt)}</td>
                                <td>{order.totalPrice?.toLocaleString()} Ks</td>
                                <td><span className={`status-badge ${getStatusClass(order.status)}`}>{getStatusText(order.status)}</span></td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default RecentOrders;