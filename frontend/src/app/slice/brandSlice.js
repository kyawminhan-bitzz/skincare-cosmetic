import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// PUBLIC ENDPOINT - for FilterSidebar, ShopPage (no token needed, no productCount)
export const fetchBrands = createAsyncThunk(
    'brands/fetchBrands',
    async () => {
        const response = await api.get('/brands/all');
        console.log('📦 Public Brands loaded:', response.data?.length);
        return response.data;
    }
);

// ADMIN ENDPOINT - for AdminBrands (needs token, returns productCount)
export const fetchAdminBrands = createAsyncThunk(
    'brands/fetchAdminBrands',
    async () => {
        const response = await api.get('/admin/brands');
        console.log('📦 Admin Brands loaded with productCount:', response.data?.length);
        return response.data;
    }
);

// Create brand - Admin only (needs token)
export const createBrand = createAsyncThunk(
    'brands/createBrand',
    async (brandData) => {
        const response = await api.post('/admin/brands/create', brandData);
        return response.data;
    }
);

// Update brand - Admin only
export const updateBrand = createAsyncThunk(
    'brands/updateBrand',
    async ({ id, brandData }) => {
        const response = await api.put(`/admin/brands/update/${id}`, brandData);
        return response.data;
    }
);

// Delete brand - Admin only
export const deleteBrand = createAsyncThunk(
    'brands/deleteBrand',
    async (id) => {
        await api.delete(`/admin/brands/delete/${id}`);
        return id;
    }
);

const initialState = {
    brands: [],           // For Admin panel (has productCount)
    publicBrands: [],     // For FilterSidebar, ShopPage (no productCount)
    loading: false,
    error: null,
    fetched: false,       // For admin endpoint
    publicFetched: false, // For public endpoint
};

const brandSlice = createSlice({
    name: 'brands',
    initialState,
    reducers: {
        clearBrandError: (state) => {
            state.error = null;
        },
        resetBrands: (state) => {
            state.brands = [];
            state.publicBrands = [];
            state.fetched = false;
            state.publicFetched = false;
        }
    },
    extraReducers: (builder) => {
        builder
            // ========== PUBLIC ENDPOINT (for FilterSidebar, ShopPage) ==========
            .addCase(fetchBrands.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchBrands.fulfilled, (state, action) => {
                state.loading = false;
                state.publicBrands = action.payload;
                state.publicFetched = true;
                console.log('✅ Public brands saved:', action.payload?.length);
            })
            .addCase(fetchBrands.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.publicFetched = false;
            })
            
            // ========== ADMIN ENDPOINT (for AdminBrands) ==========
            .addCase(fetchAdminBrands.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchAdminBrands.fulfilled, (state, action) => {
                state.loading = false;
                state.brands = action.payload;
                state.fetched = true;
                console.log('✅ Admin brands loaded with productCount:', action.payload?.length);
            })
            .addCase(fetchAdminBrands.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.fetched = false;
            })
            
            // ========== CRUD Operations (update both states) ==========
            .addCase(createBrand.fulfilled, (state, action) => {
                state.brands = [action.payload, ...state.brands];
                state.publicBrands = [action.payload, ...state.publicBrands];
            })
            .addCase(updateBrand.fulfilled, (state, action) => {
                const index = state.brands.findIndex(b => b.id === action.payload.id);
                if (index !== -1) {
                    state.brands[index] = action.payload;
                }
                const publicIndex = state.publicBrands.findIndex(b => b.id === action.payload.id);
                if (publicIndex !== -1) {
                    state.publicBrands[publicIndex] = action.payload;
                }
            })
            .addCase(deleteBrand.fulfilled, (state, action) => {
                state.brands = state.brands.filter(b => b.id !== action.payload);
                state.publicBrands = state.publicBrands.filter(b => b.id !== action.payload);
            });
    },
});

export const { clearBrandError, resetBrands } = brandSlice.actions;
export default brandSlice.reducer;