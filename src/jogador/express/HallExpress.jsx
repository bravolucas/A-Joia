import React,{useState,useMemo} from 'react';
import {CartaExpress} from './CartaExpress.jsx';
import {lerAcervoExpress,registrarAcervoExpress} from './acervo.js';
import {lerPersistente} from '../../simulacao/armazenamentoMundo.js';
import {SAVE_EXPRESS_ANUAL} from '../../simulacao/chavesCarreira.js';
import './CartaExpress.css';

const CARTAS_POR_PAGINA=8;
export default function HallExpress({onVoltar}){
 const [{acervo,erro}]=useState(()=>{
  try{const atual=lerPersistente(SAVE_EXPRESS_ANUAL);if(atual)registrarAcervoExpress(atual);return {acervo:lerAcervoExpress(),erro:''};}
  catch(e){try{return {acervo:lerAcervoExpress(),erro:e.message};}catch{return {acervo:{carreiras:[]},erro:e.message};}}
 });
 const [filtro,setFiltro]=useState('todas'),[ordem,setOrdem]=useState('pico'),[selecionada,setSelecionada]=useState(null),[pagina,setPagina]=useState(0),[categoria,setCategoria]=useState('todas');
 const lista=useMemo(()=>acervo.carreiras.filter(c=>filtro==='todas'||(filtro==='encerradas'?c.encerrada:!c.encerrada)).sort((a,b)=>ordem==='pico'?b.pico-a.pico||b.titulos-a.titulos:b.temporadas-a.temporadas||b.pico-a.pico),[acervo,filtro,ordem]);
 const atleta=lista.find(c=>c.id===selecionada?.carreira)||lista[0];
 const carta=atleta?.cartas.find(c=>c.id===selecionada?.carta)||atleta?.cartas.find(c=>c.id==='hall')||atleta?.cartas.reduce((a,b)=>b.ovr>a.ovr?b:a,atleta.cartas[0]);
 const filtradas=useMemo(()=> (atleta?.cartas||[]).filter(c=>categoria==='todas'||(categoria==='niveis'?!c.edicao:categoria==='especiais'?!!c.edicao:c.edicao===categoria)),[atleta,categoria]);
 const paginas=Math.max(1,Math.ceil(filtradas.length/CARTAS_POR_PAGINA)),paginaAtual=Math.min(pagina,paginas-1);
 const visiveis=filtradas.slice(paginaAtual*CARTAS_POR_PAGINA,(paginaAtual+1)*CARTAS_POR_PAGINA);
 const total=acervo.carreiras.reduce((s,c)=>s+c.cartas.length,0);
 return <main className="cx-hall">
 <header className="cx-hall-top"><button type="button" onClick={onVoltar}>← Voltar ao menu</button><span>A JOIA / EXPRESS</span></header>
 <div className="cx-hall-hero"><p>ACERVO PESSOAL</p><h1>Hall da Fama</h1><span>Uma coleção de todas as suas histórias.</span></div>
 {erro&&<p role="alert">{erro}</p>}
 <div className="cx-hall-numeros"><div><strong>{acervo.carreiras.length}</strong><span>Carreiras</span></div><div><strong>{total}</strong><span>Cartas</span></div><div><strong>{acervo.carreiras.reduce((s,c)=>s+c.titulos,0)}</strong><span>Títulos</span></div><div><strong>{Math.max(0,...acervo.carreiras.map(c=>c.pico))}</strong><span>Maior OVR</span></div></div>
 <div className="cx-hall-filtros"><label>Carreiras<select value={filtro} onChange={e=>{setFiltro(e.target.value);setSelecionada(null);setPagina(0);setCategoria('todas')}}><option value="todas">Todas</option><option value="encerradas">Encerradas</option><option value="abertas">Não encerradas</option></select></label><label>Ordenar<select value={ordem} onChange={e=>setOrdem(e.target.value)}><option value="pico">Maior overall</option><option value="temporadas">Mais temporadas</option></select></label></div>
 {!lista.length&&<p>Nenhuma carreira neste acervo. Complete uma temporada no Express para começar sua coleção.</p>}
 {!!lista.length&&<div className="cx-hall-layout"><aside className="cx-hall-lista" aria-label="Carreiras arquivadas">{lista.map(c=><button type="button" key={c.id} aria-pressed={atleta.id===c.id} onClick={()=>{setSelecionada({carreira:c.id});setPagina(0);setCategoria('todas')}}><strong>{c.nome}</strong><span>{c.inicio}–{c.fim} · {c.posicao} · {c.encerrada?'Encerrada':'Não encerrada'}</span><small>{c.pico} OVR · {c.cartas.length} cartas · {c.titulos} títulos</small></button>)}</aside>
 <section className="cx-hall-detalhe"><h2>{atleta.nome}</h2><p>{atleta.temporadas} temporadas · {atleta.totais.jogos} jogos · {atleta.posicao==='GOL'?atleta.totais.defesas+' defesas':atleta.totais.gols+' gols · '+atleta.totais.assist+' assistências'}</p>
 {carta&&<CartaExpress carta={carta}/>}
 <div className="cx-hall-galeria-controles"><label>Tipo de carta<select value={categoria} onChange={e=>{setCategoria(e.target.value);setPagina(0)}}><option value="todas">Todas</option><option value="niveis">Progressão de overall</option><option value="especiais">Edições especiais</option><option value="hall">Hall da Fama</option></select></label><span aria-live="polite">{filtradas.length} cartas · Página {paginaAtual+1} de {paginas}</span></div>
 {!filtradas.length&&<p>Nenhuma carta nesta categoria.</p>}
 <div className="cx-hall-cartas">{visiveis.map(c=><button type="button" key={c.id} aria-pressed={carta?.id===c.id} onClick={()=>setSelecionada({carreira:atleta.id,carta:c.id})}><CartaExpress carta={c} mini/></button>)}</div>
 {paginas>1&&<nav className="cx-hall-paginacao" aria-label="Páginas de cartas"><button type="button" disabled={paginaAtual===0} onClick={()=>setPagina(paginaAtual-1)}>← Anterior</button><span>{paginaAtual+1} / {paginas}</span><button type="button" disabled={paginaAtual===paginas-1} onClick={()=>setPagina(paginaAtual+1)}>Próxima →</button></nav>}
 </section></div>}
 <p className="cx-hall-local">Coleção armazenada neste navegador. Limpar os dados do site poderá apagar o acervo.</p>
 </main>;
}
