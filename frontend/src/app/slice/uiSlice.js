import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    cartSidebarOpen: false,
    loginModalOpen: false,
    registerModalOpen: false,
    profileModalOpen: false,      // 🔥 ADD THIS
    isLoading: false,
    notification: null,
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        // Cart Sidebar
        openCartSidebar: (state) => { state.cartSidebarOpen = true; },
        closeCartSidebar: (state) => { state.cartSidebarOpen = false; },
        toggleCartSidebar: (state) => { state.cartSidebarOpen = !state.cartSidebarOpen; },
        
        // Login Modal
        openLoginModal: (state) => { state.loginModalOpen = true; },
        closeLoginModal: (state) => { state.loginModalOpen = false; },
        toggleLoginModal: (state) => { state.loginModalOpen = !state.loginModalOpen; },
        
        // Register Modal
        openRegisterModal: (state) => { state.registerModalOpen = true; },
        closeRegisterModal: (state) => { state.registerModalOpen = false; },
        toggleRegisterModal: (state) => { state.registerModalOpen = !state.registerModalOpen; },
        
        // Profile Modal
        openProfileModal: (state) => { state.profileModalOpen = true; },
        closeProfileModal: (state) => { state.profileModalOpen = false; },
        toggleProfileModal: (state) => { state.profileModalOpen = !state.profileModalOpen; },
        
        // Loading & Notification
        setLoading: (state, action) => { state.isLoading = action.payload; },
        showNotification: (state, action) => { state.notification = action.payload; },
        clearNotification: (state) => { state.notification = null; },
    },
});

export const {
    openCartSidebar,
    closeCartSidebar,
    toggleCartSidebar,
    openLoginModal,
    closeLoginModal,
    toggleLoginModal,
    openRegisterModal,
    closeRegisterModal,
    toggleRegisterModal,
    openProfileModal,      
    closeProfileModal,    
    toggleProfileModal,   
    setLoading,
    showNotification,
    clearNotification,
} = uiSlice.actions;

export default uiSlice.reducer;