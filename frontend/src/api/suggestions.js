import api from './axios';

export const suggestionsApi = {
    // Get user's current skin type
    getMySkinType: () => api.get('/suggestions/my-skin-type'),
    
    // Set user's skin type
    setUserSkinType: (skinTypeId) => api.post('/suggestions/set-skin-type', { skinTypeId }),
    
    // Get personalized product suggestions
    getSuggestionsForMe: () => api.get('/suggestions/for-me'),
};