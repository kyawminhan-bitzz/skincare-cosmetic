import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { removeItem, updateQuantity } from '../app/slice/cartSlice';
import { closeCartSidebar } from '../app/slice/uiSlice';

function CartSidebar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items, totalQuantity, totalAmount } = useSelector(state => state.cart);
    const { cartSidebarOpen } = useSelector(state => state.ui);

    const shipping = totalAmount > 50000 ? 0 : 5000;
    const finalTotal = totalAmount + shipping;

    const handleUpdateQuantity = (item, newQuantity) => {
        const maxStock = item.stock || 999;
        if (newQuantity > maxStock) {
            alert(`Only ${maxStock} items available in stock!`);
            return;
        }
        if (newQuantity <= 0) {
            dispatch(removeItem(item.id));
        } else {
            dispatch(updateQuantity({ id: item.id, quantity: newQuantity }));
        }
    };

    const handleCheckout = () => {
        const cartState = {
            items: items,
            totalQuantity: totalQuantity,
            totalAmount: totalAmount
        };
        localStorage.setItem('cart', JSON.stringify(cartState));
        dispatch(closeCartSidebar());
        navigate('/checkout');
    };

    const formatPrice = (price) => {
        return price?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "0";
    };

    if (!cartSidebarOpen) return null;

    return (
        <>
            <div className="cart-overlay open" onClick={() => dispatch(closeCartSidebar())}></div>
            <div className="cart-sidebar open">
                <div className="cart-header">
                    <div className="cart-header-left">
                        <i className="fas fa-shopping-bag cart-icon"></i>
                        <h5 className="cart-title">Your Cart ({totalQuantity})</h5>
                    </div>
                    <button className="close-cart" onClick={() => dispatch(closeCartSidebar())}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>

                <div className="cart-items">
                    {items.length === 0 ? (
                        <div className="empty-cart">
                            <i className="fas fa-crown empty-cart-icon"></i>
                            <p className="empty-cart-text">Your cart is empty</p>
                            <p className="empty-cart-subtext">Add some luxury to your cart</p>
                            <button
                                className="empty-cart-btn"
                                onClick={() => dispatch(closeCartSidebar())}
                            >
                                Shop Now
                            </button>
                        </div>
                    ) : (
                        items.map(item => {
                            const isOutOfStock = item.stock <= 0;
                            return (
                                <div className="cart-item" key={item.id}>
                                    <div className="cart-item-image">
                                        <img src={item.image || 'https://via.placeholder.com/70'} alt={item.name} />
                                    </div>
                                    <div className="cart-item-details">
                                        <div className="cart-item-title">{item.name}</div>
                                        <div className="cart-item-price">{formatPrice(item.price)} Ks</div>
                                        {isOutOfStock && (
                                            <div className="stock-warning">Out of stock! Please remove.</div>
                                        )}
                                        <div className="cart-item-quantity">
                                            <button
                                                className="quantity-btn-mini"
                                                onClick={() => handleUpdateQuantity(item, item.quantity - 1)}
                                                disabled={item.quantity <= 1 || isOutOfStock}
                                                style={{ opacity: (item.quantity <= 1 || isOutOfStock) ? 0.5 : 1 }}
                                            >
                                                -
                                            </button>
                                            <span>{item.quantity}</span>
                                            <button
                                                className="quantity-btn-mini"
                                                onClick={() => handleUpdateQuantity(item, item.quantity + 1)}
                                                disabled={item.quantity >= (item.stock || 999) || isOutOfStock}
                                                style={{ opacity: (item.quantity >= (item.stock || 999) || isOutOfStock) ? 0.5 : 1 }}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    <button
                                        className="cart-item-remove"
                                        onClick={() => dispatch(removeItem(item.id))}
                                    >
                                        <i className="fas fa-trash-alt"></i>
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>

                {items.length > 0 && (
                    <div className="cart-footer">
                        <div className="cart-summary">
                            <div className="summary-row">
                                <span>Subtotal</span>
                                <span>{formatPrice(totalAmount)} Ks</span>
                            </div>
                            <div className="summary-row">
                                <span>Shipping</span>
                                <span>{shipping === 0 ? 'Free' : `${formatPrice(shipping)} Ks`}</span>
                            </div>
                            <div className="summary-divider"></div>
                            <div className="summary-row total-row">
                                <span>Total</span>
                                <span>{formatPrice(finalTotal)} Ks</span>
                            </div>
                        </div>
                        <button className="btn-checkout" onClick={handleCheckout}>
                            Checkout <i className="fas fa-arrow-right"></i>
                        </button>
                        <button className="btn-continue-shopping" onClick={() => dispatch(closeCartSidebar())}>
                            Continue Shopping
                        </button>
                    </div>
                )}
            </div>

            <style>{`
                .stock-warning {
                    color: #e74c3c;
                    font-size: 0.65rem;
                    margin-top: 4px;
                }
                .quantity-btn-mini:disabled {
                    cursor: not-allowed;
                    opacity: 0.5;
                }
            `}</style>
        </>
    );
}

export default CartSidebar;