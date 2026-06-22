import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setSortBy } from '../../app/slice/productSlice';

function ShopHeader() {
    const dispatch = useDispatch();
    const [sortValue, setSortValue] = useState('default');

    const handleSortChange = (e) => {
        const value = e.target.value;
        setSortValue(value);
        dispatch(setSortBy(value));
    };

    return (
        <div className="shop-header">
            <div className="shop-header-content">
                <div className="shop-header-text">
                    <h1>Our Collection</h1>
                    <p className="text-muted">Discover skincare that enhances your natural beauty</p>
                </div>
                <div className="sort-wrapper">
                    <label className="sort-label">
                        <i className="fas fa-sliders-h sort-icon"></i>
                        Sort by
                    </label>
                    <select className="sort-select" value={sortValue} onChange={handleSortChange}>
                        <option value="default">✨ Featured</option>
                        <option value="price_asc">💰 Price: Low to High</option>
                        <option value="price_desc">💎 Price: High to Low</option>
                        <option value="name_asc">📖 Name: A to Z</option>
                        <option value="rating">⭐ Rating: Highest</option>
                    </select>
                </div>
            </div>
        </div>
    );
}

export default ShopHeader;