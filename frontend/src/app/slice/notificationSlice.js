import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchNotificationHistory = createAsyncThunk(
    'notifications/fetchHistory',
    async () => {
        const response = await api.get('/admin/notifications/history');
        return response.data;
    }
);

export const markNotificationsAsRead = createAsyncThunk(
    'notifications/markRead',
    async () => {
        await api.put('/admin/notifications/mark-read');
        return true;
    }
);

const initialState = {
    history: [],
    unreadCount: 0,
    loading: false
};

const notificationSlice = createSlice({
    name: 'notifications',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotificationHistory.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchNotificationHistory.fulfilled, (state, action) => {
                state.loading = false;
                state.history = action.payload;
                state.unreadCount = action.payload.filter(n => !n.isRead).length;
            })
            .addCase(markNotificationsAsRead.fulfilled, (state) => {
                state.history.forEach(n => n.isRead = true);
                state.unreadCount = 0;
            });
    }
});

export default notificationSlice.reducer;