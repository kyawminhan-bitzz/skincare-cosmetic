import { createSlice } from '@reduxjs/toolkit';

const loadCartFromStorage = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        return JSON.parse(savedCart);
    }
    return { items: [], totalQuantity: 0, totalAmount: 0 };
};

const initialState = loadCartFromStorage();

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addItem: (state, action) => {
            const newItem = action.payload;
            const existingItem = state.items.find(item => item.id === newItem.id);
            
            if (existingItem) {
                existingItem.quantity += newItem.quantity || 1;
            } else {
                state.items.push({ ...newItem, quantity: newItem.quantity || 1 });
            }
            
            state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
            state.totalAmount = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            localStorage.setItem('cart', JSON.stringify({
                items: state.items,
                totalQuantity: state.totalQuantity,
                totalAmount: state.totalAmount
            }));
        },
        removeItem: (state, action) => {
            state.items = state.items.filter(item => item.id !== action.payload);
            state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
            state.totalAmount = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            localStorage.setItem('cart', JSON.stringify({
                items: state.items,
                totalQuantity: state.totalQuantity,
                totalAmount: state.totalAmount
            }));
        },
        updateQuantity: (state, action) => {
            const { id, quantity } = action.payload;
            const item = state.items.find(item => item.id === id);
            if (item && quantity > 0) {
                item.quantity = quantity;
                state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
                state.totalAmount = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                localStorage.setItem('cart', JSON.stringify({
                    items: state.items,
                    totalQuantity: state.totalQuantity,
                    totalAmount: state.totalAmount
                }));
            }
        },
        clearCart: (state) => {
            state.items = [];
            state.totalQuantity = 0;
            state.totalAmount = 0;
            localStorage.removeItem('cart');
        },
    },
});

export const { addItem, removeItem, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;