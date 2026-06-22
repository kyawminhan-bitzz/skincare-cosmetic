import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { openLoginModal } from '../app/slice/uiSlice';
import toast from 'react-hot-toast';

function VerifyEmailPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const token = searchParams.get('token');
    
    const [verifying, setVerifying] = useState(true);
    const [success, setSuccess] = useState(false);
    const [message, setMessage] = useState('');
    const [toastShown, setToastShown] = useState(false);
    const hasVerified = useRef(false);

    useEffect(() => {
        if (token && !hasVerified.current) {
            hasVerified.current = true;
            verifyEmail();
        } else if (!token) {
            setMessage('Invalid verification link');
            setVerifying(false);
        }
    }, [token]);

    const verifyEmail = async () => {
        // Use localhost only (not dynamic)
        const apiUrl = `http://localhost:8080/auth/verify?token=${encodeURIComponent(token)}`;
        
        console.log('🔍 Verifying at:', apiUrl);
        
        try {
            const response = await fetch(apiUrl);
            const text = await response.text();
            
            console.log('Response status:', response.status);
            console.log('Response text:', text);
            
            if (response.ok) {
                setSuccess(true);
                setMessage('Email verified successfully! You can now login.');
                if (!toastShown) {
                    setToastShown(true);
                    toast.success('Email verified! You can now login.');
                }
            } else {
                setSuccess(false);
                setMessage(text || 'Invalid or expired verification link.');
                if (!toastShown) {
                    setToastShown(true);
                    toast.error('Verification failed');
                }
            }
        } catch (error) {
            console.error('Error:', error);
            setSuccess(false);
            setMessage('Network error. Please try again.');
            if (!toastShown) {
                setToastShown(true);
                toast.error('Network error');
            }
        } finally {
            setVerifying(false);
        }
    };

    const handleLogin = () => {
        dispatch(openLoginModal());
        navigate('/');
    };

    if (verifying) {
        return (
            <div style={{ 
                minHeight: '100vh', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #FFFDF9 0%, #F9F5F0 100%)'
            }}>
                <div className="text-center">
                    <div className="spinner-border" style={{ color: '#D4A574' }} role="status"></div>
                    <p className="mt-3" style={{ color: '#A89F94' }}>Verifying your email...</p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #FFFDF9 0%, #F9F5F0 100%)',
            padding: '20px'
        }}>
            <div style={{
                background: 'white',
                borderRadius: '28px',
                padding: '40px',
                textAlign: 'center',
                maxWidth: '450px',
                width: '100%',
                boxShadow: '0 20px 40px rgba(0,0,0,0.05)',
                border: '1px solid rgba(212,165,116,0.15)'
            }}>
                {success ? (
                    <>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            background: 'linear-gradient(135deg, #27ae60, #2ecc71)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 20px'
                        }}>
                            <i className="fas fa-check" style={{ fontSize: '40px', color: 'white' }}></i>
                        </div>
                        <h2 style={{ fontFamily: "'Cormorant Garamond', serif" }}>Email Verified!</h2>
                        <p style={{ color: '#5A4D3E', marginBottom: '30px' }}>{message}</p>
                        <button 
                            onClick={handleLogin}
                            style={{
                                background: '#D4A574',
                                color: 'white',
                                border: 'none',
                                padding: '12px 30px',
                                borderRadius: '40px',
                                cursor: 'pointer',
                                fontSize: '0.9rem'
                            }}
                        >
                            Login Now
                        </button>
                    </>
                ) : (
                    <>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            background: '#e74c3c',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 20px'
                        }}>
                            <i className="fas fa-times" style={{ fontSize: '40px', color: 'white' }}></i>
                        </div>
                        <h2 style={{ fontFamily: "'Cormorant Garamond', serif" }}>Verification Failed</h2>
                        <p style={{ color: '#5A4D3E', marginBottom: '30px' }}>{message}</p>
                        <button 
                            onClick={() => navigate('/')}
                            style={{
                                background: '#2D2A24',
                                color: 'white',
                                border: 'none',
                                padding: '12px 30px',
                                borderRadius: '40px',
                                cursor: 'pointer',
                                fontSize: '0.9rem'
                            }}
                        >
                            Back to Home
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

export default VerifyEmailPage;