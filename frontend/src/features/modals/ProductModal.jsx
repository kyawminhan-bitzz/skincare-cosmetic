import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { createProduct, updateProduct } from '../../app/slice/productSlice';
import toast from 'react-hot-toast';

function ProductModal({ show, onClose, product, categories, brands, skinTypes }) {
    const dispatch = useDispatch();
    const isEditing = !!product;

    const [formData, setFormData] = useState({
        name: '',
        price: '',
        description: '',
        stock: '',
        brandId: '',
        categoryIds: [],
        skinTypeIds: []
    });
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    // RESET FORM WHEN MODAL CLOSES
    useEffect(() => {
        if (!show) {
            setFormData({
                name: '',
                price: '',
                description: '',
                stock: '',
                brandId: '',
                categoryIds: [],
                skinTypeIds: []
            });
            setSelectedImage(null);
            setImagePreview(null);
            setErrors({});
            setLoading(false);
        }
    }, [show]);

    // LOAD PRODUCT DATA WHEN EDITING
    useEffect(() => {
        if (show && product) {
            setFormData({
                name: product.name || '',
                price: product.price || '',
                description: product.description || '',
                stock: product.stock || '',
                brandId: product.brand?.id || '',
                categoryIds: product.categories?.map(c => c.id) || [],
                skinTypeIds: product.skinTypes?.map(s => s.id) || []
            });
            setImagePreview(product.imageUrl);
            setSelectedImage(null);
            setErrors({});
        } else if (show && !product) {
            setFormData({
                name: '',
                price: '',
                description: '',
                stock: '',
                brandId: '',
                categoryIds: [],
                skinTypeIds: []
            });
            setSelectedImage(null);
            setImagePreview(null);
            setErrors({});
        }
    }, [show, product]);

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Product name is required';
        if (!formData.price) newErrors.price = 'Price is required';
        if (formData.price && parseFloat(formData.price) <= 0) newErrors.price = 'Price must be greater than 0';
        if (!formData.stock) newErrors.stock = 'Stock is required';
        if (formData.stock && parseInt(formData.stock) < 0) newErrors.stock = 'Stock cannot be negative';
        if (!formData.brandId) newErrors.brandId = 'Please select a brand';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleCategoryChange = (e) => {
        const options = e.target.options;
        const selected = [];
        for (let i = 0; i < options.length; i++) {
            if (options[i].selected) {
                selected.push(parseInt(options[i].value));
            }
        }
        setFormData(prev => ({ ...prev, categoryIds: selected }));
    };

    const handleSkinTypeChange = (e) => {
        const options = e.target.options;
        const selected = [];
        for (let i = 0; i < options.length; i++) {
            if (options[i].selected) {
                selected.push(parseInt(options[i].value));
            }
        }
        setFormData(prev => ({ ...prev, skinTypeIds: selected }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        console.log("📸 Selected file:", file);

        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Image size must be less than 5MB');
                return;
            }
            if (!file.type.startsWith('image/')) {
                toast.error('Please select an image file');
                return;
            }
            setSelectedImage(file);

            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);

        const formDataToSend = new FormData();

        const request = {
            name: formData.name,
            price: parseFloat(formData.price),
            description: formData.description,
            stock: parseInt(formData.stock),
            brandId: parseInt(formData.brandId),
            categoryIds: formData.categoryIds.map(id => parseInt(id)),
            skinTypeIds: formData.skinTypeIds.map(id => parseInt(id))
        };

        formDataToSend.append('product', new Blob([JSON.stringify(request)], { type: 'application/json' }));

        if (selectedImage) {
            formDataToSend.append('image', selectedImage);
        }

        try {
            if (isEditing) {
                await dispatch(updateProduct({
                    id: product.id,
                    formData: formDataToSend
                })).unwrap();
                toast.success('Product updated successfully!');
            } else {
                await dispatch(createProduct(formDataToSend)).unwrap();
                toast.success('Product created successfully!');
            }
            onClose();
        } catch (error) {
            console.error('Error saving product:', error);
            if (error.response) {
                toast.error(`Server error: ${error.response.data?.message || 'Something went wrong'}`);
            } else {
                toast.error(error.message || 'Failed to save product');
            }
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    // Ensure categories, brands, skinTypes are arrays
    const availableCategories = categories || [];
    const availableBrands = brands || [];
    const availableSkinTypes = skinTypes || [];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{isEditing ? 'Edit Product' : 'Create New Product'}</h3>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} style={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden'
                }}>
                    <div className="modal-body" style={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: '20px 24px'
                    }}>
                        <div className="form-row" style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Product Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    className={`form-control ${errors.name ? 'error' : ''}`}
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Enter product name"
                                />
                                {errors.name && <span className="error-text">{errors.name}</span>}
                            </div>

                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Price (MMK) *</label>
                                <input
                                    type="number"
                                    name="price"
                                    className={`form-control ${errors.price ? 'error' : ''}`}
                                    value={formData.price}
                                    onChange={handleInputChange}
                                    placeholder="0"
                                />
                                {errors.price && <span className="error-text">{errors.price}</span>}
                            </div>
                        </div>

                        <div className="form-row" style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Stock *</label>
                                <input
                                    type="number"
                                    name="stock"
                                    className={`form-control ${errors.stock ? 'error' : ''}`}
                                    value={formData.stock}
                                    onChange={handleInputChange}
                                    placeholder="0"
                                />
                                {errors.stock && <span className="error-text">{errors.stock}</span>}
                            </div>

                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Brand *</label>
                                <select
                                    name="brandId"
                                    className={`form-control ${errors.brandId ? 'error' : ''}`}
                                    value={formData.brandId}
                                    onChange={handleInputChange}
                                >
                                    <option value="">Select Brand</option>
                                    {availableBrands.map(brand => (
                                        <option key={brand.id} value={brand.id}>{brand.name}</option>
                                    ))}
                                </select>
                                {errors.brandId && <span className="error-text">{errors.brandId}</span>}
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label>Description</label>
                            <textarea
                                name="description"
                                className="form-control"
                                rows="3"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Product description..."
                            />
                        </div>

                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label>Product Image</label>
                            <input type="file" className="form-control" accept="image/*" onChange={handleImageChange} />
                            {imagePreview && (
                                <div className="image-preview" style={{ marginTop: '10px', position: 'relative', display: 'inline-block' }}>
                                    <img src={imagePreview} alt="Preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
                                    <button
                                        type="button"
                                        className="remove-image"
                                        onClick={() => {
                                            setSelectedImage(null);
                                            setImagePreview(null);
                                        }}
                                        style={{
                                            position: 'absolute',
                                            top: '-8px',
                                            right: '-8px',
                                            background: '#e74c3c',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '50%',
                                            width: '20px',
                                            height: '20px',
                                            cursor: 'pointer',
                                            fontSize: '12px'
                                        }}
                                    >×</button>
                                </div>
                            )}
                        </div>

                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label>Categories (Hold Ctrl to select multiple)</label>
                            <select
                                multiple
                                className="form-control"
                                value={formData.categoryIds.map(String)}
                                onChange={handleCategoryChange}
                                size="4"
                            >
                                {availableCategories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                            <small className="form-text text-muted">Hold Ctrl (Windows) or Cmd (Mac) to select multiple</small>
                        </div>

                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label>Skin Types (Hold Ctrl to select multiple)</label>
                            <select
                                multiple
                                className="form-control"
                                value={formData.skinTypeIds.map(String)}
                                onChange={handleSkinTypeChange}
                                size="4"
                            >
                                {availableSkinTypes.map(skin => (
                                    <option key={skin.id} value={skin.id}>{skin.name}</option>
                                ))}
                            </select>
                            <small className="form-text text-muted">Hold Ctrl (Windows) or Cmd (Mac) to select multiple</small>
                        </div>
                    </div>

                    <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '16px 24px', borderTop: '1px solid #eee' }}>
                        <button type="button" className="btn-reset" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-glow" disabled={loading}>
                            {loading ? 'Saving...' : (isEditing ? 'Update Product' : 'Create Product')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ProductModal;