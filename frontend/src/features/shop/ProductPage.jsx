import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../app/slice/productSlice';
import { fetchCategories } from '../app/slice/categorySlice';
import { fetchBrands } from '../app/slice/brandSlice';
import { fetchSkinTypes } from '../app/slice/skintypeSlice';
import FilterSidebar from '../features/shop/FilterSidebar';
import ProductGrid from '../features/shop/ProductGrid';
import ShopHeader from '../features/shop/ShopHeader';

function ProductsPage() {
    const dispatch = useDispatch();
    const { filteredItems, loading, productsFetched } = useSelector(state => state.products);
    // Get flags from their own slices
    const { fetched: categoriesFetched } = useSelector(state => state.categories);
    const { fetched: brandsFetched } = useSelector(state => state.brands);
    const { fetched: skinTypesFetched } = useSelector(state => state.skinTypes);
    const hasFetched = useRef(false);

    useEffect(() => {
        if (!hasFetched.current) {
            hasFetched.current = true;
            
            if (!productsFetched) {
                dispatch(fetchProducts());
            }
            if (!categoriesFetched) {
                dispatch(fetchCategories());
            }
            if (!brandsFetched) {
                dispatch(fetchBrands());
            }
            if (!skinTypesFetched) {
                dispatch(fetchSkinTypes());
            }
        }
    }, [dispatch, productsFetched, categoriesFetched, brandsFetched, skinTypesFetched]);

    if (loading && filteredItems.length === 0) {
        return (
            <div className="text-center py-5" style={{ marginTop: '100px' }}>
                <div className="spinner-border" style={{ color: '#D4A574' }} role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3" style={{ color: '#A89F94' }}>Loading luxury products...</p>
            </div>
        );
    }

    return (
        <div className="container py-5" style={{ marginTop: '80px' }}>
            <ShopHeader />
            <div className="row g-4">
                <div className="col-lg-3">
                    <FilterSidebar />
                </div>
                <div className="col-lg-9">
                    <ProductGrid products={filteredItems} />
                </div>
            </div>
        </div>
    );
}

export default ProductsPage;