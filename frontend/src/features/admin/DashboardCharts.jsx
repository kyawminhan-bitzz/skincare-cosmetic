import { useEffect, useState, useRef } from 'react';  
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders } from '../../app/slice/orderSlice';
import { fetchProducts } from '../../app/slice/productSlice';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    AreaChart, Area
} from 'recharts';

function DashboardCharts() {
    const dispatch = useDispatch();
    const { orders } = useSelector(state => state.orders);
    const { items: products, productsFetched } = useSelector(state => state.products);
    const hasFetched = useRef(false);  //  fix infinite loop
    const [monthlyData, setMonthlyData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);

    //Use hasFetched ref to prevent multiple fetches
    useEffect(() => {
        if (!hasFetched.current) {
            hasFetched.current = true;
            if (orders.length === 0) {
                dispatch(fetchOrders());
            }
            if (!productsFetched && products.length === 0) {
                dispatch(fetchProducts());
            }
        }
    }, [dispatch, orders.length, products.length, productsFetched]);

    // Process monthly order data
    useEffect(() => {
        if (orders.length > 0) {
            processMonthlyData();
        }
    }, [orders]);

    // Process category data
    useEffect(() => {
        if (products.length > 0) {
            processCategoryData();
        }
    }, [products]);

    const processMonthlyData = () => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthlyStats = months.map(month => ({ name: month, orders: 0, revenue: 0 }));

        orders.forEach(order => {
            if (order.createdAt) {
                const date = new Date(order.createdAt);
                const monthIndex = date.getMonth();
                if (monthlyStats[monthIndex]) {
                    monthlyStats[monthIndex].orders += 1;
                    monthlyStats[monthIndex].revenue += order.totalPrice || 0;
                }
            }
        });

        setMonthlyData(monthlyStats);
    };

    const processCategoryData = () => {
        const categoryMap = new Map();
        
        products.forEach(product => {
            const categoryName = product.categories?.[0]?.name || 'Uncategorized';
            categoryMap.set(categoryName, (categoryMap.get(categoryName) || 0) + 1);
        });

        const COLORS = ['#D4A574', '#2D2A24', '#A89F94', '#C49A6C', '#8B7355', '#B8860B'];
        const data = Array.from(categoryMap.entries()).map(([name, value], index) => ({
            name,
            value,
            color: COLORS[index % COLORS.length]
        }));

        setCategoryData(data);
    };

    // Calculate total stats
    const totalOrders = orders?.length || 0;
    const totalRevenue = orders?.reduce((sum, o) => sum + (o.totalPrice || 0), 0) || 0;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return (
        <div className="dashboard-charts">
            {/* Stats Summary Cards */}
            <div className="stats-row" style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
                <div className="stat-mini-card" style={{ background: 'linear-gradient(135deg, #D4A574 0%, #C49A6C 100%)' }}>
                    <div className="stat-mini-value">{totalOrders}</div>
                    <div className="stat-mini-label">Total Orders</div>
                    <i className="fas fa-shopping-cart stat-mini-icon"></i>
                </div>
                <div className="stat-mini-card" style={{ background: 'linear-gradient(135deg, #2D2A24 0%, #4A453C 100%)' }}>
                    <div className="stat-mini-value">{totalRevenue.toLocaleString()} Ks</div>
                    <div className="stat-mini-label">Total Revenue</div>
                    <i className="fas fa-dollar-sign stat-mini-icon"></i>
                </div>
                <div className="stat-mini-card" style={{ background: 'linear-gradient(135deg, #A89F94 0%, #8B8578 100%)' }}>
                    <div className="stat-mini-value">{Math.round(avgOrderValue).toLocaleString()} Ks</div>
                    <div className="stat-mini-label">Avg Order Value</div>
                    <i className="fas fa-chart-line stat-mini-icon"></i>
                </div>
                <div className="stat-mini-card" style={{ background: 'linear-gradient(135deg, #B8860B 0%, #9A7209 100%)' }}>
                    <div className="stat-mini-value">{products?.length || 0}</div>
                    <div className="stat-mini-label">Products</div>
                    <i className="fas fa-box stat-mini-icon"></i>
                </div>
            </div>

            {/* Charts Row */}
            <div className="charts-row" style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                {/* Line Chart - Monthly Orders */}
                <div className="chart-card" style={{ flex: 2, minWidth: '300px' }}>
                    <div className="chart-header">
                        <h4>Monthly Orders Trend</h4>
                        <p className="chart-subtitle">Order volume over time</p>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                            <XAxis dataKey="name" stroke="#A89F94" />
                            <YAxis stroke="#A89F94" />
                            <Tooltip 
                                contentStyle={{ backgroundColor: 'white', borderRadius: '10px', border: '1px solid #D4A574' }}
                                formatter={(value) => [`${value} orders`, 'Orders']}
                            />
                            <Legend />
                            <Line 
                                type="monotone" 
                                dataKey="orders" 
                                stroke="#D4A574" 
                                strokeWidth={3}
                                dot={{ fill: '#D4A574', r: 5 }}
                                activeDot={{ r: 8 }}
                                name="Orders"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Area Chart - Revenue Trend */}
                <div className="chart-card" style={{ flex: 2, minWidth: '300px' }}>
                    <div className="chart-header">
                        <h4>Revenue Trend</h4>
                        <p className="chart-subtitle">Revenue over time (Ks)</p>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                            <XAxis dataKey="name" stroke="#A89F94" />
                            <YAxis stroke="#A89F94" />
                            <Tooltip 
                                contentStyle={{ backgroundColor: 'white', borderRadius: '10px', border: '1px solid #D4A574' }}
                                formatter={(value) => [`${value.toLocaleString()} Ks`, 'Revenue']}
                            />
                            <Legend />
                            <Area 
                                type="monotone" 
                                dataKey="revenue" 
                                stroke="#2D2A24" 
                                fill="#D4A574" 
                                fillOpacity={0.2}
                                name="Revenue"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Second Row */}
            <div className="charts-row" style={{ display: 'flex', gap: '24px', marginTop: '24px', flexWrap: 'wrap' }}>
                {/* Bar Chart */}
                <div className="chart-card" style={{ flex: 1, minWidth: '300px' }}>
                    <div className="chart-header">
                        <h4>Monthly Revenue</h4>
                        <p className="chart-subtitle">Revenue by month (Ks)</p>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                            <XAxis dataKey="name" stroke="#A89F94" />
                            <YAxis stroke="#A89F94" />
                            <Tooltip 
                                contentStyle={{ backgroundColor: 'white', borderRadius: '10px', border: '1px solid #D4A574' }}
                                formatter={(value) => [`${value.toLocaleString()} Ks`, 'Revenue']}
                            />
                            <Legend />
                            <Bar dataKey="revenue" fill="#D4A574" radius={[8, 8, 0, 0]} name="Revenue" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Pie Chart - Category Distribution */}
                <div className="chart-card" style={{ flex: 1, minWidth: '300px' }}>
                    <div className="chart-header">
                        <h4>Products by Category</h4>
                        <p className="chart-subtitle">Distribution across categories</p>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={categoryData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                labelLine={false}
                            >
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ backgroundColor: 'white', borderRadius: '10px', border: '1px solid #D4A574' }}
                                formatter={(value, name) => [`${value} products`, name]}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}

export default DashboardCharts;