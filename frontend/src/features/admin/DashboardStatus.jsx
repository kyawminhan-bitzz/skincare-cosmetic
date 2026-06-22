import { useEffect, useRef } from 'react'; 
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../../app/slice/productSlice';
import { fetchUsers } from '../../app/slice/userSlice';
import { fetchOrders, fetchOrderStats } from '../../app/slice/orderSlice';

function DashboardStatus() {
    const dispatch = useDispatch();
    const hasFetched = useRef(false);  // 🔥 ADD THIS
    const { items: products, productsFetched } = useSelector(state => state.products);
    const { users } = useSelector(state => state.users);
    const { orders, stats } = useSelector(state => state.orders);

    // Only fetch once
    useEffect(() => {
        if (!hasFetched.current) {
            hasFetched.current = true;
            if (!productsFetched && products.length === 0) {
                dispatch(fetchProducts());
            }
            if (users.length === 0) {
                dispatch(fetchUsers());
            }
            if (orders.length === 0) {
                dispatch(fetchOrders());
            }
            dispatch(fetchOrderStats());
        }
    }, [dispatch, products.length, productsFetched, users.length, orders.length]);

    const totalProducts = products?.length || 0;
    const totalUsers = users?.length || 0;
    const totalOrders = stats?.totalOrders || orders?.length || 0;
    const totalRevenue = stats?.totalRevenue || 0;

    const dashboardStats = [
        { icon: 'fas fa-box', value: totalProducts, label: 'Total Products', color: '#D4A574' },
        { icon: 'fas fa-shopping-cart', value: totalOrders, label: 'Total Orders', color: '#2D2A24' },
        { icon: 'fas fa-users', value: totalUsers, label: 'Total Users', color: '#D4A574' },
        { icon: 'fas fa-credit-card', value: `${totalRevenue.toLocaleString()} Ks`, label: 'Revenue', color: '#2D2A24' },
    ];

    return (
        <div className="stats-grid">
            {dashboardStats.map((stat, index) => (
                <div className="stat-card" key={index}>
                    <div className="stat-icon">
                        <i className={stat.icon} style={{ color: stat.color }}></i>
                    </div>
                    <div className="stat-value">{stat.value}</div>
                    <div className="stat-label">{stat.label}</div>
                </div>
            ))}
        </div>
    );
}

export default DashboardStatus;