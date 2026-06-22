import { useEffect, useState } from 'react';
import { Modal } from 'react-bootstrap';
import api from '../../api/axios';
import { suggestionsApi } from '../../api/suggestions';
import toast from 'react-hot-toast';

function SkinTypeModal({ show, onClose, onComplete }) {
    const [skinTypes, setSkinTypes] = useState([]);
    const [selectedSkinType, setSelectedSkinType] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        if (show) {
            fetchSkinTypes();
        }
    }, [show]);

    const fetchSkinTypes = async () => {
        try {
            const response = await api.get('/skintype/all');
            setSkinTypes(response.data);
        } catch (error) {
            console.error('Failed to fetch skin types:', error);
        } finally {
            setFetching(false);
        }
    };

    const handleSubmit = async () => {
        if (!selectedSkinType) {
            toast.error('Please select your skin type');
            return;
        }

        setLoading(true);
        try {
            await suggestionsApi.setUserSkinType(selectedSkinType);
            toast.success('Skin type saved! You will see personalized recommendations.');
            if (onComplete) onComplete();
            onClose();
        } catch (error) {
            toast.error('Failed to save skin type');
        } finally {
            setLoading(false);
        }
    };

    const getSkinIcon = (name) => {
        const icons = {
            'Oily': 'fa-tint',
            'Dry': 'fa-leaf',
            'Combination': 'fa-adjust',
            'Normal': 'fa-smile',
            'Sensitive': 'fa-heartbeat'
        };
        return icons[name] || 'fa-spa';
    };

    const getSkinDescription = (name) => {
        const descriptions = {
            'Oily': 'Prone to shine, larger pores',
            'Dry': 'Feels tight, may flake',
            'Combination': 'Oily T-zone, dry cheeks',
            'Normal': 'Balanced, minimal issues',
            'Sensitive': 'Easily irritated, redness prone'
        };
        return descriptions[name] || 'Find your perfect match';
    };

    return (
        <Modal show={show} onHide={onClose} centered className="skin-type-modal" backdrop="static" keyboard={false}>
            <Modal.Body className="p-0">
                {/* Hero Section */}
                <div className="modal-hero">
                    <div className="modal-hero-overlay"></div>
                    <div className="modal-hero-content">
                        <div className="modal-icon">
                            <i className="fas fa-spa"></i>
                        </div>
                        <h2>Discover Your Perfect Match</h2>
                        <p>Select your skin type and let us personalize your skincare journey</p>
                    </div>
                </div>

                {/* Skin Types Section */}
                <div className="modal-content-inner">
                    {fetching ? (
                        <div className="text-center py-5">
                            <div className="spinner-border" style={{ color: '#D4A574' }} role="status"></div>
                            <p className="mt-3 text-muted">Loading skin types...</p>
                        </div>
                    ) : (
                        <>
                            <div className="skin-types-wrapper">
                                <div className="skin-types-grid">
                                    {skinTypes.map(skin => (
                                        <div 
                                            key={skin.id}
                                            className={`skin-card ${selectedSkinType === skin.id ? 'selected' : ''}`}
                                            onClick={() => setSelectedSkinType(skin.id)}
                                        >
                                            <div className="skin-card-icon">
                                                <i className={`fas ${getSkinIcon(skin.name)}`}></i>
                                            </div>
                                            <h4>{skin.name} Skin</h4>
                                            <p>{getSkinDescription(skin.name)}</p>
                                            {selectedSkinType === skin.id && (
                                                <div className="selected-check">
                                                    <i className="fas fa-check-circle"></i>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="modal-actions">
                                <button className="btn-skip" onClick={onClose} disabled={loading}>
                                    Skip for now
                                </button>
                                <button className="btn-continue" onClick={handleSubmit} disabled={loading}>
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            Continue <i className="fas fa-arrow-right ms-2"></i>
                                        </>
                                    )}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </Modal.Body>

            <style>{`
                /* Modal Container */
                .skin-type-modal .modal-content {
                    border-radius: 32px;
                    overflow: hidden;
                    border: none;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                    max-width: 550px;
                    width: 90%;
                    margin: 0 auto;
                }

                /* Hero Section */
                .modal-hero {
                    position: relative;
                    background: linear-gradient(135deg, #2D2A24 0%, #1a1814 100%);
                    padding: 35px 25px;
                    text-align: center;
                }

                .modal-hero-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" opacity="0.05"><path fill="%23D4A574" d="M20,20 L80,20 L80,80 L20,80 Z"/><circle cx="50" cy="50" r="15"/></svg>') repeat;
                    background-size: 30px;
                }

                .modal-hero-content {
                    position: relative;
                    z-index: 1;
                }

                .modal-icon {
                    width: 60px;
                    height: 60px;
                    background: linear-gradient(135deg, #D4A574, #BFA05A);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 15px;
                    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
                }

                .modal-icon i {
                    font-size: 1.6rem;
                    color: white;
                }

                .modal-hero h2 {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 1.5rem;
                    font-weight: 600;
                    color: white;
                    margin-bottom: 8px;
                    letter-spacing: 1px;
                }

                .modal-hero p {
                    font-size: 0.75rem;
                    color: rgba(255, 255, 255, 0.7);
                    margin: 0;
                }

                /* Content Inner */
                .modal-content-inner {
                    padding: 25px;
                    background: #FFFDF9;
                }

                /* Skin Types Grid - Horizontal Scroll for small screens */
                .skin-types-wrapper {
                    margin-bottom: 25px;
                }

                .skin-types-grid {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                /* Skin Card - Horizontal Layout */
                .skin-card {
                    background: white;
                    border-radius: 16px;
                    padding: 15px 20px;
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    border: 1.5px solid rgba(212, 165, 116, 0.15);
                    position: relative;
                }

                .skin-card:hover {
                    transform: translateX(5px);
                    border-color: #D4A574;
                    box-shadow: 0 5px 15px rgba(212, 165, 116, 0.1);
                }

                .skin-card.selected {
                    border-color: #D4A574;
                    background: linear-gradient(135deg, #FFFDF9 0%, #F9F5F0 100%);
                }

                .skin-card-icon {
                    width: 50px;
                    height: 50px;
                    background: #F9F5F0;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                    transition: all 0.3s ease;
                }

                .skin-card.selected .skin-card-icon {
                    background: #D4A574;
                }

                .skin-card-icon i {
                    font-size: 1.3rem;
                    color: #D4A574;
                    transition: all 0.3s ease;
                }

                .skin-card.selected .skin-card-icon i {
                    color: white;
                }

                .skin-card-info {
                    flex: 1;
                }

                .skin-card h4 {
                    font-family: 'Cormorant Garamond', serif;
                    font-size: 1rem;
                    font-weight: 600;
                    margin: 0 0 4px;
                    color: #2D2A24;
                }

                .skin-card p {
                    font-size: 0.7rem;
                    color: #A89F94;
                    margin: 0;
                }

                .selected-check {
                    position: absolute;
                    right: 15px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #27ae60;
                }

                .selected-check i {
                    font-size: 1.1rem;
                }

                /* Action Buttons */
                .modal-actions {
                    display: flex;
                    gap: 12px;
                    justify-content: flex-end;
                    margin-top: 10px;
                }

                .btn-skip {
                    background: transparent;
                    border: 1.5px solid rgba(212, 165, 116, 0.4);
                    padding: 8px 20px;
                    border-radius: 40px;
                    font-size: 0.8rem;
                    font-weight: 500;
                    color: #2D2A24;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .btn-skip:hover {
                    border-color: #D4A574;
                    background: rgba(212, 165, 116, 0.05);
                }

                .btn-continue {
                    background: linear-gradient(135deg, #2D2A24 0%, #1a1814 100%);
                    border: none;
                    padding: 8px 24px;
                    border-radius: 40px;
                    font-size: 0.8rem;
                    font-weight: 500;
                    color: white;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .btn-continue:hover:not(:disabled) {
                    background: #D4A574;
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(212, 165, 116, 0.3);
                }

                .btn-continue:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                /* Mobile Responsive */
                @media (max-width: 576px) {
                    .skin-type-modal .modal-content {
                        width: 95%;
                        border-radius: 24px;
                    }

                    .modal-hero {
                        padding: 25px 20px;
                    }

                    .modal-hero h2 {
                        font-size: 1.3rem;
                    }

                    .modal-content-inner {
                        padding: 20px;
                    }

                    .skin-card {
                        padding: 12px 15px;
                        gap: 12px;
                    }

                    .skin-card-icon {
                        width: 42px;
                        height: 42px;
                    }

                    .skin-card-icon i {
                        font-size: 1.1rem;
                    }

                    .skin-card h4 {
                        font-size: 0.9rem;
                    }

                    .skin-card p {
                        font-size: 0.65rem;
                    }

                    .modal-actions {
                        flex-direction: column;
                        gap: 10px;
                    }

                    .btn-skip, .btn-continue {
                        width: 100%;
                        text-align: center;
                        padding: 10px;
                    }
                }
            `}</style>
        </Modal>
    );
}

export default SkinTypeModal;