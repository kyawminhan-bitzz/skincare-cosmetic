import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminSkinTypes, createSkinType, updateSkinType, deleteSkinType } from '../../app/slice/skinTypeSlice';
import toast from 'react-hot-toast';

function AdminSkinTypes() {
    const dispatch = useDispatch();
    const { skinTypes, loading, fetched, error } = useSelector(state => state.skinTypes);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingSkinType, setEditingSkinType] = useState(null);
    const [formData, setFormData] = useState({ name: '', slug: '', description: '' });
    const [errors, setErrors] = useState({});
    
    // Use ref to track if we already tried to fetch
    const hasFetched = useRef(false);

    // ONLY fetch once, even if error occurs
    useEffect(() => {
        if (!hasFetched.current && !fetched) {
            hasFetched.current = true;
            console.log('🟢 Fetching admin skin types...');
            dispatch(fetchAdminSkinTypes());
        }
    }, [dispatch, fetched]);

    // Show error if any
    useEffect(() => {
        if (error && error !== 'Rejected') {
            toast.error(`Failed to load skin types: ${error}`);
        }
    }, [error]);

    const filteredSkinTypes = (skinTypes || []).filter(skin =>
        skin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        skin.slug?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalSkinTypes = skinTypes?.length || 0;
    const activeSkinTypes = skinTypes?.filter(s => s.status === 'Active').length || 0;
    const totalProducts = skinTypes?.reduce((sum, s) => sum + (s.productCount || 0), 0) || 0;

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name?.trim()) newErrors.name = 'Skin type name is required';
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

    const handleEditClick = (skin) => {
        setEditingSkinType(skin);
        setFormData({
            name: skin.name,
            slug: skin.slug,
            description: skin.description || ''
        });
        setErrors({});
    };

    const handleAddSkinType = async () => {
        if (!validateForm()) return;
        try {
            await dispatch(createSkinType({
                name: formData.name,
                slug: formData.slug,
                description: formData.description,
                status: 'Active'
            })).unwrap();
            toast.success(`Skin type "${formData.name}" created! 🏷️`);
            setFormData({ name: '', slug: '', description: '' });
            setShowAddModal(false);
            // Refresh the list after adding
            dispatch(fetchAdminSkinTypes());
        } catch (error) {
            toast.error('Failed to create skin type');
        }
    };

    const handleUpdateSkinType = async () => {
        if (!validateForm()) return;
        try {
            await dispatch(updateSkinType({
                id: editingSkinType.id,
                skinTypeData: {
                    name: formData.name,
                    slug: formData.slug,
                    description: formData.description
                }
            })).unwrap();
            toast.success(`Skin type "${formData.name}" updated! ✏️`);
            setEditingSkinType(null);
            setFormData({ name: '', slug: '', description: '' });
            // Refresh the list after updating
            dispatch(fetchAdminSkinTypes());
        } catch (error) {
            toast.error('Failed to update skin type');
        }
    };

    const handleDeleteSkinType = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            try {
                await dispatch(deleteSkinType(id)).unwrap();
                toast.success(`Skin type "${name}" deleted! 🗑️`);
                // Refresh the list after deleting
                dispatch(fetchAdminSkinTypes());
            } catch (error) {
                toast.error('Failed to delete skin type');
            }
        }
    };

    const handleToggleStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
        try {
            await dispatch(updateSkinType({
                id,
                skinTypeData: { status: newStatus }
            })).unwrap();
            toast.success(`Status updated to ${newStatus}`);
            // Refresh the list after status change
            dispatch(fetchAdminSkinTypes());
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const closeModal = () => {
        setShowAddModal(false);
        setEditingSkinType(null);
        setFormData({ name: '', slug: '', description: '' });
        setErrors({});
    };

    if (loading && skinTypes?.length === 0 && !fetched) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border" style={{ color: '#D4A574' }} role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Loading skin types...</p>
            </div>
        );
    }

    // Show error message if not authenticated
    if (error && skinTypes?.length === 0 && !loading && !fetched) {
        return (
            <div className="text-center py-5">
                <div className="alert alert-danger">
                    <i className="fas fa-exclamation-triangle"></i> 
                    Failed to load skin types. Please make sure you are logged in as Admin.
                </div>
                <button className="btn-glow" onClick={() => window.location.href = '/'}>
                    Go to Home
                </button>
            </div>
        );
    }

    return (
        <div>
            <div className="section-header">
                <h3>Skin Types Management</h3>
                <button className="btn-edit" onClick={() => setShowAddModal(true)}>
                    <i className="fas fa-plus"></i> Add Skin Type
                </button>
            </div>

            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card"><div className="stat-value">{totalSkinTypes}</div><div className="stat-label">Total Skin Types</div></div>
                <div className="stat-card"><div className="stat-value">{activeSkinTypes}</div><div className="stat-label">Active</div></div>
                <div className="stat-card"><div className="stat-value">{totalProducts}</div><div className="stat-label">Total Products</div></div>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <input
                    type="text"
                    placeholder="Search skin types..."
                    className="form-control"
                    style={{ maxWidth: '300px', borderRadius: '30px', padding: '10px 18px' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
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
                        {filteredSkinTypes.length === 0 ? (
                            <tr><td colSpan="6" className="text-center py-4">No skin types found</td></tr>
                        ) : (
                            filteredSkinTypes.map(skin => (
                                <tr key={skin.id}>
                                    <td style={{ fontWeight: '500' }}>{skin.id}</td>
                                    <td style={{ fontWeight: '500' }}>{skin.name}</td>
                                    <td><code>{skin.slug}</code></td>
                                    <td>{skin.productCount || 0}</td>
                                    <td>
                                        <span
                                            className={`status-badge ${skin.status === 'Active' ? 'status-paid' : 'status-pending'}`}
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => handleToggleStatus(skin.id, skin.status)}
                                        >
                                            {skin.status || 'Active'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="btn-edit" onClick={() => handleEditClick(skin)}>Edit</button>
                                            <button
                                                className="btn-delete"
                                                onClick={() => handleDeleteSkinType(skin.id, skin.name)}
                                                disabled={skin.productCount > 0}
                                                style={{ opacity: skin.productCount > 0 ? 0.5 : 1 }}
                                                title={skin.productCount > 0 ? "Cannot delete skin type with products" : ""}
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
            {(showAddModal || editingSkinType) && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '450px' }}>
                        <div className="modal-header">
                            <h3>{editingSkinType ? 'Edit Skin Type' : 'Add New Skin Type'}</h3>
                            <button className="modal-close" onClick={closeModal}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Skin Type Name *</label>
                                <input type="text" className={`form-control ${errors.name ? 'error' : ''}`} value={formData.name} onChange={(e) => handleNameChange(e.target.value)} placeholder="e.g., Oily" autoFocus />
                                {errors.name && <span className="error-text">{errors.name}</span>}
                            </div>
                            <div className="form-group">
                                <label>Slug (URL) *</label>
                                <input type="text" className={`form-control ${errors.slug ? 'error' : ''}`} value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} placeholder="e.g., oily" />
                                {errors.slug && <span className="error-text">{errors.slug}</span>}
                                <span className="form-hint">Auto-generated from name</span>
                            </div>
                            <div className="form-group">
                                <label>Description (Optional)</label>
                                <textarea className="form-control" rows="3" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Description of this skin type..." />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-reset" onClick={closeModal}>Cancel</button>
                            <button type="button" className="btn-glow" onClick={editingSkinType ? handleUpdateSkinType : handleAddSkinType}>
                                {editingSkinType ? 'Update Skin Type' : 'Create Skin Type'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminSkinTypes;