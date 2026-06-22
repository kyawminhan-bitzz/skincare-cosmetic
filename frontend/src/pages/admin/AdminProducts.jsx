import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, deleteProduct } from '../../app/slice/productSlice';
import { fetchCategories } from '../../app/slice/categorySlice';
import { fetchBrands } from '../../app/slice/brandSlice';
import { fetchSkinTypes } from '../../app/slice/skintypeSlice';
import ProductModal from '../../features/modals/ProductModal';
import toast from 'react-hot-toast';

function AdminProducts() {
    const dispatch = useDispatch();
    const { items, loading, productsFetched } = useSelector(state => state.products);
    
    //  Use public data for dropdown (not admin data)
    // publicCategories, publicBrands, publicSkinTypes have the data
    const { publicCategories = [], publicFetched: categoriesFetched } = useSelector(state => state.categories) || {};
    const { publicBrands = [], publicFetched: brandsFetched } = useSelector(state => state.brands) || {};
    const { publicSkinTypes = [], publicFetched: skinTypesFetched } = useSelector(state => state.skinTypes) || {};
    
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    // Debug logs
    console.log('🔍 publicCategories (for dropdown):', publicCategories);
    console.log('🔍 publicBrands (for dropdown):', publicBrands);
    console.log('🔍 publicSkinTypes (for dropdown):', publicSkinTypes);
    console.log('🔍 categoriesFetched:', categoriesFetched);
    console.log('🔍 brandsFetched:', brandsFetched);
    console.log('🔍 skinTypesFetched:', skinTypesFetched);

    // Only fetch if not already fetched
    useEffect(() => {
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
    }, [dispatch, productsFetched, categoriesFetched, brandsFetched, skinTypesFetched]);

    // Filter products
    const filteredProducts = (items || []).filter(product =>
        product.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Stats
    const totalProducts = items?.length || 0;
    const inStock = items?.filter(p => p.stock > 0).length || 0;
    const outOfStock = items?.filter(p => p.stock <= 0).length || 0;
    const totalValue = items?.reduce((sum, p) => sum + (p.price * p.stock), 0) || 0;

    const handleDelete = async (id) => {
        setDeleteConfirm(null);
        const loadingToast = toast.loading('Deleting product...');
        try {
            const result = await dispatch(deleteProduct(id)).unwrap();
            toast.dismiss(loadingToast);
            toast.success(result?.message || 'Product deleted successfully! 🗑️');
            dispatch(fetchProducts());
        } catch (error) {
            toast.dismiss(loadingToast);
            toast.error(error?.message || 'Failed to delete product');
        }
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setShowModal(true);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingProduct(null);
        dispatch(fetchProducts());
        toast.success('Product list refreshed!');
    };

    const getImageUrl = (imageUrl) => {
        if (!imageUrl) {
            return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="%23999999" stroke-width="1.5"%3E%3Crect x="2" y="2" width="20" height="20" rx="4"%3E%3C/rect%3E%3Ccircle cx="8.5" cy="8.5" r="2.5"%3E%3C/circle%3E%3Cpath d="M21 15l-5-4-3 3-4-4-5 5"%3E%3C/path%3E%3C/svg%3E';
        }
        if (imageUrl.startsWith('http')) return imageUrl;
        if (imageUrl.startsWith('/uploads')) return `http://localhost:8080${imageUrl}`;
        return `http://localhost:8080/${imageUrl}`;
    };

    if (loading && items?.length === 0) {
        return <div className="text-center py-5">Loading products...</div>;
    }

    return (
        <div>
            <div className="section-header">
                <h3>Products Management</h3>
                <button className="btn-edit" onClick={handleAdd}>
                    <i className="fas fa-plus"></i> Add New Product
                </button>
            </div>

            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card"><div className="stat-value">{totalProducts}</div><div className="stat-label">Total Products</div></div>
                <div className="stat-card"><div className="stat-value">{inStock}</div><div className="stat-label">In Stock</div></div>
                <div className="stat-card"><div className="stat-value">{outOfStock}</div><div className="stat-label">Out of Stock</div></div>
                <div className="stat-card"><div className="stat-value">{totalValue.toLocaleString()} Ks</div><div className="stat-label">Inventory Value</div></div>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <input type="text" placeholder="Search products by name..." className="form-control" style={{ maxWidth: '350px', borderRadius: '30px', padding: '10px 18px', border: '1px solid rgba(212,165,116,0.3)' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>

            <div className="recent-orders">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.length === 0 ? (
                            <tr><td colSpan="7" className="text-center py-4">No products found</td></tr>
                        ) : (
                            filteredProducts.map(product => (
                                <tr key={product.id}>
                                    <td style={{ fontWeight: '500' }}>{product.id}</td>
                                    <td><img src={getImageUrl(product.imageUrl)} alt={product.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} onError={(e) => { e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="%23F5F0E8"%3E%3Crect width="40" height="40" fill="%23F5F0E8"%3E%3Ctext x="20" y="22" text-anchor="middle" font-size="10" fill="%23D4A574"%3ENo%3C/text%3E%3C/svg%3E'; }} /></td>
                                    <td style={{ fontWeight: '500' }}>{product.name}</td>
                                    <td>{product.price?.toLocaleString()} Ks</td>
                                    <td>{product.stock}</td>
                                    <td><span className={`status-badge ${product.stock > 0 ? 'status-paid' : 'status-pending'}`}>{product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span></td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="btn-edit" onClick={() => handleEdit(product)}>Edit</button>
                                            {deleteConfirm === product.id ? (
                                                <div style={{ display: 'flex', gap: '4px' }}>
                                                    <button className="btn-confirm" onClick={() => handleDelete(product.id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '20px', cursor: 'pointer' }}>Confirm</button>
                                                    <button className="btn-cancel" onClick={() => setDeleteConfirm(null)} style={{ background: '#A89F94', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '20px', cursor: 'pointer' }}>Cancel</button>
                                                </div>
                                            ) : (
                                                <button className="btn-delete" onClick={() => setDeleteConfirm(product.id)} style={{ background: 'transparent', color: '#e74c3c', border: '1px solid #e74c3c', padding: '4px 12px', borderRadius: '20px', cursor: 'pointer' }}>Delete</button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <ProductModal 
                show={showModal} 
                onClose={handleCloseModal} 
                product={editingProduct} 
                categories={publicCategories}    // ✅ Use publicCategories
                brands={publicBrands}            // ✅ Use publicBrands
                skinTypes={publicSkinTypes}      // ✅ Use publicSkinTypes
            />
        </div>
    );
}

export default AdminProducts;