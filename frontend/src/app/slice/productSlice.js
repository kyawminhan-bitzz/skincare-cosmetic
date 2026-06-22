import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ==================== PRODUCT APIs ====================

// Fetch Products (Public)
export const fetchProducts = createAsyncThunk(
    'products/fetchProducts',
    async () => {
        const response = await api.get('/products/all');
        return response.data;
    }
);

// Fetch Products by Category
export const fetchProductsByCategory = createAsyncThunk(
    'products/fetchProductsByCategory',
    async (categoryId) => {
        const response = await api.get(`/products/by-category/${categoryId}`);
        return { data: response.data, categoryId };
    }
);

// Fetch Products by Brand
export const fetchProductsByBrand = createAsyncThunk(
    'products/fetchProductsByBrand',
    async (brandId) => {
        const response = await api.get(`/products/by-brand/${brandId}`);
        return response.data;
    }
);

// Fetch Products by Price
export const fetchProductsByPrice = createAsyncThunk(
    'products/fetchProductsByPrice',
    async ({ min, max }) => {
        const response = await api.get(`/products/by-price?minPrice=${min}&maxPrice=${max}`);
        return response.data;
    }
);


// Create Product (Admin only - needs token)
export const createProduct = createAsyncThunk(
    'products/createProduct',
    async (formData, { rejectWithValue }) => {
        console.log("📤 createProduct called with FormData");
        
        for (let pair of formData.entries()) {
            if (pair[0] === 'image') {
                console.log(`   ✅ ${pair[0]}:`, pair[1]?.name, pair[1]?.size);
            } else {
                console.log(`   ${pair[0]}:`, pair[1]);
            }
        }
        
        try {
            const response = await api.post('/admin/products/create', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            console.log("✅ Product created:", response.data);
            return response.data;
        } catch (error) {
            console.error("❌ Product creation failed:", error);
            if (error.response) {
                console.error("Server response:", error.response.data);
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue(error.message);
        }
    }
);

// Update Product (Admin only - needs token)
export const updateProduct = createAsyncThunk(
    'products/updateProduct',
    async ({ id, formData }, { rejectWithValue }) => {
        console.log("📤 updateProduct called with ID:", id);
        
        for (let pair of formData.entries()) {
            if (pair[0] === 'image') {
                console.log(`   ✅ ${pair[0]}:`, pair[1]?.name);
            } else {
                console.log(`   ${pair[0]}:`, pair[1]);
            }
        }
        
        try {
            const response = await api.put(`/admin/products/update/${id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            console.log("✅ Product updated:", response.data);
            return response.data;
        } catch (error) {
            console.error("❌ Product update failed:", error);
            if (error.response) {
                console.error("Server response:", error.response.data);
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue(error.message);
        }
    }
);

// Delete Product (Admin only - needs token)
export const deleteProduct = createAsyncThunk(
    'products/deleteProduct',
    async (id, { rejectWithValue }) => {
        try {
            const response = await api.delete(`/admin/products/delete/${id}`);
            console.log("✅ Product deleted:", response.data);
            return { id, message: response.data };
        } catch (error) {
            console.error("❌ Product delete failed:", error);
            if (error.response) {
                return rejectWithValue(error.response.data);
            }
            return rejectWithValue(error.message);
        }
    }
);

// ========== INITIAL STATE ==========
const initialState = {
    items: [],
    filteredItems: [],
    currentProduct: null,
    // REMOVED: categories, brands, skinTypes (use their own slices)
    loading: false,
    error: null,
    productsFetched: false,
    filters: {
        categories: [],
        brands: [],
        skinTypes: [],
        minPrice: 0,
        maxPrice: 300000.00,
    },
    sortBy: 'default',
};

// ========== HELPER FUNCTION ==========
const applyFiltersHelper = (state) => {
    let filtered = [...state.items];

    // Category filter (many-to-many)
    if (state.filters.categories.length > 0) {
        filtered = filtered.filter(product => {
            const productCategoryIds = product.categories?.map(cat => cat.id) || [];
            return state.filters.categories.some(filterId =>
                productCategoryIds.includes(filterId)
            );
        });
    }

    // SkinType filter (many-to-many)
    if (state.filters.skinTypes.length > 0) {
        filtered = filtered.filter(product => {
            const productSkinTypeIds = product.skinTypes?.map(st => st.id) || [];
            return state.filters.skinTypes.some(filterId =>
                productSkinTypeIds.includes(filterId)
            );
        });
    }

    // Brand filter
    if (state.filters.brands.length > 0) {
        filtered = filtered.filter(product => {
            const productBrandId = product.brand?.id;
            return state.filters.brands.includes(productBrandId);
        });
    }

    // Price filter
    filtered = filtered.filter(product =>
        product.price >= state.filters.minPrice && product.price <= state.filters.maxPrice
    );

    state.filteredItems = filtered;
};

// ========== SLICE ==========
const productSlice = createSlice({
    name: 'products',
    initialState,
    reducers: {
        setCategoryFilter: (state, action) => {
            const categoryId = action.payload;
            if (state.filters.categories.includes(categoryId)) {
                state.filters.categories = state.filters.categories.filter(id => id !== categoryId);
            } else {
                state.filters.categories.push(categoryId);
            }
            applyFiltersHelper(state);
        },

        setBrandFilter: (state, action) => {
            const brandId = action.payload;
            if (state.filters.brands.includes(brandId)) {
                state.filters.brands = state.filters.brands.filter(id => id !== brandId);
            } else {
                state.filters.brands.push(brandId);
            }
            applyFiltersHelper(state);
        },

        setSkinTypeFilter: (state, action) => {
            const skinTypeId = action.payload;
            if (state.filters.skinTypes.includes(skinTypeId)) {
                state.filters.skinTypes = state.filters.skinTypes.filter(id => id !== skinTypeId);
            } else {
                state.filters.skinTypes.push(skinTypeId);
            }
            applyFiltersHelper(state);
        },

        setPriceFilter: (state, action) => {
            state.filters.minPrice = action.payload.min;
            state.filters.maxPrice = action.payload.max;
            applyFiltersHelper(state);
        },

        resetFilters: (state) => {
            state.filters = {
                categories: [],
                brands: [],
                skinTypes: [],
                minPrice: 0,
                maxPrice: 300000.00,
            };
            state.sortBy = 'default';
            applyFiltersHelper(state);
        },

        setSortBy: (state, action) => {
            state.sortBy = action.payload;
            const sortBy = action.payload;

            if (sortBy === 'price_asc') {
                state.filteredItems.sort((a, b) => a.price - b.price);
            } else if (sortBy === 'price_desc') {
                state.filteredItems.sort((a, b) => b.price - a.price);
            } else if (sortBy === 'name_asc') {
                state.filteredItems.sort((a, b) => a.name.localeCompare(b.name));
            }
        },

        applyAllFilters: (state) => {
            applyFiltersHelper(state);
        },
    },
    extraReducers: (builder) => {
        builder
            // ========== FETCH PRODUCTS ==========
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
                state.filteredItems = action.payload;
                state.productsFetched = true;
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.productsFetched = false;
            })
            
            // ========== FETCH PRODUCTS BY CATEGORY ==========
            .addCase(fetchProductsByCategory.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchProductsByCategory.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data;
                state.filteredItems = action.payload.data;
            })
            .addCase(fetchProductsByCategory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            
            // ========== CREATE PRODUCT ==========
            .addCase(createProduct.pending, (state) => {
                state.loading = true;
            })
            .addCase(createProduct.fulfilled, (state, action) => {
                state.loading = false;
                state.items.unshift(action.payload);
                state.filteredItems = state.items;
            })
            .addCase(createProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })
            
            // ========== UPDATE PRODUCT ==========
            .addCase(updateProduct.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateProduct.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.items.findIndex(item => item.id === action.payload.id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
                state.filteredItems = state.items;
            })
            .addCase(updateProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })
            
            // ========== DELETE PRODUCT ==========
            .addCase(deleteProduct.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteProduct.fulfilled, (state, action) => {
                state.loading = false;
                state.items = state.items.filter(item => item.id !== action.payload.id);
                state.filteredItems = state.items;
            })
            .addCase(deleteProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            });
    },
});

export const {
    setCategoryFilter,
    setBrandFilter,
    setSkinTypeFilter,
    setPriceFilter,
    resetFilters,
    setSortBy,
    applyAllFilters,
} = productSlice.actions;

export default productSlice.reducer;