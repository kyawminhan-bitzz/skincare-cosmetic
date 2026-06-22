import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';

function AdminSidebar() {
    const { user } = useSelector(state => state.auth);

    const menuItems = [
        { path: '/admin', icon: 'fas fa-chart-line', label: 'Dashboard' },
        { path: '/admin/products', icon: 'fas fa-box', label: 'Products' },
        { path: '/admin/orders', icon: 'fas fa-shopping-cart', label: 'Orders' },
        { path: '/admin/payments', icon: 'fas fa-credit-card', label: 'Payments' },
        { path: '/admin/users', icon: 'fas fa-users', label: 'Users' },
        { path: '/admin/categories', icon: 'fas fa-tags', label: 'Categories' },
        { path: '/admin/brands', icon: 'fas fa-building', label: 'Brands' },
        { path: '/admin/skin-types', icon: 'fas fa-droplet', label: 'Skin Types' },
        { path: '/admin/reviews', icon: 'fas fa-star', label: 'Reviews' },
    ];

    return (
        <div className="admin-sidebar">
            <div className="admin-logo">
                LUMIÈRE
                <span>Admin Panel</span>
            </div>
            <nav>
                {menuItems.map(item => (
                    <NavLink 
                        key={item.path} 
                        to={item.path}
                        className={({ isActive }) => isActive ? 'active' : ''}
                    >
                        <i className={item.icon}></i>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="admin-sidebar-footer">
                <div className="admin-user-info">
                    <i className="fas fa-user-circle"></i>
                    <div>
                        <div className="admin-user-name">{user?.name || 'Admin'}</div>
                        <div className="admin-user-role">{user?.role || 'Administrator'}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminSidebar;