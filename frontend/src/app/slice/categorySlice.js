import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// PUBLIC ENDPOINT - for FilterSidebar, ShopPage (no token needed, no productCount)
export const fetchCategories = createAsyncThunk(
    'categories/fetchCategories',
    async () => {
        const response = await api.get('/categories/all');
        console.log('📦 Public Categories loaded:', response.data?.length);
        return response.data;
    }
);

// ADMIN ENDPOINT - for AdminCategories (needs token, returns productCount)
export const fetchAdminCategories = createAsyncThunk(
    'categories/fetchAdminCategories',
    async () => {
        const response = await api.get('/admin/categories');
        console.log('📦 Admin Categories loaded with productCount:', response.data?.length);
        return response.data;
    }
);

// Create category - Admin only (needs token)
export const createCategory = createAsyncThunk(
    'categories/createCategory',
    async (categoryData) => {
        const response = await api.post('/admin/categories/create', categoryData);
        return response.data;
    }
);

// Update category - Admin only
export const updateCategory = createAsyncThunk(
    'categories/updateCategory',
    async ({ id, categoryData }) => {
        const response = await api.put(`/admin/categories/update/${id}`, categoryData);
        return response.data;
    }
);

// Delete category - Admin only
export const deleteCategory = createAsyncThunk(
    'categories/deleteCategory',
    async (id) => {
        await api.delete(`/admin/categories/delete/${id}`);
        return id;
    }
);

const initialState = {
    categories: [],           // For Admin panel (has productCount)
    publicCategories: [],     // For FilterSidebar, ShopPage (no productCount)
    loading: false,
    error: null,
    fetched: false,           // For admin endpoint
    publicFetched: false,     // For public endpoint
};

const categorySlice = createSlice({
    name: 'categories',
    initialState,
    reducers: {
        clearCategoryError: (state) => {
            state.error = null;
        },
        resetCategories: (state) => {
            state.categories = [];
            state.publicCategories = [];
            state.fetched = false;
            state.publicFetched = false;
        }
    },
    extraReducers: (builder) => {
        builder
            // ========== PUBLIC ENDPOINT (for FilterSidebar, ShopPage) ==========
            .addCase(fetchCategories.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.loading = false;
                state.publicCategories = action.payload;
                state.publicFetched = true;
                console.log('✅ Public categories saved:', action.payload?.length);
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.publicFetched = false;
            })
            
            // ========== ADMIN ENDPOINT (for AdminCategories) ==========
            .addCase(fetchAdminCategories.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchAdminCategories.fulfilled, (state, action) => {
                state.loading = false;
                state.categories = action.payload;
                state.fetched = true;
                console.log('✅ Admin categories loaded with productCount:', action.payload?.length);
            })
            .addCase(fetchAdminCategories.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.fetched = false;
            })
            
            // ========== CRUD Operations (update both states) ==========
            .addCase(createCategory.fulfilled, (state, action) => {
                state.categories = [action.payload, ...state.categories];
                state.publicCategories = [action.payload, ...state.publicCategories];
            })
            .addCase(updateCategory.fulfilled, (state, action) => {
                const index = state.categories.findIndex(c => c.id === action.payload.id);
                if (index !== -1) {
                    state.categories[index] = action.payload;
                }
                const publicIndex = state.publicCategories.findIndex(c => c.id === action.payload.id);
                if (publicIndex !== -1) {
                    state.publicCategories[publicIndex] = action.payload;
                }
            })
            .addCase(deleteCategory.fulfilled, (state, action) => {
                state.categories = state.categories.filter(c => c.id !== action.payload);
                state.publicCategories = state.publicCategories.filter(c => c.id !== action.payload);
            });
    },
});

export const { clearCategoryError, resetCategories } = categorySlice.actions;
export default categorySlice.reducer;