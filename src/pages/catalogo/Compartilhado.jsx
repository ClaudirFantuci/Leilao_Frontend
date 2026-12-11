import { Link } from 'react-router-dom';
import { Marca } from '../../components/header/Header';
import { useSessao } from '../../hooks/useSessao';
import './Catalogo.css';
export function CabecalhoPublico() {
 const { carregando, token } = useSessao();
 return <header className="site-header"><div className="header-inner"><Marca/><nav aria-label="Navegação principal"><Link to="/">Explorar carros</Link><Link to="/painel">Meu painel</Link></nav>{!carregando && !token && <Link className="btn btn-primary" to="/login">Entrar</Link>}</div></header>;
}
export function Esqueleto({quantidade=6}) {
 return <div className="catalog-grid" aria-label="Carregando leilões" role="status">{Array.from({length:quantidade},(_,i)=><div key={i} className="auction-skeleton"><div/><p/><p/></div>)}</div>;
}
export function Paginador({pagina,total,alterar}) {
 return <nav className="pagination" aria-label="Paginação"><button className="btn btn-secondary" disabled={pagina===0} onClick={()=>alterar(pagina-1)}>← Anterior</button><span>Página {pagina+1} de {Math.max(1,total)}</span><button className="btn btn-secondary" disabled={pagina+1>=total} onClick={()=>alterar(pagina+1)}>Próxima →</button></nav>;
}
export function Falha({mensagem,repetir}) {return <section className="catalog-empty" role="alert"><h2>Não conseguimos carregar</h2><p>{mensagem}</p><button className="btn btn-primary" onClick={repetir}>Tentar novamente</button></section>;}
export function Rodape() {return <footer className="site-footer"><strong>lance. Leilões de carros</strong><span>Encontre seu próximo caminho.</span></footer>;}
