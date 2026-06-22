import { configureStore } from '@reduxjs/toolkit';
import uiReducer from './slice/uiSlice';
import cartReducer from './slice/cartSlice';
import productReducer from './slice/productSlice';
import userReducer from './slice/userSlice';
import categoryReducer from './slice/categorySlice';
import brandReducer from './slice/brandSlice';
import skintypeReducer from './slice/skintypeSlice';
import orderReducer from './slice/orderSlice';
import authReducer from './slice/authSlice';
import paymentReducer from './slice/paymentSlice';
import reviewReducer from './slice/reviewSlice';
import wishlistReducer from './slice/wishListSlice';
import notificationReducer from './slice/notificationSlice';

export const store = configureStore({
    reducer: {
        ui: uiReducer, 
        cart:cartReducer,
        products:productReducer,
        users:userReducer,
        categories:categoryReducer,
        brands:brandReducer,
        skinTypes:skintypeReducer,
        orders:orderReducer,
        auth:authReducer,
        payments:paymentReducer,
        reviews:reviewReducer,
        wishlist:wishlistReducer,
        notifications:notificationReducer

    },
});