import { createContext, useContext, useEffect, useState } from 'react';
import api from '../config/axiosConfig';
import { obterToken } from '../services/sessao';

const SessaoContext = createContext(null);
export function SessaoProvider({ children }) {
  const [token, setToken] = useState(obterToken);
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(!!token);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  useEffect(() => {
    const atualizar = () => setToken(obterToken());
    window.addEventListener('sessao-alterada', atualizar);
    return () => window.removeEventListener('sessao-alterada', atualizar);
  }, []);
  useEffect(() => {
    if (!token) {
      setUsuario(null);
      setCarregando(false);
      setErro(false);
      return;
    }
    const controller = new AbortController();
    setCarregando(true);
    setErro(false);
    api
      .get('/conta', { signal: controller.signal, ignorarSessaoExpirada: true })
      .then(({ data }) => setUsuario(data))
      .catch((e) => {
        if (!controller.signal.aborted) {
          setUsuario(null);
          setErro(e.response?.status !== 401);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCarregando(false);
      });
    return () => controller.abort();
  }, [token, tentativa]);
  return (
    <SessaoContext.Provider
      value={{ usuario, carregando, erro, token, atualizar: () => setTentativa((t) => t + 1) }}
    >
      {children}
    </SessaoContext.Provider>
  );
}
export function useSessao() {
  return useContext(SessaoContext);
}
