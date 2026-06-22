import { useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

function NewsLetterSection() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubscribe = async (e) => {
        e.preventDefault();
        
        if (!email) {
            toast.error('Please enter your email address');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            toast.error('Please enter a valid email address');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/newsletter/subscribe', { email });
            
            if (response.data.status === 'EXISTS') {
                toast.success('Email already subscribed!');
            } else {
                toast.success('Subscribed successfully! Check your email.');
            }
            setEmail('');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Subscription failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pt-5">
            <section id="contact" className="container">
                <div className="newsletter text-center" data-aos="flip-up" style={{
                    background: '#FFFDF9',
                    padding: '60px 30px',
                    borderRadius: '20px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
                }}>
                    <i className="fa-solid fa-envelope fa-2x mb-3" style={{ color: '#D4A574' }}></i>
                    <h3 style={{ 
                        fontFamily: "'Cormorant Garamond', serif",
                        fontSize: '2rem',
                        color: '#2D2A24',
                        marginBottom: '15px'
                    }}>Glow Every Day</h3>
                    <p style={{ color: '#A89F94', marginBottom: '25px' }}>
                        Subscribe to get special offers and skincare tips.
                    </p>
                    <div className="row justify-content-center">
                        <div className="col-md-6">
                            <form onSubmit={handleSubscribe}>
                                <div className="d-flex gap-2">
                                    <input 
                                        type="email" 
                                        className="form-control" 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Your email address"
                                        required
                                        style={{
                                            border: '1px solid #D4A574',
                                            borderRadius: '40px',
                                            padding: '12px 20px'
                                        }}
                                    />
                                    <button 
                                        type="submit"
                                        disabled={loading}
                                        style={{
                                            background: '#D4A574',
                                            border: 'none',
                                            borderRadius: '40px',
                                            padding: '12px 30px',
                                            color: 'white',
                                            fontWeight: '500',
                                            opacity: loading ? 0.7 : 1
                                        }}
                                    >
                                        {loading ? 'Subscribing...' : 'Subscribe'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default NewsLetterSection;