import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchPublicReviews = createAsyncThunk(
    'reviews/fetchPublicReviews',
    async () => {
        try {
            // Try the public endpoint instead
            const response = await api.get('/reviews/public');
            console.log('📦 Public reviews API response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Failed to fetch public reviews:', error);
            // Fallback: try to get from first product
            try {
                const fallbackResponse = await api.get('/reviews/product/1');
                console.log('📦 Fallback response:', fallbackResponse.data);
                return fallbackResponse.data;
            } catch (fallbackError) {
                console.error('Fallback also failed:', fallbackError);
                return [];
            }
        }
    }
);

// ADMIN ONLY: Fetch all reviews (Admin role required)
export const fetchAllReviews = createAsyncThunk(
    'reviews/fetchAllReviews',
    async () => {
        const response = await api.get('/admin/reviews');
        console.log('📦 Admin Reviews API Response:', response.data);
        return response.data;
    }
);

// Delete review (Admin only)
export const deleteReview = createAsyncThunk(
    'reviews/deleteReview',
    async (id) => {
        await api.delete(`/admin/reviews/delete/${id}`);
        return id;
    }
);

// PUBLIC: Get reviews for a product
export const fetchProductReviews = createAsyncThunk(
    'reviews/fetchProductReviews',
    async (productId) => {
        const response = await api.get(`/reviews/product/${productId}`);
        return { productId, reviews: response.data };
    }
);

// PUBLIC: Get review stats for a product
export const fetchReviewStats = createAsyncThunk(
    'reviews/fetchReviewStats',
    async (productId) => {
        const response = await api.get(`/reviews/product/${productId}/stats`);
        return { productId, stats: response.data };
    }
);

// Create a review (Authenticated user)
export const createReview = createAsyncThunk(
    'reviews/createReview',
    async ({ productId, rating, comment }, { rejectWithValue }) => {
        try {
            const response = await api.post('/reviews/create', { productId, rating, comment });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to create review');
        }
    }
);

// Check if user has reviewed (Authenticated user)
export const checkUserReviewed = createAsyncThunk(
    'reviews/checkUserReviewed',
    async (productId) => {
        const response = await api.get(`/reviews/user/has-reviewed?productId=${productId}`);
        return response.data.hasReviewed;
    }
);

const initialState = {
    reviews: {},
    stats: {},
    allReviews: [],      // Admin only
    publicReviews: [],   // Public reviews for homepage
    hasReviewed: false,
    loading: false,
    error: null,
    publicReviewsFetched: false,  
    allReviewsFetched: false,    
};

const reviewSlice = createSlice({
    name: 'reviews',
    initialState,
    reducers: {
        clearReviewError: (state) => {
            state.error = null;
        },
        clearReviewSubmitted: (state) => {
            state.reviewSubmitted = false;
        },
        resetPublicReviewsFetched: (state) => {
            state.publicReviewsFetched = false;
        },
    },
    extraReducers: (builder) => {
        builder
            // ==================== PUBLIC: Fetch public reviews ====================
            .addCase(fetchPublicReviews.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPublicReviews.fulfilled, (state, action) => {
                state.loading = false;
                // Handle different response formats
                let reviews = [];
                if (Array.isArray(action.payload)) {
                    reviews = action.payload;
                } else if (action.payload?.content) {
                    reviews = action.payload.content;
                } else if (action.payload?.data) {
                    reviews = action.payload.data;
                }
                state.publicReviews = reviews;
                state.publicReviewsFetched = true;  // 🔥 SET FLAG
                console.log('✅ Public reviews saved:', reviews.length);
            })
            .addCase(fetchPublicReviews.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.publicReviews = [];
                state.publicReviewsFetched = false;  // 🔥 SET FLAG false on error
                console.error('❌ Failed to fetch public reviews:', action.error);
            })
            
            // ==================== ADMIN ONLY: Fetch all reviews ====================
            .addCase(fetchAllReviews.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchAllReviews.fulfilled, (state, action) => {
                state.loading = false;
                state.allReviews = action.payload;
                state.allReviewsFetched = true;  // 🔥 SET FLAG
            })
            .addCase(fetchAllReviews.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.allReviews = [];
                state.allReviewsFetched = false;
                console.warn('Admin access required for fetchAllReviews');
            })
            
            // ==================== Delete review ====================
            .addCase(deleteReview.fulfilled, (state, action) => {
                state.allReviews = state.allReviews.filter(r => r.id !== action.payload);
                state.publicReviews = state.publicReviews.filter(r => r.id !== action.payload);
            })
            
            // ==================== Fetch product reviews ====================
            .addCase(fetchProductReviews.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchProductReviews.fulfilled, (state, action) => {
                state.loading = false;
                state.reviews[action.payload.productId] = action.payload.reviews;
            })
            .addCase(fetchProductReviews.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            
            // ==================== Fetch review stats ====================
            .addCase(fetchReviewStats.fulfilled, (state, action) => {
                state.stats[action.payload.productId] = action.payload.stats;
            })
            
            // ==================== Create review ====================
            .addCase(createReview.fulfilled, (state, action) => {
                state.reviewSubmitted = true;
                const newReview = action.payload;
                const productId = newReview.product?.id;
                if (productId && state.reviews[productId]) {
                    state.reviews[productId].unshift(newReview);
                }
            })
            .addCase(createReview.rejected, (state, action) => {
                state.error = action.payload;
            })
            
            // ==================== Check user reviewed ====================
            .addCase(checkUserReviewed.fulfilled, (state, action) => {
                state.hasReviewed = action.payload;
            });
    },
});

export const { clearReviewError, clearReviewSubmitted, resetPublicReviewsFetched } = reviewSlice.actions;
export default reviewSlice.reducer;