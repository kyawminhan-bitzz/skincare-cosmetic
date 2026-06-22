// src/app/slice/orderSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ==================== ADMIN ENDPOINTS ====================

// Fetch all orders (Admin)
export const fetchOrders = createAsyncThunk(
    'orders/fetchOrders',
    async () => {
        const response = await api.get('/admin/orders');
        console.log('📦 Orders API Response:', response.data);
        return response.data;
    }
);

export const fetchOrderStats = createAsyncThunk(
    'orders/fetchStats',
    async () => {
        const response = await api.get('/admin/orders/stats');
        console.log('📊 Order stats response:', response.data);
        return response.data;
    }
);

// Update order status (Admin)
export const updateOrderStatus = createAsyncThunk(
    'orders/updateOrderStatus',
    async ({ id, status }) => {
        const response = await api.put(`/admin/orders/${id}/status?status=${status}`);
        return response.data;
    }
);

// Delete order (Admin)
export const deleteOrder = createAsyncThunk(
    'orders/deleteOrder',
    async (id) => {
        await api.delete(`/admin/orders/${id}`);
        return id;
    }
);

// Upload payment proof
export const uploadPaymentProof = createAsyncThunk(
    'orders/uploadPaymentProof',
    async ({ paymentId, file }, { rejectWithValue }) => {
        const formData = new FormData();
        formData.append('paymentId', paymentId);
        formData.append('proofImage', file);

        try {
            const response = await api.post('/payments/upload-proof', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Upload failed');
        }
    }
);

// ==================== USER ENDPOINTS ====================

// Create order (User checkout)
export const createOrder = createAsyncThunk(
    'orders/createOrder',
    async (orderData) => {
        const response = await api.post('/orders/create', orderData);
        return response.data;
    }
);

// Fetch user orders (User profile)
export const fetchUserOrders = createAsyncThunk(
    'orders/fetchUserOrders',
    async (userId) => {
        const response = await api.get(`/orders/user/${userId}`);
        return response.data;
    }
);

// Fetch single order by ID (User)
export const fetchOrderById = createAsyncThunk(
    'orders/fetchOrderById',
    async (orderId) => {
        const response = await api.get(`/orders/${orderId}`);
        return response.data;
    }
);

// Cancel order (User)
export const cancelOrder = createAsyncThunk(
    'orders/cancelOrder',
    async (orderId) => {
        const response = await api.put(`/orders/${orderId}/cancel`);
        return response.data;
    }
);

const initialState = {
    orders: [],
    currentOrder: null,
    stats: {
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        shippedOrders: 0,
        deliveredOrders: 0,
        cancelledOrders: 0
    },
    loading: false,
    error: null,
    ordersFetched: false,  
    statsFetched: false,   
};

const orderSlice = createSlice({
    name: 'orders',
    initialState,
    reducers: {
        clearOrderError: (state) => {
            state.error = null;
        },
        clearCurrentOrder: (state) => {
            state.currentOrder = null;
        },
        resetOrdersFetched: (state) => {
            state.ordersFetched = false;
        },
    },
    extraReducers: (builder) => {
        builder
            // Admin - Fetch orders
            .addCase(fetchOrders.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.orders = action.payload;
                state.ordersFetched = true;  // 🔥 SET FLAG
                console.log('✅ Orders fetched:', action.payload?.length);
            })
            .addCase(fetchOrders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.ordersFetched = false;
            })

            // Admin - Fetch stats 
            .addCase(fetchOrderStats.pending, (state) => {
                console.log('📊 Fetching order stats...');
            })
            .addCase(fetchOrderStats.fulfilled, (state, action) => {
                console.log('📊 Stats received:', action.payload);
                state.stats = action.payload;
                state.statsFetched = true;  // 🔥 SET FLAG
            })
            .addCase(fetchOrderStats.rejected, (state, action) => {
                console.error('📊 Stats error:', action.error);
                state.error = action.error.message;
                state.statsFetched = false;
            })

            // Admin - Update status
            .addCase(updateOrderStatus.fulfilled, (state, action) => {
                const index = state.orders.findIndex(o => o.id === action.payload.id);
                if (index !== -1) {
                    state.orders[index] = action.payload;
                }
                if (state.currentOrder?.id === action.payload.id) {
                    state.currentOrder = action.payload;
                }
            })

            // Admin - Delete order
            .addCase(deleteOrder.fulfilled, (state, action) => {
                state.orders = state.orders.filter(o => o.id !== action.payload);
            })

            // User - Fetch user orders
            .addCase(fetchUserOrders.fulfilled, (state, action) => {
                state.orders = action.payload;
            })

            // User - Fetch order by id
            .addCase(fetchOrderById.fulfilled, (state, action) => {
                state.currentOrder = action.payload;
            })

            // User - Create order
            .addCase(createOrder.pending, (state) => {
                state.loading = true;
            })
            .addCase(createOrder.fulfilled, (state, action) => {
                state.loading = false;
                state.currentOrder = action.payload;
                state.orders = [action.payload, ...state.orders];
            })
            .addCase(createOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // User - Cancel order
            .addCase(cancelOrder.fulfilled, (state, action) => {
                const index = state.orders.findIndex(o => o.id === action.payload.id);
                if (index !== -1) {
                    state.orders[index] = action.payload;
                }
                if (state.currentOrder?.id === action.payload.id) {
                    state.currentOrder = action.payload;
                }
            })

            // Upload payment proof
            .addCase(uploadPaymentProof.fulfilled, (state, action) => {
                if (state.currentOrder && state.currentOrder.payment) {
                    state.currentOrder.payment = action.payload;
                }
            });
    },
});

export const { clearOrderError, clearCurrentOrder, resetOrdersFetched } = orderSlice.actions;
export default orderSlice.reducer;