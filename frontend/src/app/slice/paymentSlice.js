import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Fetch all payments
export const fetchPayments = createAsyncThunk(
    'payments/fetchPayments',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/admin/payments');
            console.log('📦 Payments API Response:', response.data); // 🔥 Debug
            return response.data;
        } catch (error) {
            console.error('❌ Failed to fetch payments:', error);
            return rejectWithValue(error.response?.data);
        }
    }
);

// Fetch pending payments
export const fetchPendingPayments = createAsyncThunk(
    'payments/fetchPendingPayments',
    async () => {
        const response = await api.get('/admin/payments/pending');
        return response.data;
    }
);

// Approve payment
export const approvePayment = createAsyncThunk(
    'payments/approvePayment',
    async ({ id, adminNote, transactionId }) => {
        const response = await api.put(`/admin/payments/${id}/approve`, null, {
            params: { adminNote, transactionId }
        });
        return response.data;
    }
);

// Reject payment
export const rejectPayment = createAsyncThunk(
    'payments/rejectPayment',
    async ({ id, adminNote }) => {
        const response = await api.put(`/admin/payments/${id}/reject`, null, {
            params: { adminNote }
        });
        return response.data;
    }
);

// Delete payment
export const deletePayment = createAsyncThunk(
    'payments/deletePayment',
    async (id) => {
        await api.delete(`/admin/payments/${id}`);
        return id;
    }
);

// Fetch payment stats
export const fetchPaymentStats = createAsyncThunk(
    'payments/fetchPaymentStats',
    async () => {
        const response = await api.get('/admin/payments/stats');
        console.log('📊 Payment stats:', response.data); // 🔥 Debug
        return response.data;
    }
);

const initialState = {
    payments: [],
    pendingPayments: [],
    stats: {
        totalPayments: 0,
        pendingPayments: 0,
        totalRevenue: 0,
        successPayments: 0,
        failedPayments: 0
    },
    loading: false,
    error: null,
};

const paymentSlice = createSlice({
    name: 'payments',
    initialState,
    reducers: {
        clearPaymentError: (state) => {
            state.error = null;
        },
        updatePaymentLocally: (state, action) => {
            const index = state.payments.findIndex(p => p.id === action.payload.id);
            if (index !== -1) {
                state.payments[index] = action.payload;
            }
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch all payments
            .addCase(fetchPayments.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPayments.fulfilled, (state, action) => {
                state.loading = false;
                state.payments = action.payload || [];
                console.log('✅ Payments loaded:', state.payments.length);
            })
            .addCase(fetchPayments.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.payments = [];
            })
            // Fetch pending payments
            .addCase(fetchPendingPayments.fulfilled, (state, action) => {
                state.pendingPayments = action.payload || [];
            })
            // Fetch stats
            .addCase(fetchPaymentStats.fulfilled, (state, action) => {
                state.stats = {
                    totalPayments: action.payload?.totalPayments || 0,
                    pendingPayments: action.payload?.pendingPayments || 0,
                    totalRevenue: action.payload?.totalRevenue || 0,
                    successPayments: action.payload?.successPayments || 0,
                    failedPayments: action.payload?.failedPayments || 0
                };
            })
            .addCase(fetchPaymentStats.rejected, (state, action) => {
                console.error('Failed to fetch payment stats:', action.error);
            })
            // Approve payment
            .addCase(approvePayment.fulfilled, (state, action) => {
                const updatedPayment = action.payload;
                const index = state.payments.findIndex(p => p.id === updatedPayment.id);
                if (index !== -1) {
                    state.payments[index] = updatedPayment;
                }
                state.pendingPayments = state.pendingPayments.filter(p => p.id !== updatedPayment.id);
            })
            .addCase(approvePayment.rejected, (state, action) => {
                console.error('Approve failed:', action.error);
            })
            // Reject payment
            .addCase(rejectPayment.fulfilled, (state, action) => {
                const updatedPayment = action.payload;
                const index = state.payments.findIndex(p => p.id === updatedPayment.id);
                if (index !== -1) {
                    state.payments[index] = updatedPayment;
                }
                state.pendingPayments = state.pendingPayments.filter(p => p.id !== updatedPayment.id);
            })
            // Delete payment
            .addCase(deletePayment.fulfilled, (state, action) => {
                state.payments = state.payments.filter(p => p.id !== action.payload);
                state.pendingPayments = state.pendingPayments.filter(p => p.id !== action.payload);
            });
    },
});

export const { clearPaymentError, updatePaymentLocally } = paymentSlice.actions;
export default paymentSlice.reducer;