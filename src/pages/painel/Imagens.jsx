import {useState,useEffect,useRef} from 'react';
import api from '../../config/axiosConfig';
import {API_URL,erroApi} from '../../services/publico';
export default function Imagens({leilao,fechar}){
 const urls=useRef([]);
 useEffect(()=>()=>urls.current.forEach(URL.revokeObjectURL),[]);
 const [fotos,setFotos]=useState([]),[mensagem,setMensagem]=useState(''),[ocupado,setOcupado]=useState(false),[carregando,setCarregando]=useState(true);
 async function carregar(){setCarregando(true);try{const lista=(await api.get(`/leiloes/${leilao.id}/imagens`)).data.content; const novas=await Promise.all(lista.map(async f=>{const r=await api.get(`/leiloes/${leilao.id}/imagens/${f.id}/arquivo`,{responseType:"blob"});return {...f,preview:URL.createObjectURL(r.data)};}));urls.current.forEach(URL.revokeObjectURL);urls.current=novas.map(f=>f.preview);setFotos(novas);}catch(e){setMensagem(erroApi(e));}finally{setCarregando(false);}}
 useEffect(()=>{carregar();},[leilao.id]);
 async function enviar(e){e.preventDefault();const arquivo=e.currentTarget.elements.arquivo.files[0];if(!arquivo)return;if(!['image/png','image/jpeg'].includes(arquivo.type)||arquivo.size>5*1024*1024){setMensagem('Envie JPEG ou PNG de até 5 MB.');return;}const f=new FormData();f.append('arquivo',arquivo);setOcupado(true);try{await api.post(`/leiloes/${leilao.id}/imagens`,f);await carregar();setMensagem('Imagem adicionada.');}catch(e){setMensagem(erroApi(e));}finally{setOcupado(false);}}
 async function excluir(id){if(!confirm('Remover esta imagem?'))return;setOcupado(true);try{await api.delete(`/leiloes/${leilao.id}/imagens/${id}`);await carregar();setMensagem('Imagem removida.');}catch(e){setMensagem(erroApi(e));}finally{setOcupado(false);}}
 return <section className="admin-form"><h2>Imagens · {leilao.titulo}</h2><p>A primeira imagem será a capa. Até 12 fotos, JPEG ou PNG, 5 MB por arquivo.</p>{mensagem&&<p className="notice" role="status">{mensagem}</p>}<form onSubmit={enviar}><label>Selecionar foto<input name="arquivo" type="file" accept="image/png,image/jpeg" required disabled={ocupado}/></label><button className="btn btn-primary" disabled={ocupado||fotos.length>=12}>Enviar imagem</button></form>{carregando?<p role="status">Carregando fotos…</p>:fotos.length?<ul className="image-manager">{fotos.map(f=><li key={f.id}><img src={f.preview} alt={'Foto de '+leilao.titulo}/><button className="btn btn-danger" disabled={ocupado} onClick={()=>excluir(f.id)}>Remover</button></li>)}</ul>:<p>Nenhuma imagem cadastrada.</p>}<button className="btn btn-secondary" onClick={fechar}>Voltar</button></section>;
}
