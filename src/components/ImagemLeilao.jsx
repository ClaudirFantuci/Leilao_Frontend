import { useEffect, useState } from 'react';
import { API_URL } from '../services/publico';

export function enderecoImagem(url) {
  if (url?.startsWith('/arquivos/')) return API_URL + url;
  if (url?.startsWith('https://') || url?.startsWith('blob:')) return url;
  return '';
}
export default function ImagemLeilao({ src, alt, ...props }) {
  const [falhou, setFalhou] = useState(false);
  useEffect(() => setFalhou(false), [src]);
  if (!src || falhou)
    return (
      <span className="imagem-indisponivel" role="img" aria-label={alt}>
        Imagem indisponível
      </span>
    );
  return <img {...props} src={src} alt={alt} referrerPolicy="no-referrer" onError={() => setFalhou(true)} />;
}
