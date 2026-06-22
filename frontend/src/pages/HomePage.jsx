import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useOutletContext } from 'react-router-dom';
import BestSellerSection from "../features/home/BestSellerSection"
import CategorySection from "../features/home/CategorySection"
import HeroSection from "../features/home/HeroSection"
import NewsLetterSection from "../features/home/NewsLetterSection"
import ReviewSection from "../features/home/ReviewSection"
import StartSection from "../features/home/StartSection"
import SkinTypeModal from '../features/modals/SkinTypeModal';
import PersonalizedSuggestions from '../features/home/PersonalizedSuggestions';
import { suggestionsApi } from "../api/suggestions"

function HomePage() {
    const { isAuthenticated, user } = useSelector(state => state.auth);
    const { refreshHomePage } = useOutletContext() || {};
    const [showSkinTypeModal, setShowSkinTypeModal] = useState(false);
    const [hasSkinType, setHasSkinType] = useState(true);
    const [checking, setChecking] = useState(true);
    const [suggestionsKey, setSuggestionsKey] = useState(0);

    useEffect(() => {
        if (refreshHomePage) {
            setSuggestionsKey(prev => prev + 1);
        }
    }, [refreshHomePage]);

    useEffect(() => {
        if (isAuthenticated && user?.role !== 'ADMIN') {
            checkUserSkinType();
        } else {
            setChecking(false);
        }
    }, [isAuthenticated, user]);

    const checkUserSkinType = async () => {
        try {
            const response = await suggestionsApi.getMySkinType();
            if (!response.data.hasSkinType) {
                setShowSkinTypeModal(true);
                setHasSkinType(false);
            } else {
                setHasSkinType(true);
            }
        } catch (error) {
            console.error('Failed to check skin type:', error);
            setShowSkinTypeModal(true);
            setHasSkinType(false);
        } finally {
            setChecking(false);
        }
    };

    const handleSkinTypeSelected = () => {
        setHasSkinType(true);
        setShowSkinTypeModal(false);
        setSuggestionsKey(prev => prev + 1);
    };

    const handleSkipSkinType = () => {
        setShowSkinTypeModal(false);
    };

    if (checking) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-gold" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <>
            <HeroSection />
            
            
            {isAuthenticated && user?.role !== 'ADMIN' && hasSkinType && (
                <PersonalizedSuggestions key={suggestionsKey} />
            )}
            <CategorySection />
            
            <BestSellerSection />
            <StartSection />
            <ReviewSection />
            <NewsLetterSection />
            
            {isAuthenticated && user?.role !== 'ADMIN' && (
                <SkinTypeModal 
                    show={showSkinTypeModal}
                    onClose={handleSkipSkinType}
                    onComplete={handleSkinTypeSelected}
                />
            )}
        </>
    )
}

export default HomePage