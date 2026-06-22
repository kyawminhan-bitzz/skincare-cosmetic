import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addToWishlist, removeFromWishlist, checkInWishlist } from '../../app/slice/wishlistSlice';
import { openLoginModal } from '../../app/slice/uiSlice';
import toast from 'react-hot-toast';

function WishlistButton({ productId, className = '' }) {
    const dispatch = useDispatch();
    const { isAuthenticated } = useSelector(state => state.auth);
    const [isInWishlist, setIsInWishlist] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated && productId) {
            dispatch(checkInWishlist(productId)).then((res) => {
                if (res.payload) {
                    setIsInWishlist(res.payload.inWishlist);
                }
            });
        } else {
            // Not authenticated, reset wishlist status
            setIsInWishlist(false);
        }
    }, [dispatch, productId, isAuthenticated]);

    const handleToggleWishlist = async (e) => {
        e.stopPropagation();
        
        // If not authenticated, show login modal
        if (!isAuthenticated) {
            dispatch(openLoginModal());
            toast.error('Please login to add items to wishlist', {
                icon: '🔒',
                duration: 2000,
            });
            return;
        }
        
        setLoading(true);
        
        if (isInWishlist) {
            const result = await dispatch(removeFromWishlist(productId));
            if (result.meta.requestStatus === 'fulfilled') {
                toast.success('Removed from wishlist 💔');
                setIsInWishlist(false);
            } else {
                toast.error('Failed to remove from wishlist');
            }
        } else {
            const result = await dispatch(addToWishlist(productId));
            if (result.meta.requestStatus === 'fulfilled') {
                toast.success('Added to wishlist ❤️');
                setIsInWishlist(true);
            } else {
                toast.error('Failed to add to wishlist');
            }
        }
        
        setLoading(false);
    };

    return (
        <button
            className={`wishlist-btn ${className} ${isInWishlist ? 'active' : ''}`}
            onClick={handleToggleWishlist}
            disabled={loading}
            style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1.2rem',
                color: isInWishlist ? '#e74c3c' : '#A89F94',
                transition: 'all 0.3s',
            }}
            title={isAuthenticated ? (isInWishlist ? 'Remove from wishlist' : 'Add to wishlist') : 'Login to add to wishlist'}
        >
            <i className={`fas ${isInWishlist ? 'fa-heart' : 'fa-heart'}`}></i>
        </button>
    );
}

export default WishlistButton;