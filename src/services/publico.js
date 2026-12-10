import axios from 'axios';
export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080';
// A vitrine funciona mesmo com uma sessão expirada: nenhuma credencial é enviada.
export default axios.create({ baseURL: API_URL, timeout: 15000 });
export const moeda = valor => Number(valor || 0).toLocaleString('pt-BR', {style:'currency',currency:'BRL'});
export const dataHora = valor => valor ? new Date(valor).toLocaleString('pt-BR', {dateStyle:'short',timeStyle:'short'}) : 'Não informado';
export const erroApi = erro => erro.response?.data?.mensagem || 'Não foi possível conectar. Tente novamente.';
