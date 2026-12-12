const API_URL = import.meta.env.PROD
    ? 'https://leilao-api-c2d1.onrender.com'
    : import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080';

export default API_URL;
