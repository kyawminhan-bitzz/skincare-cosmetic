import { Route, Routes } from "react-router-dom"
import { useDispatch } from "react-redux"
import Layout from "./layouts/Layout"
import HomePage from "./pages/HomePage"
import AOS from "aos";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import ShopPage from "./pages/ShopPage";
import AdminLayout from "./features/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminSkinTypes from "./pages/admin/AdminSkinTypes";
import AdminBrands from "./pages/admin/AdminBrands";
import ProductDetail from "./pages/ProductDetailPage";
import ProtectedRoute from "./Components/ProtectedRoute";
import AdminPayments from "./pages/admin/AdminPayments";
import { loadUser } from "./app/slice/authSlice";
// ✅ FIXED: Import from CORRECT slices
import { fetchProducts } from "./app/slice/productSlice";
import { fetchCategories } from "./app/slice/categorySlice";
import { fetchBrands } from "./app/slice/brandSlice";
import { fetchSkinTypes } from "./app/slice/skintypeSlice";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import UserOrdersPage from "./pages/UserOrdersPage";
import CheckoutPage from "./pages/CheckOutPage";
import ProfilePage from "./pages/ProfilePage";
import AdminReviews from "./pages/admin/AdminReviews";
import { Toaster } from "react-hot-toast";
import WishlistPage from "./pages/WishlistPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import NewsLetterSection from "./features/home/NewsLetterSection";
import ReviewSection from "./features/home/ReviewSection";
import CategorySection from "./features/home/CategorySection";

// 🔥 IMPORTANT - Track if data has been fetched
let hasFetched = {
    products: false,
    categories: false,
    brands: false,
    skinTypes: false
};

function App() {
    const location = useLocation();
    const dispatch = useDispatch();

    useEffect(() => {
        AOS.refresh();
    }, [location]);

    // Load user on app start
    useEffect(() => {
        dispatch(loadUser());
    }, [dispatch]);

    // 🔥 CRITICAL FIX - Fetch data only once using module-level variable
    useEffect(() => {
        if (!hasFetched.products) {
            hasFetched.products = true;
            dispatch(fetchProducts());
        }
        if (!hasFetched.categories) {
            hasFetched.categories = true;
            dispatch(fetchCategories());  // ✅ CORRECT SLICE
        }
        if (!hasFetched.brands) {
            hasFetched.brands = true;
            dispatch(fetchBrands());       // ✅ CORRECT SLICE
        }
        if (!hasFetched.skinTypes) {
            hasFetched.skinTypes = true;
            dispatch(fetchSkinTypes());    // ✅ CORRECT SLICE
        }
    }, [dispatch]);

    return (
        <>
            <Toaster
                position="top-center"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#2D2A24',
                        color: '#D4A574',
                        fontFamily: "'Cormorant Garamond', serif",
                        fontSize: '1rem',
                        padding: '12px 24px',
                        borderRadius: '40px',
                    },
                }}
            />
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/shop" element={<ShopPage />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/categories" element={<CategorySection />} />
                    <Route path="/reviews" element={<ReviewSection />} />
                    <Route path="/contact" element={<NewsLetterSection />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} />
                    <Route path="/account/orders" element={<UserOrdersPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/verify" element={<VerifyEmailPage />} />
                </Route>

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute adminOnly={true}>
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<AdminDashboard />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="brands" element={<AdminBrands />} />
                    <Route path="skin-types" element={<AdminSkinTypes />} />
                    <Route path="payments" element={<AdminPayments />} />
                    <Route path="reviews" element={<AdminReviews />} />
                </Route>
            </Routes>
        </>
    )
}

export default App