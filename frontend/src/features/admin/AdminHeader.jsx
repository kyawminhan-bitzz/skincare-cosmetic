import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { logout } from '../../app/slice/authSlice';
import { Modal } from 'react-bootstrap';

function AdminHeader() {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector(state => state.auth);
    const [showProfileModal, setShowProfileModal] = useState(false);
    
    const pageTitle = location.pathname.split('/').pop() || 'Dashboard';
    const title = pageTitle.charAt(0).toUpperCase() + pageTitle.slice(1);

    const handleLogout = () => {
        setShowProfileModal(false);
        dispatch(logout());
        navigate('/');
    };

    return (
        <>
            <div className="admin-header">
                <h1>{title === 'Admin' ? 'Dashboard' : title}</h1>
                <div className="admin-user">
                    <button 
                        className="admin-user-btn" 
                        onClick={() => setShowProfileModal(true)}
                    >
                        <i className="fas fa-user-circle"></i>
                        <span className="ms-2">{user?.name || 'Admin'}</span>
                    </button>
                </div>
            </div>

            {/* Admin Profile Modal */}
            <Modal show={showProfileModal} onHide={() => setShowProfileModal(false)} centered className="luxury-modal">
                <Modal.Header closeButton className="border-0">
                    <Modal.Title className="w-100 text-center">
                        <div className="luxury-icon">
                            <i className="fas fa-user-circle"></i>
                        </div>
                        <h2 className="luxury-title">Admin Profile</h2>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="text-center mb-4">
                        <div className="profile-avatar mb-3">
                            <i className="fas fa-user-circle fa-4x" style={{ color: '#D4A574' }}></i>
                        </div>
                        <h4>{user?.name}</h4>
                        <p className="text-muted">{user?.email}</p>
                        <span className="badge bg-warning">{user?.role}</span>
                    </div>

                    <hr />

                    <div className="profile-info">
                        <div className="info-row">
                            <span className="info-label">Name:</span>
                            <span className="info-value">{user?.name}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Email:</span>
                            <span className="info-value">{user?.email}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Role:</span>
                            <span className="info-value">{user?.role}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Admin Since:</span>
                            <span className="info-value">{new Date().toLocaleDateString()}</span>
                        </div>
                    </div>

                    <hr />

                    <div className="d-grid gap-2">
                        <button 
                            className="btn-outline-glow"
                            onClick={() => setShowProfileModal(false)}
                        >
                            <i className="fas fa-times me-2"></i> Close
                        </button>
                        <button 
                            className="btn-delete"
                            onClick={handleLogout}
                            style={{ background: '#e74c3c', color: 'white', border: 'none' }}
                        >
                            <i className="fas fa-sign-out-alt me-2"></i> Logout
                        </button>
                    </div>
                </Modal.Body>
            </Modal>
        </>
    );
}

export default AdminHeader;