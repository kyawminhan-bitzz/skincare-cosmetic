import { useEffect, useRef } from 'react';  
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchProducts } from '../../app/slice/productSlice';
import { BACKEND_URL } from '../../api/axios'; 

function TopProducts() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const hasFetched = useRef(false); 
    const { items, loading, productsFetched } = useSelector(state => state.products);

    // Only fetch once
    useEffect(() => {
        if (!hasFetched.current && !productsFetched && items.length === 0) {
            hasFetched.current = true;
            dispatch(fetchProducts());
        }
    }, [dispatch, items.length, productsFetched]);

    // Modified to support secure proxy path mapping under ngrok environment states
    const getImageUrl = (imageUrl) => {
        if (!imageUrl) return null;
        
        // Clean out hardcoded localhost prefixes if they are returned by your database rows
        if (imageUrl.startsWith('http://localhost:8080')) {
            return imageUrl.replace('http://localhost:8080', BACKEND_URL);
        }
        if (imageUrl.startsWith('http')) {
            return imageUrl;
        }

        // Handle path joining securely based on environment
        if (BACKEND_URL === '/api') {
            return imageUrl.startsWith('/') ? `/api${imageUrl}` : `/api/${imageUrl}`;
        }
        return imageUrl.startsWith('/') ? `${BACKEND_URL}${imageUrl}` : `${BACKEND_URL}/${imageUrl}`;
    };

    const topProducts = items?.slice(0, 5) || [];

    if (loading && items.length === 0) {
        return (
            <div className="top-products">
                <div className="section-header">
                    <h3>Top Products</h3>
                </div>
                <div className="text-center py-4">Loading products...</div>
            </div>
        );
    }

    return (
        <div className="top-products">
            <div className="section-header">
                <h3>Top Products</h3>
                <button className="btn-edit" onClick={() => navigate('/admin/products')}>View All</button>
            </div>
            {topProducts.length === 0 ? (
                <div className="text-center py-4">No products found</div>
            ) : (
                topProducts.map(product => (
                    <div className="product-item" key={product.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/products/edit/${product.id}`)}>
                        <img 
                            src={getImageUrl(product.imageUrl) || 'https://via.placeholder.com/40'} 
                            alt={product.name} 
                            onError={(e) => { e.target.src = 'https://via.placeholder.com/40'; }}
                        />
                        <div className="product-info">
                            <div className="product-name">{product.name}</div>
                            <div className="product-sales">Stock: {product.stock || 0} units</div>
                        </div>
                        <div className="product-price">{product.price?.toLocaleString()} Ks</div>
                    </div>
                ))
            )}
        </div>
    );
}

export default TopProducts;