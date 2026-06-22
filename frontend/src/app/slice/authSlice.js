import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Login
export const login = createAsyncThunk(
    'auth/login',
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            console.log('Login response:', response.data);
            
            const { token, email: userEmail, name, role, id } = response.data;
            
            if (token) {
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify({ email: userEmail, name, role, id }));
            }
            
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Login failed');
        }
    }
);

// Register
export const register = createAsyncThunk(
    'auth/register',
    async ({ name, email, password }, { rejectWithValue }) => {
        try {
            const response = await api.post('/auth/register', { name, email, password });
            console.log('Register response:', response.data);
            
            // 🔥 Backend returns message only, no token
            // Don't save token or user to localStorage
            return { 
                success: true, 
                message: response.data.message || 'Registration successful! Please check your email.'
            };
        } catch (error) {
            return rejectWithValue(error.response?.data || 'Registration failed');
        }
    }
);

// Logout
export const logout = createAsyncThunk('auth/logout', async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return null;
});

// Load user from localStorage (on app start)
export const loadUser = createAsyncThunk('auth/loadUser', async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    
    if (token && user) {
        return { token, ...user };
    }
    return null;
});

const initialState = {
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        setUser: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.token = action.payload.token;
        }
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.user = {
                    email: action.payload.email,
                    name: action.payload.name,
                    role: action.payload.role,
                    id: action.payload.id,
                };
                state.token = action.payload.token;
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.isAuthenticated = false;
                state.user = null;
            })
            // Register - don't set isAuthenticated to true
            .addCase(register.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(register.fulfilled, (state) => {
                state.loading = false;
                // IMPORTANT: Don't set isAuthenticated = true
                // User must verify email first, then login
                state.isAuthenticated = false;
                state.user = null;
            })
            .addCase(register.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Logout
            .addCase(logout.fulfilled, (state) => {
                state.user = null;
                state.token = null;
                state.isAuthenticated = false;
            })
            // Load user
            .addCase(loadUser.fulfilled, (state, action) => {
                if (action.payload) {
                    state.user = {
                        email: action.payload.email,
                        name: action.payload.name,
                        role: action.payload.role,
                        id: action.payload.id,
                    };
                    state.token = action.payload.token;
                    state.isAuthenticated = true;
                }
            });
    },
});

export const { clearError, setUser } = authSlice.actions;
export default authSlice.reducer;