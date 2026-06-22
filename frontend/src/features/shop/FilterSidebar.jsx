import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    setCategoryFilter,
    setBrandFilter,
    setSkinTypeFilter,
    setPriceFilter,
    resetFilters,
    applyAllFilters
} from '../../app/slice/productSlice';
import { fetchCategories } from '../../app/slice/categorySlice';
import { fetchBrands } from '../../app/slice/brandSlice';
import { fetchSkinTypes } from '../../app/slice/skintypeSlice';

function FilterSidebar() {
    const dispatch = useDispatch();
    
    // Categories - use publicCategories (not categories)
    const { publicCategories = [], publicFetched: categoriesFetched } = useSelector(state => state.categories) || {};
    
    // Brands - use publicBrands
    const { publicBrands = [], publicFetched: brandsFetched } = useSelector(state => state.brands) || {};
    
    // Skin Types - use publicSkinTypes
    const { publicSkinTypes = [], publicFetched: skinTypesFetched } = useSelector(state => state.skinTypes) || {};
    const { filters } = useSelector(state => state.products) || {};
    
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [openGroups, setOpenGroups] = useState({
        category: true,
        brand: true,
        skin: true,
        price: true
    });

    const [priceValue, setPriceValue] = useState(filters?.maxPrice || 300000);

    // Fetch ALL data on mount (public endpoints)
    useEffect(() => {
        if (!categoriesFetched) {
            dispatch(fetchCategories());
        }
        if (!brandsFetched) {
            dispatch(fetchBrands());
        }
        if (!skinTypesFetched) {
            dispatch(fetchSkinTypes());
        }
    }, [dispatch, categoriesFetched, brandsFetched, skinTypesFetched]);

    // Debug logs
    console.log('🔍 publicCategories:', publicCategories);
    console.log('🔍 publicBrands:', publicBrands);
    console.log('🔍 publicSkinTypes:', publicSkinTypes);
    console.log('🔍 categoriesFetched:', categoriesFetched);
    console.log('🔍 brandsFetched:', brandsFetched);
    console.log('🔍 skinTypesFetched:', skinTypesFetched);

    // Close filter drawer when screen size becomes desktop
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 992) {
                setIsFilterOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const toggleGroup = (group) => {
        setOpenGroups(prev => ({
            ...prev,
            [group]: !prev[group]
        }));
    };

    const handlePriceChange = (e) => {
        const value = parseInt(e.target.value);
        setPriceValue(value);
        dispatch(setPriceFilter({ min: 0, max: value }));
        const maxPriceSpan = document.getElementById('maxPrice');
        if (maxPriceSpan) {
            maxPriceSpan.innerText = `${value.toLocaleString()} MMK`;
        }
        dispatch(applyAllFilters());
    };

    const handleFilterChange = () => {
        dispatch(applyAllFilters());
    };

    const handleResetFilters = () => {
        dispatch(resetFilters());
        setPriceValue(300000);
        const maxPriceSpan = document.getElementById('maxPrice');
        if (maxPriceSpan) {
            maxPriceSpan.innerText = '300,000 MMK';
        }
        dispatch(applyAllFilters());
    };

    const openFilterDrawer = () => {
        setIsFilterOpen(true);
        document.body.style.overflow = 'hidden';
    };

    const closeFilterDrawer = () => {
        setIsFilterOpen(false);
        document.body.style.overflow = '';
    };

    // Use public data for display
    const displayCategories = publicCategories || [];
    const displayBrands = publicBrands || [];
    const displaySkinTypes = publicSkinTypes || [];

    return (
        <>
            {/* Mobile Filter Toggle Button */}
            <button className="filter-toggle-btn" onClick={openFilterDrawer}>
                <i className="fas fa-sliders-h"></i>
                Filter & Sort
                {filters && (filters.categories?.length > 0 || filters.brands?.length > 0 || filters.skinTypes?.length > 0) && (
                    <span className="filter-active-badge">
                        { (filters.categories?.length || 0) + (filters.brands?.length || 0) + (filters.skinTypes?.length || 0) }
                    </span>
                )}
            </button>

            {/* Mobile Filter Overlay */}
            <div className={`filter-overlay ${isFilterOpen ? 'open' : ''}`} onClick={closeFilterDrawer}></div>

            {/* Filter Sidebar */}
            <div className={`filter-sidebar ${isFilterOpen ? 'open' : ''}`}>
                <button className="filter-close-btn d-lg-none" onClick={closeFilterDrawer}>
                    <i className="fas fa-times"></i>
                </button>

                <div className="filter-header">
                    <h5 className="filter-title">Filters</h5>
                    <span className="filter-subtitle">Refine your selection</span>
                </div>

                {/* Category Filter - ✅ Using publicCategories */}
                <div className="filter-group">
                    <div className="filter-group-header" onClick={() => toggleGroup('category')}>
                        <h6>Category</h6>
                        <i className={`fas fa-chevron-down filter-arrow ${openGroups.category ? 'rotated' : ''}`}></i>
                    </div>
                    <div className={`filter-options ${openGroups.category ? 'open' : ''}`}>
                        {displayCategories.length > 0 ? displayCategories.map(cat => (
                            <div key={cat.id} className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    value={cat.id}
                                    id={`cat_${cat.id}`}
                                    checked={filters?.categories?.includes(cat.id) || false}
                                    onChange={(e) => {
                                        dispatch(setCategoryFilter(parseInt(e.target.value)));
                                        handleFilterChange();
                                    }}
                                />
                                <label className="form-check-label" htmlFor={`cat_${cat.id}`}>
                                    {cat.name}
                                </label>
                            </div>
                        )) : (
                            <div className="text-muted small">No categories available</div>
                        )}
                    </div>
                </div>

                {/* Brand Filter - ✅ Using publicBrands */}
                <div className="filter-group">
                    <div className="filter-group-header" onClick={() => toggleGroup('brand')}>
                        <h6>Brand</h6>
                        <i className={`fas fa-chevron-down filter-arrow ${openGroups.brand ? 'rotated' : ''}`}></i>
                    </div>
                    <div className={`filter-options ${openGroups.brand ? 'open' : ''}`}>
                        {displayBrands.length > 0 ? displayBrands.map(brand => (
                            <div key={brand.id} className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    value={brand.id}
                                    id={`brand_${brand.id}`}
                                    checked={filters?.brands?.includes(brand.id) || false}
                                    onChange={(e) => {
                                        dispatch(setBrandFilter(parseInt(e.target.value)));
                                        handleFilterChange();
                                    }}
                                />
                                <label className="form-check-label" htmlFor={`brand_${brand.id}`}>
                                    {brand.name}
                                </label>
                            </div>
                        )) : (
                            <div className="text-muted small">No brands available</div>
                        )}
                    </div>
                </div>

                {/* Skin Type Filter - ✅ Using publicSkinTypes */}
                <div className="filter-group">
                    <div className="filter-group-header" onClick={() => toggleGroup('skin')}>
                        <h6>Skin Type</h6>
                        <i className={`fas fa-chevron-down filter-arrow ${openGroups.skin ? 'rotated' : ''}`}></i>
                    </div>
                    <div className={`filter-options ${openGroups.skin ? 'open' : ''}`}>
                        {displaySkinTypes.length > 0 ? displaySkinTypes.map(skin => (
                            <div key={skin.id} className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    value={skin.id}
                                    id={`skin_${skin.id}`}
                                    checked={filters?.skinTypes?.includes(skin.id) || false}
                                    onChange={(e) => {
                                        dispatch(setSkinTypeFilter(parseInt(e.target.value)));
                                        handleFilterChange();
                                    }}
                                />
                                <label className="form-check-label" htmlFor={`skin_${skin.id}`}>
                                    {skin.name}
                                </label>
                            </div>
                        )) : (
                            <div className="text-muted small">No skin types available</div>
                        )}
                    </div>
                </div>

                {/* Price Filter */}
                <div className="filter-group">
                    <div className="filter-group-header" onClick={() => toggleGroup('price')}>
                        <h6>Price Range</h6>
                        <i className={`fas fa-chevron-down filter-arrow ${openGroups.price ? 'rotated' : ''}`}></i>
                    </div>
                    <div className={`filter-options price-range-container ${openGroups.price ? 'open' : ''}`}>
                        <div className="price-range">
                            <span className="price-label">0 MMK</span>
                            <input
                                type="range"
                                className="price-slider"
                                min="0"
                                max="300000"
                                step="5000"
                                value={priceValue}
                                onChange={handlePriceChange}
                            />
                            <span className="price-label">300,000 MMK</span>
                        </div>
                        <div className="price-values">
                            <div className="price-value">
                                <span className="price-value-label">Min</span>
                                <span className="price-value-number" id="minPrice">0 MMK</span>
                            </div>
                            <div className="price-value">
                                <span className="price-value-label">Max</span>
                                <span className="price-value-number" id="maxPrice">{priceValue.toLocaleString()} MMK</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Buttons */}
                <div className="filter-buttons">
                    <button className="btn-filter" onClick={() => {
                        handleFilterChange();
                        if (window.innerWidth < 992) closeFilterDrawer();
                    }}>
                        <i className="fas fa-filter me-2"></i>Apply Filters
                    </button>
                    <button className="btn-reset" onClick={() => {
                        handleResetFilters();
                        if (window.innerWidth < 992) closeFilterDrawer();
                    }}>
                        <i className="fas fa-redo-alt me-2"></i>Reset
                    </button>
                </div>
            </div>
        </>
    );
}

export default FilterSidebar;