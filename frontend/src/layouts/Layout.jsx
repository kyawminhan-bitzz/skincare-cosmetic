import { useSelector, useDispatch } from 'react-redux';
import { closeLoginModal, closeRegisterModal, closeProfileModal } from '../app/slice/uiSlice';
import LoginModal from '../features/modals/LoginModal';
import RegisterModal from '../features/modals/RegisterModal';
import Navbar from './Navbar';
import Footer from './Footer';
import { Outlet } from 'react-router-dom';
import CartSidebar from './CartSidebar';
import ProfileModal from '../features/modals/ProfileModal';
import { useState } from 'react';

function Layout() {
    const dispatch = useDispatch();
    const { loginModalOpen, registerModalOpen, profileModalOpen } = useSelector(state => state.ui);
    const [refreshHomePage, setRefreshHomePage] = useState(0);

    const handleSkinTypeUpdate = () => {
        setRefreshHomePage(prev => prev + 1);
    };

    return (
        <>
            <Navbar />
            <Outlet context={{ refreshHomePage }} />
            <Footer />
            <CartSidebar/>
            
            <LoginModal 
                show={loginModalOpen} 
                onClose={() => dispatch(closeLoginModal())}
            />
            
            <RegisterModal 
                show={registerModalOpen} 
                onClose={() => dispatch(closeRegisterModal())}
            />

            <ProfileModal 
                show={profileModalOpen} 
                onClose={() => dispatch(closeProfileModal())}
                onSkinTypeUpdate={handleSkinTypeUpdate}
            />
        </>
    );
}

export default Layout;