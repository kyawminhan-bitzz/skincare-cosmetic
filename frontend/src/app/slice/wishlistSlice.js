import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Add to wishlist
export const addToWishlist = createAsyncThunk(
    'wishlist/addToWishlist',
    async (productId, { rejectWithValue }) => {
        try {
            const response = await api.post(`/wishlist/add?productId=${productId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to add to wishlist');
        }
    }
);

// Remove from wishlist
export const removeFromWishlist = createAsyncThunk(
    'wishlist/removeFromWishlist',
    async (productId, { rejectWithValue }) => {
        try {
            const response = await api.delete(`/wishlist/remove?productId=${productId}`);
            return { productId, message: response.data.message };
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to remove from wishlist');
        }
    }
);

// Fetch user wishlist
export const fetchWishlist = createAsyncThunk(
    'wishlist/fetchWishlist',
    async () => {
        const response = await api.get('/wishlist/list');
        return response.data;
    }
);

// Check if product is in wishlist
export const checkInWishlist = createAsyncThunk(
    'wishlist/checkInWishlist',
    async (productId) => {
        const response = await api.get(`/wishlist/check?productId=${productId}`);
        return { productId, inWishlist: response.data.inWishlist };
    }
);

// Get wishlist count
export const fetchWishlistCount = createAsyncThunk(
    'wishlist/fetchWishlistCount',
    async () => {
        const response = await api.get('/wishlist/count');
        return response.data.count;
    }
);

const initialState = {
    items: [],
    count: 0,
    loading: false,
    error: null,
};

const wishlistSlice = createSlice({
    name: 'wishlist',
    initialState,
    reducers: {
        clearWishlistError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch wishlist
            .addCase(fetchWishlist.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchWishlist.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
                state.count = action.payload.length;
            })
            .addCase(fetchWishlist.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            // Add to wishlist
            .addCase(addToWishlist.fulfilled, (state, action) => {
                state.items.push(action.payload);
                state.count++;
            })
            // Remove from wishlist
            .addCase(removeFromWishlist.fulfilled, (state, action) => {
                state.items = state.items.filter(item => item.product.id !== action.payload.productId);
                state.count--;
            })
            // Fetch count
            .addCase(fetchWishlistCount.fulfilled, (state, action) => {
                state.count = action.payload;
            })
            // Check in wishlist (handled separately)
            .addCase(checkInWishlist.fulfilled, (state, action) => {
                // This doesn't change the state, just for checking
            });
    },
});

export const { clearWishlistError } = wishlistSlice.actions;
export default wishlistSlice.reducer;