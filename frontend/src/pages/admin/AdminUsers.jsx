import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    updateUserRole,
    updateUserStatus
} from '../../app/slice/userSlice';
import toast from 'react-hot-toast';

function AdminUsers() {
    const dispatch = useDispatch();
    const { users, loading, fetched: usersFetched } = useSelector(state => state.users);  // 🔥 ADD fetched flag
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    // REMOVE localUsers - use Redux state directly
    // const [localUsers, setLocalUsers] = useState([]);
    const [newUser, setNewUser] = useState({
        name: '',
        email: '',
        role: 'USER',
        password: '',
        confirmPassword: ''
    });
    const [editUserData, setEditUserData] = useState({
        name: '',
        email: '',
        role: 'USER',
        password: ''
    });
    const [errors, setErrors] = useState({});

    //  Only fetch if not already fetched
    useEffect(() => {
        if (!usersFetched) {
            dispatch(fetchUsers());
        }
    }, [dispatch, usersFetched]);



    // Filter directly from Redux state
    const filteredUsers = (users || []).filter(user => {
        const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'all' || user.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    // Stats from Redux state
    const totalUsers = users?.length || 0;
    const totalAdmins = users?.filter(u => u.role === 'ADMIN').length || 0;
    const activeUsers = users?.filter(u => u.status === 'Active').length || 0;
    const totalOrders = users?.reduce((sum, u) => sum + (u.totalOrders || 0), 0) || 0;

    // Validate create form
    const validateCreateForm = () => {
        const newErrors = {};
        if (!newUser.name?.trim()) newErrors.name = 'Name is required';
        if (!newUser.email?.trim()) newErrors.email = 'Email is required';
        if (!newUser.email?.includes('@')) newErrors.email = 'Invalid email format';
        if (!newUser.password) newErrors.password = 'Password is required';
        if (newUser.password && newUser.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        if (newUser.password !== newUser.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Validate edit form
    const validateEditForm = () => {
        const newErrors = {};
        if (!editUserData.name?.trim()) newErrors.name = 'Name is required';
        if (!editUserData.email?.trim()) newErrors.email = 'Email is required';
        if (!editUserData.email?.includes('@')) newErrors.email = 'Invalid email format';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Refresh from backend after add/update/delete
    const refreshData = () => {
        dispatch(fetchUsers());
    };

    // Close modal function
    const closeAddModal = () => {
        setShowAddModal(false);
        setNewUser({ name: '', email: '', role: 'USER', password: '', confirmPassword: '' });
        setErrors({});
    };

    const closeEditModal = () => {
        setShowEditModal(false);
        setEditingUser(null);
        setEditUserData({ name: '', email: '', role: 'USER', password: '' });
        setErrors({});
    };

    const handleAddUser = async () => {
        if (!validateCreateForm()) return;
        try {
            await dispatch(createUser({
                name: newUser.name,
                email: newUser.email,
                password: newUser.password,
                role: newUser.role
            })).unwrap();
            toast.success(`User "${newUser.name}" created! 👤`);
            closeAddModal();
            refreshData();  // 🔥 Refresh from backend
        } catch (error) {
            toast.error('Failed to create user');
        }
    };

    // Handle edit click - open modal
    const handleEditClick = (user) => {
        setEditingUser(user);
        setEditUserData({
            name: user.name,
            email: user.email,
            role: user.role,
            password: ''
        });
        setShowEditModal(true);
        setErrors({});
    };

    // UPDATE USER
    const handleUpdateUser = async () => {
        if (!validateEditForm()) return;
        try {
            const updateData = {
                name: editUserData.name,
                email: editUserData.email,
                role: editUserData.role
            };
            if (editUserData.password && editUserData.password.trim() !== '') {
                updateData.password = editUserData.password;
            }
            await dispatch(updateUser({
                id: editingUser.id,
                userData: updateData
            })).unwrap();
            toast.success(`User "${editUserData.name}" updated! ✏️`);
            closeEditModal();
            refreshData();  //  Refresh from backend
        } catch (error) {
            toast.error('Failed to update user');
        }
    };

    // DELETE USER
    const handleDeleteUser = async (id, userName) => {
        if (window.confirm(`Are you sure you want to delete "${userName}"?`)) {
            try {
                await dispatch(deleteUser(id)).unwrap();
                toast.success(`User "${userName}" deleted! 🗑️`);
                refreshData();  //  Refresh from backend
            } catch (error) {
                toast.error('Failed to delete user');
            }
        }
    };

    // TOGGLE STATUS
    const handleToggleStatus = async (id, currentStatus, userName) => {
        const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
        try {
            await dispatch(updateUserStatus({ id, status: newStatus })).unwrap();
            toast.success(`${userName} is now ${newStatus}`);
            refreshData();  //  Refresh from backend
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    // CHANGE ROLE
    const handleChangeRole = async (id, newRole, userName) => {
        try {
            await dispatch(updateUserRole({ id, role: newRole })).unwrap();
            toast.success(`${userName} is now ${newRole}`);
            refreshData();  //  Refresh from backend
        } catch (error) {
            toast.error('Failed to update role');
        }
    };

    if (loading && users?.length === 0) {
        return <div className="text-center py-5">Loading users...</div>;
    }

    return (
        <div>
            <div className="section-header">
                <h3>Users Management</h3>
                <button className="btn-edit" onClick={() => setShowAddModal(true)}>
                    <i className="fas fa-plus"></i> Add User
                </button>
            </div>

            {/* Stats Summary */}
            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card"><div className="stat-value">{totalUsers}</div><div className="stat-label">Total Users</div></div>
                <div className="stat-card"><div className="stat-value">{totalAdmins}</div><div className="stat-label">Admins</div></div>
                <div className="stat-card"><div className="stat-value">{activeUsers}</div><div className="stat-label">Active Users</div></div>
                <div className="stat-card"><div className="stat-value">{totalOrders}</div><div className="stat-label">Total Orders</div></div>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <input type="text" placeholder="Search by name or email..." className="form-control" style={{ maxWidth: '300px', borderRadius: '30px', padding: '10px 18px' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <select className="status-filter" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ padding: '8px 16px', borderRadius: '30px', border: '1px solid #D4A574', background: 'white' }}>
                    <option value="all">All Roles</option>
                    <option value="USER">User</option>
                    <option value="ADMIN">Admin</option>
                </select>
            </div>

            {/* Users Table */}
            <div className="recent-orders">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Join Date</th>
                            <th>Orders</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.length === 0 ? (
                            <tr><td colSpan="8" className="text-center py-4">No users found</td></tr>
                        ) : (
                            filteredUsers.map(user => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td style={{ fontWeight: '500' }}>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <select 
                                            value={user.role} 
                                            onChange={(e) => handleChangeRole(user.id, e.target.value, user.name)} 
                                            style={{ padding: '4px 8px', borderRadius: '15px', border: '1px solid #D4A574', background: 'white' }}
                                        >
                                            <option value="USER">User</option>
                                            <option value="ADMIN">Admin</option>
                                        </select>
                                    </td>
                                    <td>
                                        <span 
                                            className={`status-badge ${user.status === 'Active' ? 'status-paid' : 'status-pending'}`} 
                                            style={{ cursor: 'pointer' }} 
                                            onClick={() => handleToggleStatus(user.id, user.status, user.name)}
                                        >
                                            {user.status || 'Active'}
                                        </span>
                                    </td>
                                    <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</td>
                                    <td>{user.totalOrders || 0}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="btn-edit" onClick={() => handleEditClick(user)}>Edit</button>
                                            <button 
                                                className="btn-delete" 
                                                onClick={() => handleDeleteUser(user.id, user.name)} 
                                                disabled={user.role === 'ADMIN'} 
                                                style={{ opacity: user.role === 'ADMIN' ? 0.5 : 1 }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add User Modal */}
            {showAddModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '450px' }}>
                        <div className="modal-header">
                            <h3>Add New User</h3>
                            <button className="modal-close" onClick={closeAddModal}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Full Name *</label>
                                <input type="text" className={`form-control ${errors.name ? 'error' : ''}`} value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} autoFocus />
                                {errors.name && <span className="error-text">{errors.name}</span>}
                            </div>
                            <div className="form-group">
                                <label>Email *</label>
                                <input type="email" className={`form-control ${errors.email ? 'error' : ''}`} value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
                                {errors.email && <span className="error-text">{errors.email}</span>}
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <select className="form-control" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                                    <option value="USER">User</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Password *</label>
                                <input type="password" className={`form-control ${errors.password ? 'error' : ''}`} value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
                                {errors.password && <span className="error-text">{errors.password}</span>}
                            </div>
                            <div className="form-group">
                                <label>Confirm Password *</label>
                                <input type="password" className={`form-control ${errors.confirmPassword ? 'error' : ''}`} value={newUser.confirmPassword} onChange={(e) => setNewUser({ ...newUser, confirmPassword: e.target.value })} />
                                {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-reset" onClick={closeAddModal}>Cancel</button>
                            <button type="button" className="btn-glow" onClick={handleAddUser}>Create User</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && editingUser && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '450px' }}>
                        <div className="modal-header">
                            <h3>Edit User</h3>
                            <button className="modal-close" onClick={closeEditModal}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Full Name *</label>
                                <input type="text" className={`form-control ${errors.name ? 'error' : ''}`} value={editUserData.name} onChange={(e) => setEditUserData({ ...editUserData, name: e.target.value })} autoFocus />
                                {errors.name && <span className="error-text">{errors.name}</span>}
                            </div>
                            <div className="form-group">
                                <label>Email *</label>
                                <input type="email" className={`form-control ${errors.email ? 'error' : ''}`} value={editUserData.email} onChange={(e) => setEditUserData({ ...editUserData, email: e.target.value })} />
                                {errors.email && <span className="error-text">{errors.email}</span>}
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <select className="form-control" value={editUserData.role} onChange={(e) => setEditUserData({ ...editUserData, role: e.target.value })}>
                                    <option value="USER">User</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label style={{ color: '#A89F94', fontSize: '0.75rem' }}>Password (leave blank to keep current)</label>
                                <input type="password" className="form-control" placeholder="Enter new password (optional)" value={editUserData.password || ''} onChange={(e) => setEditUserData({ ...editUserData, password: e.target.value })} />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-reset" onClick={closeEditModal}>Cancel</button>
                            <button type="button" className="btn-glow" onClick={handleUpdateUser}>Update User</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminUsers;