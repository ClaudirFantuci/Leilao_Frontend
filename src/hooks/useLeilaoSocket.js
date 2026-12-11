import {useEffect, useRef, useState} from 'react';
import {API_URL} from '../services/publico';

export default function useLeilaoSocket(id, atualizar) {
    const callback = useRef(atualizar);
    callback.current = atualizar;
    const [estado, setEstado] = useState('conectando');
    useEffect(() => {
        if (!id) return;
        let socket, reconexao, heartbeat, encerrado = false, falhas = 0;
        const url = new URL(API_URL, window.location.origin);
        url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
        url.pathname = url.pathname.replace(/\/$/, '') + '/ws/leiloes/' + id;
        url.search = ''; url.hash = '';
        function conectar() {
            if (encerrado) return;
            setEstado(falhas ? 'reconectando' : 'conectando');
            try { socket = new WebSocket(url); }
            catch { agendar(); return; }
            socket.onopen = () => {
                falhas = 0; setEstado('ativo');
                heartbeat = setInterval(() => { if (socket.readyState === WebSocket.OPEN) socket.send('ping'); }, 25000);
            };
            socket.onmessage = evento => {
                try {
                    const dados = JSON.parse(evento.data);
                    if (dados.tipo === 'LANCE_ATUALIZADO' && String(dados.leilaoId) === String(id)) callback.current();
                } catch { /* mensagens desconhecidas não alteram a tela */ }
            };
            socket.onerror = () => socket.close();
            socket.onclose = evento => {
                clearInterval(heartbeat);
                if (!encerrado) {
                    if (evento.code === 1008) { setEstado('indisponivel'); callback.current(); }
                    else agendar();
                }
            };
        }
        function agendar() {
            if (encerrado) return;
            setEstado('reconectando');
            clearTimeout(reconexao);
            reconexao = setTimeout(conectar, Math.min(30000, 1000 * 2 ** Math.min(falhas++,5)) + Math.random()*500);
        }
        function retomar() {
            if (document.visibilityState !== 'hidden') callback.current();
        }
        conectar();
        window.addEventListener('focus', retomar);
        window.addEventListener('online', retomar);
        return () => { encerrado = true; clearTimeout(reconexao); clearInterval(heartbeat); socket?.close(); window.removeEventListener('focus',retomar); window.removeEventListener('online',retomar); };
    }, [id]);
    return estado;
}
