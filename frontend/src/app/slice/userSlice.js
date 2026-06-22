import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ==================== ADMIN ENDPOINTS ====================

// Fetch all users
export const fetchUsers = createAsyncThunk(
    'users/fetchUsers',
    async () => {
        const response = await api.get('/admin/users');
        return response.data;
    }
);

// Create user
export const createUser = createAsyncThunk(
    'users/createUser',
    async (userData) => {
        const response = await api.post('/admin/users/create', userData);
        return response.data;
    }
);

// Update user
export const updateUser = createAsyncThunk(
    'users/updateUser',
    async ({ id, userData }) => {
        const response = await api.put(`/admin/users/update/${id}`, userData);
        return response.data;
    }
);

// Delete user
export const deleteUser = createAsyncThunk(
    'users/deleteUser',
    async (id) => {
        await api.delete(`/admin/users/delete/${id}`);
        return id;
    }
);

// Update user role
export const updateUserRole = createAsyncThunk(
    'users/updateUserRole',
    async ({ id, role }) => {
        const response = await api.put(`/admin/users/${id}/role?role=${role}`);
        return response.data;
    }
);

// Update user status
export const updateUserStatus = createAsyncThunk(
    'users/updateUserStatus',
    async ({ id, status }) => {
        const response = await api.put(`/admin/users/${id}/status?status=${status}`);
        return response.data;
    }
);

// ==================== USER PROFILE ENDPOINTS ====================

// Get current user profile
export const getUserProfile = createAsyncThunk(
    'user/getUserProfile',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/users/profile');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to get profile');
        }
    }
);

// Update user profile
export const updateUserProfile = createAsyncThunk(
    'user/updateUserProfile',
    async (userData, { rejectWithValue }) => {
        try {
            const response = await api.put('/users/profile', userData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to update profile');
        }
    }
);

// Change password
export const changePassword = createAsyncThunk(
    'user/changePassword',
    async ({ oldPassword, newPassword }, { rejectWithValue }) => {
        try {
            const response = await api.put('/users/change-password', { oldPassword, newPassword });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Failed to change password');
        }
    }
);

// Initial state with profile
const initialState = {
    users: [],
    profile: null,      
    loading: false,
    error: null,
    message: null,
    fetched: false,  // prevent infinite loop
};

const userSlice = createSlice({
    name: 'users',
    initialState,
    reducers: {
        clearUserError: (state) => {
            state.error = null;
        },
        clearUserMessage: (state) => {
            state.message = null;
        },
        resetUsersFetched: (state) => {
            state.fetched = false;
        },
    },
    extraReducers: (builder) => {
        builder
            // ============ ADMIN ============
            .addCase(fetchUsers.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchUsers.fulfilled, (state, action) => {
                state.loading = false;
                state.users = action.payload;
                state.fetched = true;  // 🔥 SET FLAG
                console.log('✅ Users fetched:', action.payload?.length);
            })
            .addCase(fetchUsers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
                state.fetched = false;  // 🔥 SET FLAG false on error
            })
            .addCase(createUser.fulfilled, (state, action) => {
                state.users = [action.payload, ...state.users];
            })
            .addCase(deleteUser.fulfilled, (state, action) => {
                state.users = state.users.filter(user => user.id !== action.payload);
            })
            .addCase(updateUserRole.fulfilled, (state, action) => {
                const index = state.users.findIndex(u => u.id === action.payload.id);
                if (index !== -1) {
                    state.users[index] = action.payload;
                }
            })
            .addCase(updateUserStatus.fulfilled, (state, action) => {
                const index = state.users.findIndex(u => u.id === action.payload.id);
                if (index !== -1) {
                    state.users[index] = action.payload;
                }
            })
            // ============ USER PROFILE ============
            .addCase(getUserProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getUserProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload;
            })
            .addCase(getUserProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(updateUserProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateUserProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload;
                state.message = 'Profile updated successfully';
            })
            .addCase(updateUserProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(changePassword.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(changePassword.fulfilled, (state, action) => {
                state.loading = false;
                state.message = action.payload?.message || 'Password changed successfully';
            })
            .addCase(changePassword.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearUserError, clearUserMessage, resetUsersFetched } = userSlice.actions;
export default userSlice.reducer;