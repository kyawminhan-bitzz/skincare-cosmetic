import { Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { openLoginModal } from '../app/slice/uiSlice';

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const dispatch = useDispatch();
    const { isAuthenticated, user, loading } = useSelector(state => state.auth);
    
    useEffect(() => {
        if (!loading && !isAuthenticated) {
            dispatch(openLoginModal());
        }
    }, [loading, isAuthenticated, dispatch]);
    
    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100">
                <div className="spinner-border text-gold" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }
    
    if (!isAuthenticated) {
        return <Navigate to="/" />;  //  Change: /login -> /
    }
    
    if (adminOnly && user?.role !== 'ADMIN') {
        return <Navigate to="/" />;
    }
    
    return children;
};

export default ProtectedRoute;