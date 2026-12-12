import axios from 'axios';
import { obterToken, limparSessao } from '../services/sessao';
import API_URL from './apiUrl';

const api = axios.create({
    baseURL: API_URL,
    timeout: 15000
});

api.interceptors.request.use(config => {
    const token = obterToken();
    if (token) config.headers.Authorization = 'Bearer ' + token;
    return config;
});

api.interceptors.response.use(response => response, error => {
    if (error.response?.status === 401 && obterToken()) {
        limparSessao();
        if (!error.config?.ignorarSessaoExpirada) window.location.replace('/login');
    }
    return Promise.reject(error);
});

export default api;
