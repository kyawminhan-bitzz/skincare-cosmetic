import axios from 'axios';

//  Global helper to determine the correct base URL for images and media assets
export const BACKEND_URL = (() => {
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return 'http://localhost:8080';
        }
        // If loaded via ngrok tunnel, use relative path so Vite proxy handles it safely over HTTPS
        if (hostname.includes('ngrok-free.dev') || hostname.includes('ngrok-free.app')) {
            return '/api';
        }
        return `http://${hostname}:8080`;
    }
    return 'http://localhost:8080';
})();

const api = axios.create({
    baseURL: '/api', // Relative path so Vite dev server proxies requests securely to local backend
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 seconds timeout
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`📡 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor 
api.interceptors.response.use(
    (response) => {
        console.log(`✅ ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        let errorMessage = 'Something went wrong';
        
        if (error.code === 'ECONNABORTED') {
            errorMessage = 'Request timeout. Server is taking too long to respond.';
            console.error('❌ Timeout Error:', error.message);
        } else if (error.response) {
            // Server responded with an error status code
            const data = error.response.data;
            if (typeof data === 'string') {
                errorMessage = data;
            } else if (data && typeof data === 'object') {
                errorMessage = data.message || data.error || JSON.stringify(data);
            } else {
                errorMessage = `Error ${error.response.status}: ${error.response.statusText}`;
            }
            console.error(`❌ API Error ${error.response.status}:`, errorMessage);
        } else if (error.request) {
            // Request was made but no response was received (Network / Private Network Space block issues)
            errorMessage = 'Cannot connect to server. Please check if backend is running.';
            console.error('❌ Network Error:', error.message);
        } else {
            errorMessage = error.message;
            console.error('❌ Error:', error.message);
        }
        
        const customError = new Error(errorMessage);
        customError.status = error.response?.status;
        customError.originalError = error;
        
        // Handle session expiry
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/';
        }
        
        return Promise.reject(customError);
    }
);

export default api;