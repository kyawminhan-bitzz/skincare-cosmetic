// src/pages/admin/AdminCategories.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchAdminCategories,  
    createCategory,
    updateCategory,
    deleteCategory
} from '../../app/slice/categorySlice';
import toast from 'react-hot-toast';

function AdminCategories() {
    const dispatch = useDispatch();
    const { categories, loading, fetched: categoriesFetched } = useSelector(state => state.categories);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({ name: '', slug: '' });
    const [errors, setErrors] = useState({});

    // Only fetch if not already fetched (using ADMIN endpoint)
    useEffect(() => {
        if (!categoriesFetched) {
            dispatch(fetchAdminCategories());  // CHANGE: fetchCategories → fetchAdminCategories
        }
    }, [dispatch, categoriesFetched]);

    // Filter directly from Redux state
    const filteredCategories = (categories || []).filter(cat =>
        cat.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cat.slug?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Stats from Redux state (productCount will be available now)
    const totalCategories = categories?.length || 0;
    const activeCategories = categories?.filter(c => c.status === 'Active').length || 0;
    const totalProducts = categories?.reduce((sum, c) => sum + (c.productCount || 0), 0) || 0;

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name?.trim()) newErrors.name = 'Category name is required';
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

    const handleEditClick = (category) => {
        setEditingCategory(category);
        setFormData({ name: category.name, slug: category.slug });
        setErrors({});
    };

    // Refresh from backend after add/update/delete (using ADMIN endpoint)
    const refreshData = () => {
        dispatch(fetchAdminCategories());  // 🔥 CHANGE: fetchCategories → fetchAdminCategories
    };

    const handleAddCategory = async () => {
        if (!validateForm()) return;

        try {
            await dispatch(createCategory({
                name: formData.name,
                slug: formData.slug,
                status: 'Active'
            })).unwrap();

            toast.success(`Category "${formData.name}" created! 📁`);
            setFormData({ name: '', slug: '' });
            setShowAddModal(false);
            refreshData();
        } catch (error) {
            toast.error('Failed to create category');
        }
    };

    const handleUpdateCategory = async () => {
        if (!validateForm()) return;

        try {
            await dispatch(updateCategory({
                id: editingCategory.id,
                categoryData: {
                    name: formData.name,
                    slug: formData.slug
                }
            })).unwrap();

            toast.success(`Category "${formData.name}" updated! ✏️`);
            setEditingCategory(null);
            setFormData({ name: '', slug: '' });
            refreshData();
        } catch (error) {
            toast.error('Failed to update category');
        }
    };

    const handleDeleteCategory = async (id, categoryName) => {
        if (window.confirm(`Are you sure you want to delete "${categoryName}"?`)) {
            try {
                await dispatch(deleteCategory(id)).unwrap();
                toast.success(`Category "${categoryName}" deleted! 🗑️`);
                refreshData();
            } catch (error) {
                toast.error(error.response?.data || 'Failed to delete category');
            }
        }
    };

    const handleToggleStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
        try {
            await dispatch(updateCategory({
                id,
                categoryData: { status: newStatus }
            })).unwrap();
            toast.success(`Status updated to ${newStatus}`);
            refreshData();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const closeModal = () => {
        setShowAddModal(false);
        setEditingCategory(null);
        setFormData({ name: '', slug: '' });
        setErrors({});
    };

    if (loading && categories?.length === 0) {
        return <div className="text-center py-5">Loading categories...</div>;
    }

    return (
        <div>
            <div className="section-header">
                <h3>Categories Management</h3>
                <button className="btn-edit" onClick={() => setShowAddModal(true)}>
                    <i className="fas fa-plus"></i> Add Category
                </button>
            </div>

            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card"><div className="stat-value">{totalCategories}</div><div className="stat-label">Total Categories</div></div>
                <div className="stat-card"><div className="stat-value">{activeCategories}</div><div className="stat-label">Active</div></div>
                <div className="stat-card"><div className="stat-value">{totalProducts}</div><div className="stat-label">Total Products</div></div>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <input type="text" placeholder="Search categories..." className="form-control" style={{ maxWidth: '300px', borderRadius: '30px', padding: '10px 18px' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>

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
                        {filteredCategories.length === 0 ? (
                            <tr><td colSpan="6" className="text-center py-4">No categories found</td></tr>
                        ) : (
                            filteredCategories.map(cat => (
                                <tr key={cat.id}>
                                    <td style={{ fontWeight: '500' }}>{cat.id}</td>
                                    <td style={{ fontWeight: '500' }}>{cat.name}</td>
                                    <td><code style={{ background: '#F9F5F0', padding: '2px 8px', borderRadius: '12px' }}>{cat.slug}</code></td>
                                    <td>{cat.productCount || 0}</td>
                                    <td>
                                        <span 
                                            className={`status-badge ${cat.status === 'Active' ? 'status-paid' : 'status-pending'}`} 
                                            style={{ cursor: 'pointer' }} 
                                            onClick={() => handleToggleStatus(cat.id, cat.status)}
                                        >
                                            {cat.status || 'Active'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="btn-edit" onClick={() => handleEditClick(cat)}>Edit</button>
                                            <button 
                                                className="btn-delete" 
                                                onClick={() => handleDeleteCategory(cat.id, cat.name)} 
                                                disabled={cat.productCount > 0} 
                                                style={{ opacity: cat.productCount > 0 ? 0.5 : 1 }} 
                                                title={cat.productCount > 0 ? "Cannot delete category with products" : ""}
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

            {/* Modal */}
            {(showAddModal || editingCategory) && (
                <div className="modal-overlay">
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
                        <div className="modal-header">
                            <h3>{editingCategory ? 'Edit Category' : 'Add New Category'}</h3>
                            <button className="modal-close" onClick={closeModal}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Category Name *</label>
                                <input 
                                    type="text" 
                                    className={`form-control ${errors.name ? 'error' : ''}`} 
                                    value={formData.name} 
                                    onChange={(e) => handleNameChange(e.target.value)} 
                                    placeholder="e.g., Serum" 
                                />
                                {errors.name && <span className="error-text">{errors.name}</span>}
                            </div>
                            <div className="form-group">
                                <label>Slug (URL) *</label>
                                <input 
                                    type="text" 
                                    className={`form-control ${errors.slug ? 'error' : ''}`} 
                                    value={formData.slug} 
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })} 
                                    placeholder="e.g., serum" 
                                />
                                {errors.slug && <span className="error-text">{errors.slug}</span>}
                                <span className="form-hint">Auto-generated from name</span>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-reset" onClick={closeModal}>Cancel</button>
                            <button type="button" className="btn-glow" onClick={editingCategory ? handleUpdateCategory : handleAddCategory}>
                                {editingCategory ? 'Update Category' : 'Create Category'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminCategories;