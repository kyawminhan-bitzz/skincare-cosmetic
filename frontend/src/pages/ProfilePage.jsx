import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { updateUserProfile, changePassword, getUserProfile } from '../app/slice/userSlice';
import { clearUserMessage } from '../app/slice/userSlice';

function ProfilePage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector(state => state.auth);
    const { profile, loading, message, error } = useSelector(state => state.users);
    
    const [activeTab, setActiveTab] = useState('profile');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    });
    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordError, setPasswordError] = useState('');
    const [updateMessage, setUpdateMessage] = useState('');

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        
        dispatch(getUserProfile());
    }, [dispatch, user, navigate]);

    useEffect(() => {
        if (profile) {
            setFormData({
                name: profile.name || '',
                email: profile.email || '',
                phone: profile.phone || '',
                address: profile.address || ''
            });
        } else if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                address: user.address || ''
            });
        }
    }, [profile, user]);

    useEffect(() => {
        if (message) {
            setUpdateMessage(message);
            setTimeout(() => {
                setUpdateMessage('');
                dispatch(clearUserMessage());
            }, 3000);
        }
    }, [message, dispatch]);

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
        setPasswordError('');
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        const result = await dispatch(updateUserProfile(formData));
        if (result.payload) {
            // Update local storage
            const updatedUser = { ...user, name: formData.name, email: formData.email };
            localStorage.setItem('user', JSON.stringify(updatedUser));
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }
        
        if (passwordData.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            return;
        }
        
        const result = await dispatch(changePassword({
            oldPassword: passwordData.oldPassword,
            newPassword: passwordData.newPassword
        }));
        
        if (result.payload) {
            setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading && !profile) {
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
                    {/* Sidebar */}
                    <div className="col-md-4">
                        <div className="profile-sidebar">
                            <div className="text-center">
                                <div className="profile-avatar">
                                    <i className="fas fa-user-circle fa-4x" style={{ color: '#D4A574' }}></i>
                                </div>
                                <h4 className="mt-2">{user?.name}</h4>
                                <p className="text-muted">{user?.email}</p>
                                <span className={`badge ${user?.role === 'ADMIN' ? 'bg-warning' : 'bg-secondary'}`}>
                                    {user?.role}
                                </span>
                            </div>
                            <hr />
                            <div className="profile-menu">
                                <button 
                                    className={`menu-item ${activeTab === 'profile' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('profile')}
                                >
                                    <i className="fas fa-user me-2"></i> Profile Information
                                </button>
                                <button 
                                    className={`menu-item ${activeTab === 'password' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('password')}
                                >
                                    <i className="fas fa-key me-2"></i> Change Password
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="col-md-8">
                        {updateMessage && (
                            <div className="alert alert-success mb-3">
                                {updateMessage}
                            </div>
                        )}
                        {error && (
                            <div className="alert alert-danger mb-3">
                                {error}
                            </div>
                        )}

                        {/* Profile Information Tab */}
                        {activeTab === 'profile' && (
                            <div className="profile-card">
                                <h3 className="mb-4">Profile Information</h3>
                                <form onSubmit={handleProfileSubmit}>
                                    <div className="form-group mb-3">
                                        <label>Full Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            className="form-control"
                                            value={formData.name}
                                            onChange={handleProfileChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label>Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            className="form-control"
                                            value={formData.email}
                                            onChange={handleProfileChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label>Phone Number</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            className="form-control"
                                            value={formData.phone}
                                            onChange={handleProfileChange}
                                            placeholder="Enter your phone number"
                                        />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label>Address</label>
                                        <textarea
                                            name="address"
                                            className="form-control"
                                            rows="3"
                                            value={formData.address}
                                            onChange={handleProfileChange}
                                            placeholder="Enter your address"
                                        />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label>Member Since</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formatDate(user?.createdAt)}
                                            disabled
                                        />
                                    </div>
                                    <button type="submit" className="btn-glow" disabled={loading}>
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* Change Password Tab */}
                        {activeTab === 'password' && (
                            <div className="profile-card">
                                <h3 className="mb-4">Change Password</h3>
                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="form-group mb-3">
                                        <label>Current Password</label>
                                        <input
                                            type="password"
                                            name="oldPassword"
                                            className="form-control"
                                            value={passwordData.oldPassword}
                                            onChange={handlePasswordChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label>New Password</label>
                                        <input
                                            type="password"
                                            name="newPassword"
                                            className="form-control"
                                            value={passwordData.newPassword}
                                            onChange={handlePasswordChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group mb-3">
                                        <label>Confirm New Password</label>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            className="form-control"
                                            value={passwordData.confirmPassword}
                                            onChange={handlePasswordChange}
                                            required
                                        />
                                    </div>
                                    {passwordError && (
                                        <div className="alert alert-danger mb-3">{passwordError}</div>
                                    )}
                                    <button type="submit" className="btn-glow" disabled={loading}>
                                        {loading ? 'Updating...' : 'Update Password'}
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .profile-sidebar {
                    background: white;
                    border-radius: 20px;
                    padding: 30px;
                    border: 1px solid rgba(212, 165, 116, 0.15);
                    position: sticky;
                    top: 100px;
                }
                .profile-avatar i {
                    font-size: 4rem;
                    color: #D4A574;
                }
                .profile-menu {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                }
                .menu-item {
                    background: none;
                    border: none;
                    padding: 12px 15px;
                    text-align: left;
                    border-radius: 12px;
                    cursor: pointer;
                    transition: all 0.3s;
                    color: #2D2A24;
                }
                .menu-item:hover {
                    background: #F9F5F0;
                }
                .menu-item.active {
                    background: #D4A574;
                    color: white;
                }
                .profile-card {
                    background: white;
                    border-radius: 20px;
                    padding: 30px;
                    border: 1px solid rgba(212, 165, 116, 0.15);
                }
                .alert-success {
                    background: #d4edda;
                    color: #155724;
                    padding: 12px 16px;
                    border-radius: 12px;
                }
                .alert-danger {
                    background: #f8d7da;
                    color: #721c24;
                    padding: 12px 16px;
                    border-radius: 12px;
                }
            `}</style>
        </div>
    );
}

export default ProfilePage;