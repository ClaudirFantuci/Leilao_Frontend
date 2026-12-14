import AcoesLeilao, { ResumoLeilao } from './AcoesLeilao';
import {useEffect,useState} from 'react';
import {Link,NavLink,useOutletContext,useParams,useSearchParams,Navigate} from 'react-router-dom';
import api from '../../config/axiosConfig';
import publico,{erroApi,moeda,dataHora} from '../../services/publico';
import {CabecalhoPublico,Paginador,Falha} from '../catalogo/Compartilhado';
import Formulario from './Formulario';
import GestaoLeilao from './GestaoLeilao';
import PerfisPessoa from './PerfisPessoa';
import './Painel.css';
const configs={leiloes:{titulo:'Meus leilões',url:'/painel/leiloes',sort:'id,desc'},categorias:{titulo:'Categorias',url:'/painel/categorias',sort:'nome,asc'},pessoas:{titulo:'Pessoas',url:'/pessoas',sort:'nome,asc'},perfis:{titulo:'Perfis',url:'/perfis',sort:'tipo,asc'}};
const texto=(name,label,required=true,maxLength=255)=>({name,label,required,maxLength});
const opcoes=valores=>valores.map(v=>({value:v,label:v}));
export default function Painel(){
 const usuario=useOutletContext(),{tipo='leiloes'}=useParams(),[searchParams,setSearchParams]=useSearchParams(),admin=usuario.perfis.includes('ADMIN'),vendedor=usuario.perfis.includes('VENDEDOR');
 const config=configs[tipo];
 const [resultado,setResultado]=useState(null),[termo,setTermo]=useState(''),[page,setPage]=useState(0),[sort,setSort]=useState(config?.sort||'id,desc'),[status,setStatus]=useState(''),[categoria,setCategoria]=useState(''),[inicio,setInicio]=useState(''),[fim,setFim]=useState(''),[categorias,setCategorias]=useState([]),[form,setForm]=useState(null),[detalhe,setDetalhe]=useState(null),[perfis,setPerfis]=useState(null),[mensagem,setMensagem]=useState(''),[erro,setErro]=useState(''),[carregando,setCarregando]=useState(true),[ocupado,setOcupado]=useState(false),[versao,setVersao]=useState(0);
 const [vendedores,setVendedores]=useState([]),[buscando,setBuscando]=useState(false);
 const novoLeilao=tipo==='leiloes' && !!form && !form.id;
 useEffect(()=>{
  if(!admin || !novoLeilao)return;
  const controller=new AbortController();
  async function carregarVendedores(){
   setBuscando(true);
   setVendedores([]);
   try {
    const lista=[];
    for(let page=0; ;page++){
     const {data}=await api.get('/painel/leiloes/vendedores',{params:{page},signal:controller.signal});
     lista.push(...data.content);
     if(page+1>=data.totalPages)break;
    }
    setVendedores(lista);
   } catch(e){
    if(!controller.signal.aborted)setMensagem('Não foi possível listar os vendedores. Feche e abra o cadastro para tentar novamente.');
   } finally {if(!controller.signal.aborted)setBuscando(false);}
  }
  carregarVendedores();
  return ()=>controller.abort();
 },[admin,novoLeilao]);
 async function mudar(item,acao){
  const acoes={abrir:['Abrir','aberto'],encerrar:['Encerrar','encerrado'],cancelar:['Cancelar','cancelado']};
  const [verbo,feito]=acoes[acao];
  const aviso=acao==='cancelar'?' O leilão ficará sem vencedor.':acao==='encerrar'?' Novos lances serão bloqueados.':'';
  if(!confirm(verbo+' o leilão de '+item.titulo+'?'+aviso))return;
  setOcupado(true);
  try {
   await api.post('/painel/leiloes/'+item.id+'/'+acao);
   setMensagem('Leilão '+feito+' com sucesso.');
   setDetalhe(null);
   setPage(0);
  } catch(e){setMensagem(erroApi(e));}
  finally {setOcupado(false);setVersao(v=>v+1);}
 }
 function acoes(item,lista){
  return <AcoesLeilao item={item} ocupado={ocupado} mudar={mudar} editar={editar} imagens={l=>setDetalhe({...l,aba:'Imagens'})}
      excluir={excluir} detalhes={lista?setDetalhe:null}/>;
 }
 const permitido=!!config&&(admin||(tipo==='leiloes'&&vendedor));
 useEffect(()=>{setPage(0);setForm(null);setDetalhe(null);setPerfis(null);setTermo('');setSort(config?.sort||'id,desc');setStatus('');setCategoria('');setInicio('');setFim('');setMensagem('');},[tipo]);
 useEffect(()=>{if(!permitido)return;const controller=new AbortController();setCarregando(true);setErro('');const timer=setTimeout(()=>api.get(config.url,{params:{page,size:10,sort,termo,status:status||undefined,categoria:categoria||undefined,inicio:inicio?inicio+'T00:00:00':undefined,fim:fim?fim+'T23:59:59':undefined},signal:controller.signal}).then(r=>setResultado(r.data)).catch(e=>{if(!controller.signal.aborted)setErro(erroApi(e));}).finally(()=>{if(!controller.signal.aborted)setCarregando(false);}),250);return ()=>{clearTimeout(timer);controller.abort();};},[config,permitido,page,sort,termo,status,categoria,inicio,fim,versao]);
 useEffect(()=>{const id=searchParams.get('imagens');if(tipo==='leiloes'&&permitido&&id)api.get('/painel/leiloes/'+id).then(r=>{setDetalhe({...r.data,aba:'Imagens'});setSearchParams(p=>{const n=new URLSearchParams(p);n.delete('imagens');return n;},{replace:true});}).catch(e=>setMensagem(erroApi(e)));},[tipo,permitido,searchParams,setSearchParams]);
 useEffect(()=>{if(tipo==='leiloes')publico.get('/categorias',{params:{size:100}}).then(r=>setCategorias(r.data.content)).catch(e=>setErro(erroApi(e)));},[tipo]);
 if(!config)return <Navigate to="/painel/leiloes" replace/>;
 if(tipo==='leiloes'&&!permitido&&usuario.perfis.includes('COMPRADOR'))return <Navigate to="/comprador" replace/>;
 if(!permitido)return <><CabecalhoPublico/><main className="screen-message"><h1>Área restrita</h1><p>Seu perfil não permite gerenciar estes registros.</p><Link to="/conta">Minha conta</Link><Link to="/">Explorar carros</Link></main></>;
 const campos=tipo==='categorias'?[texto('nome','Nome'),{...texto('observacao','Observação',false),type:'textarea',wide:true}]:tipo==='perfis'?[{name:'tipo',label:'Tipo',required:true,options:opcoes(['ADMIN','VENDEDOR','COMPRADOR'])}]:tipo==='pessoas'?[texto('nome','Nome',true,120),{...texto('email','E-mail',true,254),type:'email'},...(!form?.id?[{name:'senha',label:'Senha inicial',required:true,type:'password',maxLength:72}]:[]),{name:'ativo',label:'Situação',options:[{value:'true',label:'Ativo'},{value:'false',label:'Inativo'}]}]:[
 ...(admin && novoLeilao ? [{name:'vendedorId',label:'Vendedor',wide:true,required:true,
  options:[{value:'eu',label:'Publicar em meu nome · '+usuario.nome},...vendedores.map(v=>({value:v.id,label:v.nome+' · #'+v.id}))]}]:[]),
 texto('titulo','Título'),{name:'categoriaId',label:'Categoria',required:true,options:categorias.map(c=>({value:c.id,label:c.nome}))},{...texto('descricao','Descrição curta'),type:'textarea',wide:true},{...texto('descricaoDetalhada','Descrição completa',false),type:'textarea',wide:true},{name:'dataHoraInicio',label:'Início',required:true,type:'datetime-local'},{name:'dataHoraFim',label:'Término',required:true,type:'datetime-local'},{name:'lanceMinimo',label:'Lance mínimo (R$)',type:'number',required:true,min:.01,max:999999999999.99,step:'.01'},{name:'valorIncremento',label:'Incremento (R$)',type:'number',required:true,min:.01,max:999999999999.99,step:'.01'},texto('observacao','Observação',false)];
 async function salvar(dados){setOcupado(true);setMensagem('');try{let payload={...dados};if(tipo==='leiloes'){payload.categoria={id:Number(dados.categoriaId)};payload.lanceMinimo=Number(dados.lanceMinimo);payload.valorIncremento=Number(dados.valorIncremento);delete payload.categoriaId;delete payload.vendedorId;}if(tipo==='pessoas')payload.ativo=String(dados.ativo)!=='false';if(dados.id)await api.put(config.url+'/'+dados.id,payload);else await api.post(config.url,payload,{params:{vendedorId:admin&&novoLeilao&&dados.vendedorId!=='eu'?dados.vendedorId:undefined}});
 setForm(null);setMensagem(novoLeilao?'Leilão em análise. Use Abrir leilão a partir da data de início.':'Registro salvo.');
 if(novoLeilao){setPage(0);setStatus('');setTermo('');setCategoria('');setInicio('');setFim('');setSort('id,desc');}setVersao(v=>v+1);}catch(e){setMensagem(erroApi(e));}finally{setOcupado(false);}}
 async function excluir(item){if(!confirm('Excluir '+(item.titulo||item.nome||item.tipo)+'?'))return;setOcupado(true);try{await api.delete(config.url+'/'+item.id);setDetalhe(null);setMensagem('Registro excluído.');setPage(0);setVersao(v=>v+1);}catch(e){setMensagem(erroApi(e));}finally{setOcupado(false);}}
 function editar(item){setDetalhe(null);setForm({...item,categoriaId:item.categoria?.id,ativo:String(item.ativo??true)});}
 function filtro(setter,valor){setter(valor);setPage(0);}
 return <><CabecalhoPublico/><main className="catalog-container"><nav className="admin-nav" aria-label="Painel administrativo">{(admin||vendedor)&&<NavLink to="/painel/leiloes">Leilões</NavLink>}{admin&&<><NavLink to="/painel/categorias">Categorias</NavLink><NavLink to="/painel/pessoas">Pessoas</NavLink><NavLink to="/painel/perfis">Perfis</NavLink></>}<NavLink to="/conta">Minha conta</NavLink></nav><div className="catalog-heading"><div><span className="eyebrow">Olá, {usuario.nome}</span><h1>{admin&&tipo==='leiloes'?'Gerenciar leilões':config.titulo}</h1></div>{!form&&!perfis&&!detalhe&&<button className="btn btn-primary" onClick={()=>setForm(tipo==='leiloes'?{status:'EM_ANALISE',vendedorId:'eu'}:{ativo:'true'})}>{tipo==='leiloes'?'Novo leilão +':'Novo registro +'}</button>}</div>{mensagem&&<p className="notice" role="status">{mensagem}</p>}
 {form?<>{novoLeilao&&<p className="notice" role="status">{buscando?'Carregando vendedores…':'Salve o leilão, adicione fotos e use Abrir leilão para publicá-lo.'}</p>}<Formulario key={form.id||'novo'} titulo={form.id?'Editar registro':'Novo registro'} campos={campos} inicial={form} salvar={salvar} cancelar={()=>setForm(null)} ocupado={ocupado||buscando}/></>:detalhe&&tipo==='leiloes'?<GestaoLeilao key={detalhe.id+'-'+detalhe.aba} item={detalhe} fechar={()=>{setDetalhe(null);setVersao(v=>v+1);}} acoes={acoes}/>:perfis?<PerfisPessoa pessoa={perfis} fechar={()=>{setPerfis(null);setVersao(v=>v+1);}}/>:detalhe?<section className="admin-form"><h2>{detalhe.titulo||detalhe.nome||detalhe.tipo}</h2>{Object.entries(detalhe).filter(([k,v])=>typeof v!=='object'&&!['id'].includes(k)).map(([k,v])=><p key={k}><strong>{k}: </strong>{String(v??'')}</p>)}<div className="admin-actions">{tipo==='leiloes'?acoes(detalhe,false):<button className="btn btn-primary" onClick={()=>editar(detalhe)}>Editar</button>}{tipo==='pessoas'&&<button className="btn btn-secondary" onClick={()=>{setPerfis(detalhe);setDetalhe(null);}}>Perfis</button>}<button className="btn btn-secondary" onClick={()=>setDetalhe(null)}>Voltar</button></div></section>:<><section className="admin-filters" aria-label="Filtros"><label>Buscar<input type="search" maxLength={120} placeholder={tipo==='pessoas'?'Nome ou e-mail':'Buscar por nome ou título'} value={termo} onChange={e=>filtro(setTermo,e.target.value)}/></label><label>Ordenação<select value={sort} onChange={e=>filtro(setSort,e.target.value)}><option value={config.sort}>Padrão</option><option value="id,asc">Mais antigos</option><option value="id,desc">Mais recentes</option></select></label>{tipo==='leiloes'&&<><label>Status<select value={status} onChange={e=>filtro(setStatus,e.target.value)}><option value="">Todos</option>{['ABERTO','ENCERRADO','CANCELADO','EM_ANALISE'].map(s=><option key={s}>{s}</option>)}</select></label><label>Categoria<select value={categoria} onChange={e=>filtro(setCategoria,e.target.value)}><option value="">Todas</option>{categorias.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select></label><label>A partir de<input type="date" value={inicio} onChange={e=>filtro(setInicio,e.target.value)}/></label><label>Até<input type="date" min={inicio} value={fim} onChange={e=>filtro(setFim,e.target.value)}/></label></>}</section><div aria-live="polite" aria-busy={carregando}>{carregando?<p className="notice" role="status">Carregando registros…</p>:erro?<Falha mensagem={erro} repetir={()=>setVersao(v=>v+1)}/>:!resultado?.content.length?<section className="catalog-empty"><h2>Nenhum registro encontrado</h2><p>Altere os filtros ou adicione o primeiro registro.</p></section>:<><ul className="admin-list">{resultado.content.map(item=>tipo==='leiloes'?<li key={item.id} className="linha-leilao">
 <ResumoLeilao item={item}/>{acoes(item,true)}</li>:<li key={item.id}><div><h3>{item.titulo||item.nome||item.tipo}</h3><p className="text-muted">{tipo==='leiloes'?`${item.status} · ${moeda(item.lanceMinimo)} · ${dataHora(item.dataHoraFim)}`:item.email||item.observacao||'Perfil de acesso'}</p></div><div className="admin-actions"><button className="btn btn-secondary" onClick={()=>setDetalhe(item)}>Detalhes</button><button className="btn btn-secondary" disabled={ocupado} onClick={()=>editar(item)}>Editar</button>{tipo==='pessoas'&&<button className="btn btn-secondary" onClick={()=>setPerfis(item)}>Perfis</button>}<button className="btn btn-danger" disabled={ocupado} onClick={()=>excluir(item)}>Excluir</button></div></li>)}</ul><Paginador pagina={page} total={resultado.totalPages} alterar={setPage}/></>}</div></>}
 </main></>;
}
