// src/pages/admin/AdminDashboard.jsx
import DashboardStats from '../../features/admin/DashboardStatus';
import DashboardCharts from '../../features/admin/DashboardCharts';
import RecentOrders from '../../features/admin/RecentOrders';
import TopProducts from '../../features/admin/TopProduct';
import AdminSSENotification from '../../features/admin/AdminSSENotification';

function AdminDashboard() {
    return (
        <>
            {/* Header with Notification */}
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '24px'
            }}>
                <div>
                    <p style={{ color: '#A89F94', margin: '5px 0 0' }}>
                        Welcome back! Here's what's happening with your store today.
                    </p>
                </div>
                <AdminSSENotification></AdminSSENotification>
            </div>

            {/* Stats Cards */}
            <DashboardStats />
            
            {/* Charts */}
            <DashboardCharts />
            
            {/* Recent Orders & Top Products */}
            <div className="row" style={{ display: 'flex', gap: '24px', marginTop: '24px' }}>
                <div style={{ flex: 2 }}>
                    <RecentOrders />
                </div>
                <div style={{ flex: 1 }}>
                    <TopProducts />
                </div>
            </div>
        </>
    );
}

export default AdminDashboard;