import { Modal } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { openRegisterModal, closeLoginModal } from '../../app/slice/uiSlice';
import { login, clearError } from '../../app/slice/authSlice';

function LoginModal({ show, onClose }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error, isAuthenticated, user } = useSelector(state => state.auth);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [localError, setLocalError] = useState('');
    const [resending, setResending] = useState(false);  // For resend verification

    // Clear form when modal closes
    useEffect(() => {
        if (!show) {
            setEmail('');
            setPassword('');
            setLocalError('');
            dispatch(clearError());
        }
    }, [show, dispatch]);

    // Close modal and redirect based on role when login successful
    useEffect(() => {
        if (isAuthenticated && show) {
            onClose();
            setEmail('');
            setPassword('');
            
            toast.success(`✨ Welcome back, ${user?.name}! ✨`, {
                icon: '👑',
                duration: 3000,
                position: 'top-center',
            });
            
            setTimeout(() => {
                if (user?.role === 'ADMIN') {
                    navigate('/admin');
                } else {
                    navigate('/');
                }
            }, 500);
        }
    }, [isAuthenticated, show, onClose, navigate, user]);

    const handleSwitchToRegister = () => {
        dispatch(closeLoginModal());
        dispatch(openRegisterModal());
    };

    // Resend verification email
    const handleResendVerification = async () => {
        if (!email) {
            toast.error('Please enter your email address first');
            return;
        }
        
        setResending(true);
        try {
            const response = await fetch(`http://localhost:8080/auth/resend-verification?email=${encodeURIComponent(email)}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            
            const data = await response.json();
            
            if (response.ok) {
                toast.success('Verification email sent! Please check your inbox.', {
                    icon: '📧',
                    duration: 4000,
                });
            } else {
                toast.error(data || 'Failed to resend verification email');
            }
        } catch (error) {
            toast.error('Network error. Please try again.');
        } finally {
            setResending(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLocalError('');
        dispatch(clearError());
        
        if (!email || !password) {
            setLocalError('Please fill in all fields');
            return;
        }
        
        const result = await dispatch(login({ email, password }));
        
        if (login.rejected.match(result)) {
            const errorMsg = result.payload || 'Invalid email or password';
            
            // Check if error is about email verification
            if (errorMsg.toLowerCase().includes('verify') || errorMsg.toLowerCase().includes('verified')) {
                toast.error((t) => (
                    <div>
                        <p style={{ marginBottom: '8px' }}>📧 Please verify your email first!</p>
                        <button
                            onClick={() => {
                                toast.dismiss(t.id);
                                handleResendVerification();
                            }}
                            style={{
                                background: '#D4A574',
                                border: 'none',
                                padding: '4px 12px',
                                borderRadius: '20px',
                                color: 'white',
                                cursor: 'pointer',
                                fontSize: '0.75rem'
                            }}
                        >
                            Resend Verification Email
                        </button>
                    </div>
                ), {
                    duration: 5000,
                    position: 'top-center',
                    style: {
                        background: '#2D2A24',
                        color: '#f39c12',
                    },
                });
            } else {
                toast.error('Invalid email or password. Please try again.', {
                    icon: '❌',
                    duration: 3000,
                    position: 'top-center',
                    style: {
                        background: '#2D2A24',
                        color: '#e74c3c',
                    },
                });
            }
        }
    };

    const displayError = localError || error;

    return (
        <Modal show={show} onHide={onClose} centered className="luxury-modal">
            <Modal.Header closeButton className="border-0">
                <Modal.Title className="w-100 text-center">
                    <div className="luxury-icon">
                        <i className="fas fa-crown"></i>
                    </div>
                    <h2 className="luxury-title">Welcome Back</h2>
                    <p className="luxury-subtitle">Sign in to your account</p>
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <form onSubmit={handleLogin}>
                    {/* Email Field */}
                    <div className="form-group mb-3">
                        <label className="form-label">
                            <i className="fas fa-envelope"></i> Email Address
                        </label>
                        <div className="input-wrapper">
                            <input 
                                type="email" 
                                className="luxury-input w-100" 
                                placeholder="hello@lumiere.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                                required 
                            />
                            <div className="input-border"></div>
                        </div>
                    </div>
                    
                    {/* Password Field */}
                    <div className="form-group mb-3">
                        <label className="form-label">
                            <i className="fas fa-lock"></i> Password
                        </label>
                        <div className="input-wrapper">
                            <input 
                                type="password" 
                                className="luxury-input w-100" 
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                                required 
                            />
                            <div className="input-border"></div>
                        </div>
                    </div>
                    
                    {/* Error Message */}
                    {displayError && (
                        <div className="error-message text-center mb-3" style={{ color: '#e74c3c', fontSize: '0.8rem' }}>
                            {typeof displayError === 'string' ? displayError : 'Login failed'}
                        </div>
                    )}
                    
                    {/* Submit Button */}
                    <button type="submit" className="luxury-btn w-100" disabled={loading}>
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                Signing In...
                            </>
                        ) : (
                            <>
                                Sign In <i className="fas fa-arrow-right"></i>
                            </>
                        )}
                    </button>
                    
                    {/* Register Link */}
                    <div className="register-link text-center mt-3">
                        <span className="register-text">Not a member yet?</span>
                        <button 
                            type="button"
                            className="register-link-btn" 
                            onClick={handleSwitchToRegister}
                            disabled={loading}
                        >
                            Create an Account
                        </button>
                    </div>
                    
                    {/* Resend Verification Link (only show if user has entered email) */}
                    {email && !loading && (
                        <div className="resend-link text-center mt-2">
                            <button 
                                type="button"
                                className="resend-verification-btn"
                                onClick={handleResendVerification}
                                disabled={resending}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#D4A574',
                                    fontSize: '0.7rem',
                                    cursor: 'pointer',
                                    textDecoration: 'underline',
                                    opacity: resending ? 0.6 : 1
                                }}
                            >
                                {resending ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-1" style={{ width: '10px', height: '10px' }}></span>
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-envelope me-1"></i>
                                        Didn't receive verification email?
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </form>
            </Modal.Body>
            
            <style>{`
                .resend-link {
                    border-top: 1px solid rgba(212, 165, 116, 0.15);
                    padding-top: 12px;
                    margin-top: 5px;
                }
                
                .resend-verification-btn:hover {
                    color: #c49a6c !important;
                }
                
                .luxury-modal .modal-content {
                    border-radius: 28px;
                    overflow: hidden;
                }
                
                .luxury-icon {
                    width: 64px;
                    height: 64px;
                    background: linear-gradient(135deg, #D4A574 0%, #BFA05A 100%);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 20px;
                }
                
                .luxury-icon i {
                    font-size: 1.8rem;
                    color: white;
                }
                
                .luxury-title {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 1.8rem;
                    font-weight: 600;
                    color: #2D2A24;
                    margin-bottom: 8px;
                }
                
                .luxury-subtitle {
                    font-size: 0.8rem;
                    color: #A89F94;
                }
                
                .form-label {
                    font-size: 0.75rem;
                    font-weight: 500;
                    margin-bottom: 8px;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    color: #2D2A24;
                }
                
                .form-label i {
                    color: #D4A574;
                }
                
                .luxury-input {
                    width: 100%;
                    padding: 12px 16px;
                    background: white;
                    border: 1px solid rgba(212, 165, 116, 0.25);
                    border-radius: 16px;
                    transition: all 0.3s ease;
                    font-size: 0.9rem;
                }
                
                .luxury-input:focus {
                    outline: none;
                    border-color: #D4A574;
                    box-shadow: 0 0 0 3px rgba(212, 165, 116, 0.1);
                }
                
                .luxury-input:disabled {
                    background: #F9F5F0;
                    cursor: not-allowed;
                }
                
                .luxury-btn {
                    width: 100%;
                    padding: 12px 24px;
                    background: #2D2A24;
                    border: none;
                    border-radius: 40px;
                    color: white;
                    font-weight: 500;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    transition: all 0.3s ease;
                }
                
                .luxury-btn:hover:not(:disabled) {
                    background: #D4A574;
                    transform: translateY(-2px);
                }
                
                .luxury-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                
                .register-link {
                    text-align: center;
                    margin-top: 20px;
                    padding-top: 16px;
                    border-top: 1px solid rgba(212, 165, 116, 0.15);
                }
                
                .register-text {
                    font-size: 0.8rem;
                    color: #A89F94;
                }
                
                .register-link-btn {
                    background: none;
                    border: none;
                    color: #D4A574;
                    font-weight: 500;
                    cursor: pointer;
                    margin-left: 6px;
                    font-size: 0.8rem;
                }
                
                .register-link-btn:hover {
                    text-decoration: underline;
                }
            `}</style>
        </Modal>
    );
}

export default LoginModal;