import { Modal } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect } from 'react';
import { closeProfileModal } from '../../app/slice/uiSlice';
import { useNavigate } from 'react-router-dom';
import SkinTypeModal from './SkinTypeModal';
import { suggestionsApi } from '../../api/suggestions';
import toast from 'react-hot-toast';

function ProfileModal({ show, onClose, onSkinTypeUpdate }) {  
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector(state => state.auth);
    const [userSkinType, setUserSkinType] = useState(null);
    const [showSkinTypeModal, setShowSkinTypeModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (show) {
            fetchUserSkinType();
        }
    }, [show]);

    const fetchUserSkinType = async () => {
        setLoading(true);
        try {
            const response = await suggestionsApi.getMySkinType();
            if (response.data.hasSkinType) {
                setUserSkinType(response.data.skinTypeName);
            } else {
                setUserSkinType(null);
            }
        } catch (error) {
            console.error('Failed to fetch skin type:', error);
            setUserSkinType(null);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        onClose();
        window.location.replace('/');
    };

    const handleClose = () => {
        onClose();
    };

    const handleMyOrders = () => {
        onClose();
        navigate('/account/orders');
    };

    // Notify parent to refresh suggestions
    const handleSkinTypeUpdated = async () => {
        setUpdating(true);
        await fetchUserSkinType();
        setUpdating(false);
        setShowSkinTypeModal(false);
        
        // Call parent callback to refresh suggestions
        if (onSkinTypeUpdate) {
            onSkinTypeUpdate();
        }
        
        toast.success('Skin type updated successfully!', {
            icon: '✨',
            duration: 2000,
        });
    };

    return (
        <>
            <Modal show={show} onHide={handleClose} centered className="luxury-modal">
                {/* Modal content same as before */}
                <Modal.Header closeButton className="border-0">
                    <Modal.Title className="w-100 text-center">
                        <div className="luxury-icon">
                            <i className="fas fa-user-circle"></i>
                        </div>
                        <h2 className="luxury-title">My Profile</h2>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="text-center mb-4">
                        <div className="profile-avatar mb-3">
                            <i className="fas fa-user-circle fa-4x" style={{ color: '#D4A574' }}></i>
                        </div>
                        <h4>{user?.name}</h4>
                        <p className="text-muted">{user?.email}</p>
                        <span className={`badge ${user?.role === 'ADMIN' ? 'bg-warning' : 'bg-secondary'}`}>
                            {user?.role}
                        </span>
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
                            <span className="info-label">Skin Type:</span>
                            <span className="info-value">
                                {loading ? (
                                    <span className="text-muted">
                                        <i className="fas fa-spinner fa-spin me-1"></i> Loading...
                                    </span>
                                ) : (
                                    <>
                                        {updating ? (
                                            <span className="text-muted">
                                                <i className="fas fa-spinner fa-spin me-1"></i> Updating...
                                            </span>
                                        ) : (
                                            <>
                                                {userSkinType || (
                                                    <span className="text-muted">Not set</span>
                                                )}
                                                <button 
                                                    className="edit-skin-btn" 
                                                    onClick={() => setShowSkinTypeModal(true)}
                                                    style={{ 
                                                        marginLeft: '8px', 
                                                        background: 'none', 
                                                        border: 'none', 
                                                        color: '#D4A574', 
                                                        cursor: 'pointer',
                                                        fontSize: '0.8rem'
                                                    }}
                                                    title="Update skin type"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                            </>
                                        )}
                                    </>
                                )}
                            </span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Member Since:</span>
                            <span className="info-value">{new Date().toLocaleDateString()}</span>
                        </div>
                    </div>

                    <hr />

                    <div className="d-grid gap-2">
                        {user?.role !== 'ADMIN' && (
                            <button className="btn-outline-glow" onClick={handleMyOrders}>
                                <i className="fas fa-shopping-bag me-2"></i> My Orders
                            </button>
                        )}

                        {user?.role === 'ADMIN' && (
                            <button className="btn-glow" onClick={() => {
                                handleClose();
                                navigate('/admin');
                            }}>
                                <i className="fas fa-cog me-2"></i> Go to Admin Panel
                            </button>
                        )}

                        <button className="btn-outline-glow" onClick={() => {
                            onClose();
                            navigate('/profile');
                        }}>
                            <i className="fas fa-user-edit me-2"></i> Edit Profile
                        </button>

                        <button className="btn-outline-glow" onClick={() => { onClose(); navigate('/wishlist'); }}>
                            <i className="fas fa-heart me-2"></i> My Wishlist
                        </button>

                        <button className="btn-outline-glow" onClick={handleClose}>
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

            <SkinTypeModal 
                show={showSkinTypeModal}
                onClose={() => setShowSkinTypeModal(false)}
                onComplete={handleSkinTypeUpdated}
            />
        </>
    );
}

export default ProfileModal;