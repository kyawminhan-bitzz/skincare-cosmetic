import { Modal } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { closeRegisterModal, openLoginModal } from '../../app/slice/uiSlice';
import { register, clearError } from '../../app/slice/authSlice';

function RegisterModal({ show, onClose }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error, isAuthenticated, user } = useSelector(state => state.auth);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [localError, setLocalError] = useState('');
    const [showVerificationMessage, setShowVerificationMessage] = useState(false); // 🔥 NEW
    const [registeredEmail, setRegisteredEmail] = useState(''); 

    // Clear form when modal closes
    useEffect(() => {
        if (!show) {
            setName('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
            setLocalError('');
            setShowVerificationMessage(false);
            dispatch(clearError());
        }
    }, [show, dispatch]);

    // useEffect(() => {
    //     if (isAuthenticated && show) {
    //         onClose();
    //         navigate(user?.role === 'ADMIN' ? '/admin' : '/');
    //     }
    // }, [isAuthenticated, show, onClose, navigate, user]);

    const handleSwitchToLogin = () => {
        dispatch(closeRegisterModal());
        dispatch(openLoginModal());
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLocalError('');
        dispatch(clearError());

        if (!name || !email || !password) {
            setLocalError('Please fill in all fields');
            return;
        }

        if (password !== confirmPassword) {
            setLocalError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setLocalError('Password must be at least 6 characters');
            return;
        }

        const result = await dispatch(register({ name, email, password }));

        // Check if request was sent successfully (not rejected)
        // Regardless of whether token is present or not
        if (!register.rejected.match(result)) {
            // Success - show verification message
            setRegisteredEmail(email);
            setShowVerificationMessage(true);
            toast.success('Registration successful! Please check your email to verify your account.');
        } else {
            const errorMsg = result.payload || 'Registration failed. Please try again.';
            toast.error(errorMsg);
        }
    };

    const displayError = localError || error;

    // Show verification message after registration
    if (showVerificationMessage) {
        return (
            <Modal show={show} onHide={onClose} centered className="luxury-modal">
                <Modal.Body>
                    <div className="text-center p-4">
                        <div style={{
                            width: '70px',
                            height: '70px',
                            background: 'linear-gradient(135deg, #D4A574, #BFA05A)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 20px'
                        }}>
                            <i className="fas fa-envelope" style={{ fontSize: '30px', color: 'white' }}></i>
                        </div>
                        <h3 style={{ fontFamily: "'Cormorant Garamond', serif", marginBottom: '10px' }}>
                            Verify Your Email
                        </h3>
                        <p style={{ color: '#5A4D3E' }}>
                            We've sent a verification link to <strong>{registeredEmail}</strong>
                        </p>
                        <p style={{ color: '#A89F94', fontSize: '0.8rem' }}>
                            Please check your inbox and click the verification link to activate your account.
                        </p>
                        <button
                            className="btn-glow mt-3"
                            onClick={() => {
                                onClose();
                                dispatch(openLoginModal());
                            }}
                            style={{ width: '100%' }}
                        >
                            Go to Login
                        </button>
                    </div>
                </Modal.Body>
            </Modal>
        );
    }

    return (
        <Modal show={show} onHide={onClose} centered className="luxury-modal">
            <Modal.Header closeButton className="border-0">
                <Modal.Title className="w-100 text-center">
                    <div className="luxury-icon">
                        <i className="fas fa-gem"></i>
                    </div>
                    <h2 className="luxury-title">Join the Circle</h2>
                    <p className="luxury-subtitle">Create your account</p>
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <form onSubmit={handleRegister}>
                    {/* Name Field */}
                    <div className="form-group mb-3">
                        <label className="form-label">
                            <i className="fas fa-user"></i> Full Name
                        </label>
                        <input
                            type="text"
                            className="luxury-input w-100"
                            placeholder="Your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>

                    {/* Email Field */}
                    <div className="form-group mb-3">
                        <label className="form-label">
                            <i className="fas fa-envelope"></i> Email Address
                        </label>
                        <input
                            type="email"
                            className="luxury-input w-100"
                            placeholder="hello@lumiere.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>

                    {/* Password Field */}
                    <div className="form-group mb-3">
                        <label className="form-label">
                            <i className="fas fa-lock"></i> Password
                        </label>
                        <input
                            type="password"
                            className="luxury-input w-100"
                            placeholder="Min. 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>

                    {/* Confirm Password Field */}
                    <div className="form-group mb-3">
                        <label className="form-label">
                            <i className="fas fa-check-circle"></i> Confirm Password
                        </label>
                        <input
                            type="password"
                            className="luxury-input w-100"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>

                    {displayError && (
                        <div className="error-message text-center mb-3" style={{ color: '#e74c3c', fontSize: '0.8rem' }}>
                            {typeof displayError === 'string' ? displayError : 'Registration failed'}
                        </div>
                    )}

                    <button type="submit" className="luxury-btn w-100" disabled={loading}>
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                Creating Account...
                            </>
                        ) : (
                            <>
                                Create Account <i className="fas fa-arrow-right"></i>
                            </>
                        )}
                    </button>

                    <div className="register-link text-center mt-3">
                        <span className="register-text">Already have an account?</span>
                        <button
                            type="button"
                            className="register-link-btn"
                            onClick={handleSwitchToLogin}
                            disabled={loading}
                        >
                            Sign In
                        </button>
                    </div>
                </form>
            </Modal.Body>

            <style>{`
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
                
                .btn-glow {
                    background: #D4A574;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 40px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.3s;
                }
                
                .btn-glow:hover {
                    background: #c49a6c;
                    transform: translateY(-2px);
                }
            `}</style>
        </Modal>
    );
}

export default RegisterModal;