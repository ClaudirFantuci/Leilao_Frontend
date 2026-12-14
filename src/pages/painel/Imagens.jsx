import { useState, useEffect, useRef } from 'react';
import api from '../../config/axiosConfig';
import { erroApi } from '../../services/publico';
import ImagemLeilao, { enderecoImagem } from '../../components/ImagemLeilao';

export default function Imagens({ leilao, fechar }) {
  const urls = useRef([]),
    geracao = useRef(0);
  const [fotos, setFotos] = useState([]),
    [mensagem, setMensagem] = useState(''),
    [ocupado, setOcupado] = useState(false),
    [carregando, setCarregando] = useState(true),
    [endereco, setEndereco] = useState('');
  useEffect(
    () => () => {
      geracao.current++;
      urls.current.forEach(URL.revokeObjectURL);
    },
    [],
  );
  async function carregar() {
    const versao = ++geracao.current;
    setCarregando(true);
    try {
      const lista = (await api.get(`/leiloes/${leilao.id}/imagens`)).data.content;
      const novas = await Promise.all(
        lista.map(async (f) => {
          if (f.url.startsWith('https://')) return { ...f, preview: enderecoImagem(f.url), externa: true };
          try {
            const r = await api.get(`/leiloes/${leilao.id}/imagens/${f.id}/arquivo`, {
              responseType: 'blob',
            });
            return { ...f, preview: URL.createObjectURL(r.data) };
          } catch (e) {
            return { ...f, preview: '', ausente: e.response?.status === 404 };
          }
        }),
      );
      if (geracao.current !== versao) {
        novas.filter((f) => f.preview.startsWith('blob:')).forEach((f) => URL.revokeObjectURL(f.preview));
        return;
      }
      urls.current.forEach(URL.revokeObjectURL);
      urls.current = novas.filter((f) => f.preview.startsWith('blob:')).map((f) => f.preview);
      setFotos(novas);
    } catch (e) {
      if (geracao.current === versao) setMensagem(erroApi(e));
    } finally {
      if (geracao.current === versao) setCarregando(false);
    }
  }
  useEffect(() => {
    carregar();
  }, [leilao.id]);
  async function enviar(e) {
    e.preventDefault();
    const form = e.currentTarget,
      arquivo = form.elements.arquivo.files[0];
    if (!arquivo || ocupado) return;
    if (!['image/png', 'image/jpeg'].includes(arquivo.type) || arquivo.size > 5 * 1024 * 1024) {
      setMensagem('Envie JPEG ou PNG de até 5 MB.');
      return;
    }
    const f = new FormData();
    f.append('arquivo', arquivo);
    setOcupado(true);
    setMensagem('');
    try {
      await api.post(`/leiloes/${leilao.id}/imagens`, f);
      await carregar();
      form.reset();
      setMensagem('Imagem adicionada.');
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  async function restaurar(id, arquivo) {
    if (!arquivo || ocupado) return;
    const dados = new FormData();
    dados.append('arquivo', arquivo);
    setOcupado(true);
    try {
      await api.put('/leiloes/' + leilao.id + '/imagens/' + id + '/arquivo', dados);
      await carregar();
      setMensagem('Foto restaurada.');
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  async function enviarUrl(e) {
    e.preventDefault();
    if (ocupado) return;
    setOcupado(true);
    setMensagem('');
    try {
      await api.post(`/leiloes/${leilao.id}/imagens/url`, { url: endereco.trim() });
      setEndereco('');
      await carregar();
      setMensagem('Imagem por URL adicionada.');
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  async function excluir(id) {
    if (!confirm('Remover esta imagem?')) return;
    setOcupado(true);
    try {
      await api.delete(`/leiloes/${leilao.id}/imagens/${id}`);
      await carregar();
      setMensagem('Imagem removida.');
    } catch (e) {
      setMensagem(erroApi(e));
    } finally {
      setOcupado(false);
    }
  }
  let urlValida = false;
  try {
    const u = new URL(endereco);
    urlValida = u.protocol === 'https:' && /\.(png|jpe?g|webp)$/i.test(u.pathname);
  } catch {
    /* URL incompleta */
  }
  return (
    <section className="admin-form">
      <h2>Imagens · {leilao.titulo}</h2>
      <p>A primeira imagem será a capa. Até 12 fotos por leilão.</p>
      {mensagem && (
        <p className="notice" role="status">
          {mensagem}
        </p>
      )}
      <div className="image-inputs">
        <form onSubmit={enviar}>
          <h3>Enviar arquivo</h3>
          <label>
            Foto PNG ou JPEG
            <input name="arquivo" type="file" accept="image/png,image/jpeg" required disabled={ocupado} />
          </label>
          <small>Até 5 MB por arquivo.</small>
          <button className="btn btn-primary" disabled={ocupado || carregando || fotos.length >= 12}>
            Enviar imagem
          </button>
        </form>
        <form onSubmit={enviarUrl}>
          <h3>Adicionar por URL</h3>
          <label>
            Link direto da imagem
            <input
              type="url"
              required
              maxLength={2048}
              value={endereco}
              disabled={ocupado}
              placeholder="https://exemplo.com/carro.png"
              onChange={(e) => setEndereco(e.target.value)}
              aria-describedby="ajuda-imagem-url"
            />
          </label>
          <small id="ajuda-imagem-url">URL pública HTTPS terminada em .png, .jpg, .jpeg ou .webp.</small>
          {endereco && !urlValida && (
            <small className="field-error">Informe o link direto de uma imagem.</small>
          )}
          <button
            className="btn btn-primary"
            disabled={ocupado || carregando || fotos.length >= 12 || !urlValida}
          >
            Adicionar URL
          </button>
        </form>
      </div>
      {carregando ? (
        <p role="status">Carregando fotos…</p>
      ) : fotos.length ? (
        <ul className="image-manager">
          {fotos.map((f, i) => (
            <li key={f.id}>
              <ImagemLeilao src={f.preview} alt={'Foto de ' + leilao.titulo} />
              {f.ausente && (
                <label>
                  Restaurar foto #{f.id}
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    disabled={ocupado}
                    onChange={(e) => restaurar(f.id, e.target.files[0])}
                  />
                </label>
              )}
              <small>
                {i === 0 ? 'Capa · ' : ''}
                {f.externa ? 'Imagem por URL' : 'Arquivo enviado'}
              </small>
              <button className="btn btn-danger" disabled={ocupado} onClick={() => excluir(f.id)}>
                Remover
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>Nenhuma imagem cadastrada.</p>
      )}
      <button className="btn btn-secondary" disabled={ocupado} onClick={fechar}>
        Voltar
      </button>
    </section>
  );
}
