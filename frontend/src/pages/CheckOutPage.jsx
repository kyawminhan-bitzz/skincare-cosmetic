import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { openLoginModal } from '../app/slice/uiSlice';
import { clearCart } from '../app/slice/cartSlice';
import { createOrder } from '../app/slice/orderSlice';
import api from '../api/axios';

function CheckoutPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { isAuthenticated, user } = useSelector(state => state.auth);
    
    // Use local state for cart items
    const [cartItems, setCartItems] = useState([]);
    const [cartTotal, setCartTotal] = useState(0);
    const [loadingCart, setLoadingCart] = useState(true);
    const [validatingStock, setValidatingStock] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        note: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});
    const [stockErrors, setStockErrors] = useState([]);

    // Load cart from localStorage
    useEffect(() => {
        const loadCart = () => {
            let savedCart = localStorage.getItem('cart');
            console.log('localStorage cart:', savedCart);
            
            if (savedCart) {
                const parsedCart = JSON.parse(savedCart);
                setCartItems(parsedCart.items || []);
                setCartTotal(parsedCart.totalAmount || 0);
                console.log('Cart loaded from localStorage:', parsedCart.items);
            } else {
                console.log('No cart in localStorage');
                setCartItems([]);
                setCartTotal(0);
            }
            setLoadingCart(false);
        };
        
        loadCart();
    }, []);

    // Redirect if cart is empty
    useEffect(() => {
        console.log('Cart items:', cartItems);
        console.log('Cart items length:', cartItems.length);
        console.log('Loading cart:', loadingCart);
        
        if (loadingCart) return;
        
        if (cartItems.length === 0) {
            console.log('Cart is empty, redirecting to shop');
            navigate('/shop');
            return;
        }
        
        if (!isAuthenticated) {
            dispatch(openLoginModal());
            navigate('/shop');
            return;
        }
        
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || ''
            }));
        }
    }, [cartItems.length, isAuthenticated, navigate, dispatch, user, loadingCart]);

    // Stock Validation Function
    const validateStock = async () => {
        setValidatingStock(true);
        setStockErrors([]);
        const errorsList = [];
        
        try {
            for (const item of cartItems) {
                const response = await api.get(`/products/${item.id}`);
                const currentStock = response.data.stock;
                
                if (currentStock <= 0) {
                    errorsList.push(`${item.name} is out of stock! Please remove from cart.`);
                } else if (currentStock < item.quantity) {
                    errorsList.push(`${item.name} only has ${currentStock} left in stock! (You ordered ${item.quantity})`);
                }
            }
            
            if (errorsList.length > 0) {
                setStockErrors(errorsList);
                return false;
            }
            return true;
        } catch (error) {
            console.error('Stock validation error:', error);
            alert('Failed to validate stock. Please try again.');
            return false;
        } finally {
            setValidatingStock(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
        if (!formData.address.trim()) newErrors.address = 'Address is required';
        if (!formData.city.trim()) newErrors.city = 'City is required';
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Calculate shipping based on condition
    const shipping = cartTotal > 50000 ? 0 : 5000;
    const finalTotal = cartTotal + shipping;

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;
        
        // Validate stock before creating order
        const stockValid = await validateStock();
        if (!stockValid) return;
        
        setIsSubmitting(true);
        
        const orderData = {
            user: { id: user?.id },
            orderItems: cartItems.map(item => ({
                product: { id: item.id },
                quantity: item.quantity,
                price: item.price
            })),
            totalPrice: finalTotal,  //  shipping fee included!
            status: 'PENDING',
            shippingAddress: `${formData.address}, ${formData.city}`,
            customerName: formData.name,
            customerEmail: formData.email,
            customerPhone: formData.phone,
            paymentMethod: paymentMethod,
            orderNote: formData.note
        };
        
        console.log('Sending order with shipping:', { cartTotal, shipping, finalTotal });
        console.log('Order data:', orderData);
        
        try {
            const result = await dispatch(createOrder(orderData)).unwrap();
            console.log('Order created:', result);
            dispatch(clearCart());
            localStorage.removeItem('cart');
            navigate(`/order-confirmation/${result.id}`);
        } catch (error) {
            console.error('Order error:', error);
            alert('Failed to place order. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatPrice = (price) => {
        return price?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "0";
    };

    if (loadingCart) {
        return (
            <div className="container text-center py-5" style={{ paddingTop: '100px' }}>
                <div className="spinner-border text-gold" role="status">
                    <span className="visually-hidden">Loading cart...</span>
                </div>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="container text-center py-5" style={{ paddingTop: '100px' }}>
                <h3>Your cart is empty</h3>
                <button className="btn-glow mt-3" onClick={() => navigate('/shop')}>
                    Continue Shopping
                </button>
            </div>
        );
    }

    return (
        <div className="checkout-page" style={{ paddingTop: '100px', minHeight: '100vh' }}>
            <div className="container">
                <div className="row">
                    {/* Left Side - Shipping Form */}
                    <div className="col-lg-7">
                        <div className="checkout-form-card">
                            <h3 className="mb-4">Shipping Information</h3>
                            
                            {/* Stock Errors Display */}
                            {stockErrors.length > 0 && (
                                <div className="stock-errors mb-4">
                                    <div className="error-title">
                                        <i className="fas fa-exclamation-triangle"></i> Stock Issues
                                    </div>
                                    <ul>
                                        {stockErrors.map((err, idx) => (
                                            <li key={idx}>{err}</li>
                                        ))}
                                    </ul>
                                    <button 
                                        className="btn-outline-glow btn-sm mt-2"
                                        onClick={() => navigate('/cart')}
                                    >
                                        Go to Cart to Fix
                                    </button>
                                </div>
                            )}
                            
                            <form onSubmit={handleSubmit}>
                                <div className="row">
                                    <div className="col-md-6">
                                        <div className="form-group mb-3">
                                            <label>Full Name *</label>
                                            <input
                                                type="text"
                                                name="name"
                                                className={`form-control ${errors.name ? 'error' : ''}`}
                                                value={formData.name}
                                                onChange={handleChange}
                                                placeholder="Enter your full name"
                                            />
                                            {errors.name && <span className="error-text">{errors.name}</span>}
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="form-group mb-3">
                                            <label>Email Address *</label>
                                            <input
                                                type="email"
                                                name="email"
                                                className={`form-control ${errors.email ? 'error' : ''}`}
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="your@email.com"
                                            />
                                            {errors.email && <span className="error-text">{errors.email}</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="col-md-6">
                                        <div className="form-group mb-3">
                                            <label>Phone Number *</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                className={`form-control ${errors.phone ? 'error' : ''}`}
                                                value={formData.phone}
                                                onChange={handleChange}
                                                placeholder="09xxxxxxxxx"
                                            />
                                            {errors.phone && <span className="error-text">{errors.phone}</span>}
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="form-group mb-3">
                                            <label>City *</label>
                                            <input
                                                type="text"
                                                name="city"
                                                className={`form-control ${errors.city ? 'error' : ''}`}
                                                value={formData.city}
                                                onChange={handleChange}
                                                placeholder="Yangon, Mandalay..."
                                            />
                                            {errors.city && <span className="error-text">{errors.city}</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="form-group mb-3">
                                    <label>Address *</label>
                                    <textarea
                                        name="address"
                                        className={`form-control ${errors.address ? 'error' : ''}`}
                                        rows="3"
                                        value={formData.address}
                                        onChange={handleChange}
                                        placeholder="Street address, building, etc."
                                    />
                                    {errors.address && <span className="error-text">{errors.address}</span>}
                                </div>

                                <div className="form-group mb-3">
                                    <label>Order Notes (Optional)</label>
                                    <textarea
                                        name="note"
                                        className="form-control"
                                        rows="2"
                                        value={formData.note}
                                        onChange={handleChange}
                                        placeholder="Special instructions for delivery"
                                    />
                                </div>

                                <div className="payment-methods mt-4">
                                    <h4 className="mb-3">Payment Method</h4>
                                    <div className="payment-options">
                                        <label className="payment-option">
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="bank_transfer"
                                                checked={paymentMethod === 'bank_transfer'}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                            />
                                            <span>
                                                <i className="fas fa-university"></i>
                                                Bank Transfer
                                            </span>
                                        </label>
                                        <label className="payment-option">
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="kbz_pay"
                                                checked={paymentMethod === 'kbz_pay'}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                            />
                                            <span>
                                                <i className="fas fa-mobile-alt"></i>
                                                KBZ Pay
                                            </span>
                                        </label>
                                        <label className="payment-option">
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="wave_pay"
                                                checked={paymentMethod === 'wave_pay'}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                            />
                                            <span>
                                                <i className="fas fa-waveform"></i>
                                                Wave Pay
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                <div className="d-flex gap-3 mt-4">
                                    <button type="button" className="btn-outline-glow" onClick={() => navigate('/cart')}>
                                        Back to Cart
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="btn-glow" 
                                        disabled={isSubmitting || validatingStock || stockErrors.length > 0}
                                    >
                                        {validatingStock ? 'Checking Stock...' : (isSubmitting ? 'Processing...' : 'Place Order')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Right Side - Order Summary */}
                    <div className="col-lg-5">
                        <div className="order-summary-card">
                            <h3 className="mb-4">Order Summary</h3>
                            
                            <div className="order-items">
                                {cartItems.map((item, index) => {
                                    const isLowStock = item.stock && item.stock < item.quantity;
                                    return (
                                        <div className="order-item" key={index}>
                                            <div className="item-image">
                                                <img src={item.image || 'https://via.placeholder.com/60'} alt={item.name} />
                                            </div>
                                            <div className="item-details">
                                                <div className="item-name">{item.name}</div>
                                                <div className="item-price">{formatPrice(item.price)} Ks</div>
                                                <div className="item-quantity">Qty: {item.quantity}</div>
                                                {isLowStock && (
                                                    <div className="stock-warning">⚠️ Only {item.stock} left!</div>
                                                )}
                                            </div>
                                            <div className="item-total">
                                                {formatPrice(item.price * item.quantity)} Ks
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            
                            {/* Order Totals with Shipping Condition */}
                            <div className="order-totals">
                                <div className="total-row">
                                    <span>Subtotal:</span>
                                    <span>{formatPrice(cartTotal)} Ks</span>
                                </div>
                                <div className="total-row">
                                    <span>Shipping:</span>
                                    <span>{shipping === 0 ? 'Free' : '5,000 Ks'}</span>
                                </div>
                                <div className="total-row grand-total">
                                    <span>Total:</span>
                                    <span>{formatPrice(finalTotal)} Ks</span>
                                </div>
                            </div>

                            <div className="payment-info mt-3">
                                {paymentMethod === 'bank_transfer' && (
                                    <div className="bank-info">
                                        <p><strong>Bank Transfer Information:</strong></p>
                                        <p>Bank: KBZ Bank<br />
                                        Account Name: LUMIERE CO.,LTD<br />
                                        Account Number: 1234-5678-9012</p>
                                    </div>
                                )}
                                {paymentMethod === 'kbz_pay' && (
                                    <div className="bank-info">
                                        <p><strong>KBZ Pay:</strong></p>
                                        <p>Phone Number: 09-123456789<br />
                                        Name: LUMIERE</p>
                                    </div>
                                )}
                                {paymentMethod === 'wave_pay' && (
                                    <div className="bank-info">
                                        <p><strong>Wave Pay:</strong></p>
                                        <p>Phone Number: 09-123456789<br />
                                        Name: LUMIERE</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .checkout-form-card {
                    background: white;
                    border-radius: 20px;
                    padding: 30px;
                    border: 1px solid rgba(212,165,116,0.15);
                }
                .order-summary-card {
                    background: white;
                    border-radius: 20px;
                    padding: 30px;
                    border: 1px solid rgba(212,165,116,0.15);
                    position: sticky;
                    top: 110px;
                }
                .form-group label {
                    font-size: 0.75rem;
                    font-weight: 500;
                    color: #2D2A24;
                    margin-bottom: 5px;
                    display: block;
                }
                .form-control {
                    width: 100%;
                    padding: 10px 15px;
                    border: 1px solid rgba(212,165,116,0.3);
                    border-radius: 12px;
                    font-size: 0.85rem;
                    transition: all 0.3s;
                }
                .form-control:focus {
                    outline: none;
                    border-color: #D4A574;
                    box-shadow: 0 0 0 2px rgba(212,165,116,0.1);
                }
                .form-control.error {
                    border-color: #e74c3c;
                }
                .error-text {
                    font-size: 0.65rem;
                    color: #e74c3c;
                    margin-top: 5px;
                    display: block;
                }
                .payment-options {
                    display: flex;
                    gap: 15px;
                    flex-wrap: wrap;
                }
                .payment-option {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                    padding: 10px 20px;
                    border: 1px solid rgba(212,165,116,0.2);
                    border-radius: 30px;
                    transition: all 0.3s;
                }
                .payment-option:hover {
                    border-color: #D4A574;
                    background: rgba(212,165,116,0.05);
                }
                .payment-option input {
                    margin: 0;
                }
                .payment-option span {
                    font-size: 0.85rem;
                    color: #2D2A24;
                }
                .btn-glow {
                    background: #D4A574;
                    border: none;
                    padding: 12px 24px;
                    color: white;
                    border-radius: 40px;
                    font-size: 0.8rem;
                    cursor: pointer;
                    transition: all 0.3s;
                }
                .btn-glow:hover:not(:disabled) {
                    background: #B8915E;
                    transform: translateY(-1px);
                }
                .btn-glow:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                .btn-outline-glow {
                    background: transparent;
                    border: 1px solid #D4A574;
                    padding: 12px 24px;
                    color: #D4A574;
                    border-radius: 40px;
                    font-size: 0.8rem;
                    cursor: pointer;
                    transition: all 0.3s;
                }
                .btn-outline-glow:hover {
                    background: #D4A574;
                    color: white;
                }
                .order-items {
                    max-height: 400px;
                    overflow-y: auto;
                }
                .order-item {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 15px 0;
                    border-bottom: 1px solid rgba(212,165,116,0.1);
                }
                .item-image img {
                    width: 60px;
                    height: 60px;
                    object-fit: cover;
                    border-radius: 12px;
                }
                .item-details {
                    flex: 1;
                }
                .item-name {
                    font-weight: 500;
                    font-size: 0.85rem;
                    color: #2D2A24;
                }
                .item-price {
                    font-size: 0.75rem;
                    color: #A89F94;
                    margin-top: 4px;
                }
                .item-quantity {
                    font-size: 0.7rem;
                    color: #A89F94;
                    margin-top: 4px;
                }
                .item-total {
                    font-weight: 600;
                    font-size: 0.85rem;
                    color: #D4A574;
                }
                .order-totals {
                    margin-top: 20px;
                    padding-top: 20px;
                    border-top: 1px solid rgba(212,165,116,0.15);
                }
                .total-row {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 10px;
                    font-size: 0.85rem;
                    color: #666;
                }
                .grand-total {
                    font-size: 1rem;
                    font-weight: 600;
                    color: #D4A574;
                    margin-top: 10px;
                    padding-top: 10px;
                    border-top: 1px dashed rgba(212,165,116,0.2);
                }
                .bank-info {
                    background: #F9F5F0;
                    padding: 15px;
                    border-radius: 12px;
                    font-size: 0.75rem;
                }
                .bank-info p {
                    margin: 0;
                    line-height: 1.6;
                }
                .stock-errors {
                    background: #FEE2E2;
                    border: 1px solid #e74c3c;
                    border-radius: 12px;
                    padding: 15px;
                }
                .error-title {
                    color: #e74c3c;
                    font-weight: 600;
                    font-size: 0.85rem;
                    margin-bottom: 8px;
                }
                .stock-errors ul {
                    margin: 0;
                    padding-left: 20px;
                    color: #e74c3c;
                    font-size: 0.75rem;
                }
                .stock-warning {
                    color: #e74c3c;
                    font-size: 0.65rem;
                    margin-top: 4px;
                }
                @media (max-width: 992px) {
                    .order-summary-card {
                        position: static;
                        margin-top: 30px;
                    }
                }
            `}</style>
        </div>
    );
}

export default CheckoutPage;