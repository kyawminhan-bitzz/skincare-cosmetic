import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// PUBLIC ENDPOINT - for FilterSidebar, ShopPage (no token needed)
export const fetchSkinTypes = createAsyncThunk(
    'skinTypes/fetchSkinTypes',
    async () => {
        const response = await api.get('/skintype/all');
        console.log('📦 Public SkinTypes loaded:', response.data?.length);
        return response.data;
    }
);

// ADMIN ENDPOINT - for AdminSkinTypes (returns productCount)
export const fetchAdminSkinTypes = createAsyncThunk(
    'skinTypes/fetchAdminSkinTypes',
    async () => {
        const response = await api.get('/admin/skin-types');
        console.log('📦 Admin SkinTypes loaded:', response.data?.length);
        return response.data;
    }
);

// Create skin type - Admin only
export const createSkinType = createAsyncThunk(
    'skinTypes/createSkinType',
    async (skinTypeData) => {
        const response = await api.post('/admin/skin-types/create', skinTypeData);
        return response.data;
    }
);

// Update skin type - Admin only
export const updateSkinType = createAsyncThunk(
    'skinTypes/updateSkinType',
    async ({ id, skinTypeData }) => {
        const response = await api.put(`/admin/skin-types/update/${id}`, skinTypeData);
        return response.data;
    }
);

// Delete skin type - Admin only
export const deleteSkinType = createAsyncThunk(
    'skinTypes/deleteSkinType',
    async (id) => {
        await api.delete(`/admin/skin-types/delete/${id}`);
        return id;
    }
);

const initialState = {
    skinTypes: [],           // For Admin panel (has productCount)
    publicSkinTypes: [],     // For FilterSidebar, ShopPage (no productCount)
    loading: false,
    error: null,
    fetched: false,          // For admin endpoint
    publicFetched: false,    // For public endpoint
};

const skinTypeSlice = createSlice({
    name: 'skinTypes',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // ========== PUBLIC ENDPOINT (for FilterSidebar, ShopPage) ==========
            .addCase(fetchSkinTypes.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchSkinTypes.fulfilled, (state, action) => {
                state.loading = false;
                state.publicSkinTypes = action.payload;
                state.publicFetched = true;
                console.log('✅ Public skin types saved:', action.payload?.length);
            })
            .addCase(fetchSkinTypes.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.publicFetched = false;
            })
            
            // ========== ADMIN ENDPOINT (for AdminSkinTypes) ==========
            .addCase(fetchAdminSkinTypes.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchAdminSkinTypes.fulfilled, (state, action) => {
                state.loading = false;
                state.skinTypes = action.payload;
                state.fetched = true;
                console.log('✅ Admin skin types loaded:', action.payload?.length);
            })
            .addCase(fetchAdminSkinTypes.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.fetched = false;
            })
            
            // ========== CRUD Operations (update both states) ==========
            .addCase(createSkinType.fulfilled, (state, action) => {
                state.skinTypes = [action.payload, ...state.skinTypes];
                state.publicSkinTypes = [action.payload, ...state.publicSkinTypes];
            })
            .addCase(updateSkinType.fulfilled, (state, action) => {
                const index = state.skinTypes.findIndex(s => s.id === action.payload.id);
                if (index !== -1) {
                    state.skinTypes[index] = action.payload;
                }
                const publicIndex = state.publicSkinTypes.findIndex(s => s.id === action.payload.id);
                if (publicIndex !== -1) {
                    state.publicSkinTypes[publicIndex] = action.payload;
                }
            })
            .addCase(deleteSkinType.fulfilled, (state, action) => {
                state.skinTypes = state.skinTypes.filter(s => s.id !== action.payload);
                state.publicSkinTypes = state.publicSkinTypes.filter(s => s.id !== action.payload);
            });
    },
});

export default skinTypeSlice.reducer;