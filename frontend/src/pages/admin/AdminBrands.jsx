import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchAdminBrands,  
    createBrand,
    updateBrand,
    deleteBrand
} from '../../app/slice/brandSlice';
import toast from 'react-hot-toast';

function AdminBrands() {
    const dispatch = useDispatch();
    const { brands, loading, fetched: brandsFetched } = useSelector(state => state.brands);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingBrand, setEditingBrand] = useState(null);
    const [formData, setFormData] = useState({ name: '', slug: '', description: '' });
    const [errors, setErrors] = useState({});

    // Only fetch if not already fetched (using ADMIN endpoint)
    useEffect(() => {
        if (!brandsFetched) {
            dispatch(fetchAdminBrands());  // CHANGE: fetchBrands → fetchAdminBrands
        }
    }, [dispatch, brandsFetched]);

    // Filter directly from Redux state
    const filteredBrands = (brands || []).filter(brand =>
        brand.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        brand.slug?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Stats from Redux state (productCount will be available now)
    const totalBrands = brands?.length || 0;
    const activeBrands = brands?.filter(b => b.status === 'Active').length || 0;
    const totalProducts = brands?.reduce((sum, b) => sum + (b.productCount || 0), 0) || 0;

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name?.trim()) newErrors.name = 'Brand name is required';
        if (!formData.slug?.trim()) newErrors.slug = 'Slug is required';
        if (formData.slug && !/^[a-z0-9-]+$/.test(formData.slug)) {
            newErrors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const generateSlug = (name) => {
        return name.toLowerCase()
            .replace(/ /g, '-')
            .replace(/[^\w-]+/g, '')
            .replace(/--+/g, '-');
    };

    const handleNameChange = (name) => {
        setFormData({ ...formData, name, slug: generateSlug(name) });
        if (errors.name) setErrors({ ...errors, name: '' });
    };

    const handleEditClick = (brand) => {
        setEditingBrand(brand);
        setFormData({
            name: brand.name,
            slug: brand.slug,
            description: brand.description || ''
        });
        setErrors({});
    };

    // Refresh from backend after add/update/delete (using ADMIN endpoint)
    const refreshData = () => {
        dispatch(fetchAdminBrands());  // 🔥 CHANGE: fetchBrands → fetchAdminBrands
    };

    const handleAddBrand = async () => {
        if (!validateForm()) return;

        try {
            await dispatch(createBrand({
                name: formData.name,
                slug: formData.slug,
                description: formData.description,
                status: 'Active'
            })).unwrap();

            toast.success(`Brand "${formData.name}" created! 🏷️`);
            setFormData({ name: '', slug: '', description: '' });
            setShowAddModal(false);
            refreshData();
        } catch (error) {
            toast.error('Failed to create brand');
        }
    };

    const handleUpdateBrand = async () => {
        if (!validateForm()) return;

        try {
            await dispatch(updateBrand({
                id: editingBrand.id,
                brandData: {
                    name: formData.name,
                    slug: formData.slug,
                    description: formData.description
                }
            })).unwrap();

            toast.success(`Brand "${formData.name}" updated! ✏️`);
            setEditingBrand(null);
            setFormData({ name: '', slug: '', description: '' });
            refreshData();
        } catch (error) {
            toast.error('Failed to update brand');
        }
    };

    const handleDeleteBrand = async (id, brandName) => {
        if (window.confirm(`Are you sure you want to delete "${brandName}"?`)) {
            try {
                await dispatch(deleteBrand(id)).unwrap();
                toast.success(`Brand "${brandName}" deleted! 🗑️`);
                refreshData();
            } catch (error) {
                toast.error('Failed to delete brand');
            }
        }
    };

    const handleToggleStatus = async (id, currentStatus, brandName) => {
        const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
        try {
            await dispatch(updateBrand({
                id,
                brandData: { status: newStatus }
            })).unwrap();

            toast.success(`${brandName} is now ${newStatus}`);
            refreshData();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const closeModal = () => {
        setShowAddModal(false);
        setEditingBrand(null);
        setFormData({ name: '', slug: '', description: '' });
        setErrors({});
    };

    if (loading && brands?.length === 0) {
        return <div className="text-center py-5">Loading brands...</div>;
    }

    return (
        <div>
            <div className="section-header">
                <h3>Brands Management</h3>
                <button className="btn-edit" onClick={() => setShowAddModal(true)}>
                    <i className="fas fa-plus"></i> Add Brand
                </button>
            </div>

            {/* Stats Summary */}
            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                    <div className="stat-value">{totalBrands}</div>
                    <div className="stat-label">Total Brands</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{activeBrands}</div>
                    <div className="stat-label">Active</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{totalProducts}</div>
                    <div className="stat-label">Total Products</div>
                </div>
            </div>

            {/* Search */}
            <div style={{ marginBottom: '20px' }}>
                <input
                    type="text"
                    placeholder="Search brands..."
                    className="form-control"
                    style={{ maxWidth: '300px', borderRadius: '30px', padding: '10px 18px' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Brands Table */}
            <div className="recent-orders">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Slug</th>
                            <th>Products</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredBrands.length === 0 ? (
                            <tr><td colSpan="6" className="text-center py-4">No brands found</td></tr>
                        ) : (
                            filteredBrands.map(brand => (
                                <tr key={brand.id}>
                                    <td style={{ fontWeight: '500' }}>{brand.id}</td>
                                    <td style={{ fontWeight: '500' }}>{brand.name}</td>
                                    <td><code style={{ background: '#F9F5F0', padding: '2px 8px', borderRadius: '12px' }}>{brand.slug}</code></td>
                                    <td>{brand.productCount || 0}</td>
                                    <td>
                                        <span
                                            className={`status-badge ${brand.status === 'Active' ? 'status-paid' : 'status-pending'}`}
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => handleToggleStatus(brand.id, brand.status, brand.name)}
                                        >
                                            {brand.status || 'Active'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="btn-edit" onClick={() => handleEditClick(brand)}>Edit</button>
                                            <button
                                                className="btn-delete"
                                                onClick={() => handleDeleteBrand(brand.id, brand.name)}
                                                disabled={brand.productCount > 0}
                                                style={{ opacity: brand.productCount > 0 ? 0.5 : 1 }}
                                                title={brand.productCount > 0 ? "Cannot delete brand with products" : ""}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Modal */}
            {(showAddModal || editingBrand) && (
                <div className="modal-overlay">
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
                        <div className="modal-header">
                            <h3>{editingBrand ? 'Edit Brand' : 'Add New Brand'}</h3>
                            <button className="modal-close" onClick={closeModal}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Brand Name *</label>
                                <input type="text" className={`form-control ${errors.name ? 'error' : ''}`} value={formData.name} onChange={(e) => handleNameChange(e.target.value)} placeholder="e.g., The Ordinary" />
                                {errors.name && <span className="error-text">{errors.name}</span>}
                            </div>
                            <div className="form-group">
                                <label>Slug (URL) *</label>
                                <input type="text" className={`form-control ${errors.slug ? 'error' : ''}`} value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} placeholder="e.g., the-ordinary" />
                                {errors.slug && <span className="error-text">{errors.slug}</span>}
                                <span className="form-hint">Auto-generated from name</span>
                            </div>
                            <div className="form-group">
                                <label>Description (Optional)</label>
                                <textarea className="form-control" rows="3" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Brand description..." />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-reset" onClick={closeModal}>Cancel</button>
                            <button type="button" className="btn-glow" onClick={editingBrand ? handleUpdateBrand : handleAddBrand}>
                                {editingBrand ? 'Update Brand' : 'Create Brand'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminBrands;