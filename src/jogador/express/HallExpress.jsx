import React,{useState,useMemo} from 'react';
import {CartaExpress} from './CartaExpress.jsx';
import {cartasVisiveis} from './cartasVisiveis.js';
import {lerAcervoExpress,registrarAcervoExpress} from './acervo.js';
import {lerPersistente} from '../../simulacao/armazenamentoMundo.js';
import {SAVE_EXPRESS_ANUAL} from '../../simulacao/chavesCarreira.js';
import {filtrarCarreirasHall,filtrarCartasHall,destaqueHall,resumoHall} from './galeriaHall.js';
import './CartaExpress.css';

const CARTAS_POR_PAGINA=8;
export default function HallExpress({onVoltar}){
 const comCartas=cartasVisiveis();
 const [{acervo,erro}]=useState(()=>{
  try{const atual=lerPersistente(SAVE_EXPRESS_ANUAL);if(atual)registrarAcervoExpress(atual);return {acervo:lerAcervoExpress(),erro:''};}
  catch(e){try{return {acervo:lerAcervoExpress(),erro:e.message};}catch{return {acervo:{carreiras:[]},erro:e.message};}}
 });
 const [filtro,setFiltro]=useState('todas'),[ordem,setOrdem]=useState('pico'),[selecionada,setSelecionada]=useState(null),[pagina,setPagina]=useState(0),[categoria,setCategoria]=useState('todas');
 const [profissaoEscolhida,setProfissao]=useState('jogador');
 const [busca,setBusca]=useState(''),[ordemCarta,setOrdemCarta]=useState('recente'),[clube,setClube]=useState('');
 const lista=useMemo(()=>filtrarCarreirasHall(acervo.carreiras,{filtro,ordem,busca}),[acervo,filtro,ordem,busca]);
 const atleta=lista.find(c=>c.id===selecionada?.carreira)||lista[0];
 const profissao=atleta?.soloTecnico?'treinador':profissaoEscolhida;
 const cartasProfissao=profissao==='treinador'?atleta?.tecnico?.cartas||[]:atleta?.cartas||[];
 const filtradas=useMemo(()=>filtrarCartasHall(cartasProfissao,{categoria,ordem:ordemCarta,clube}),[cartasProfissao,categoria,ordemCarta,clube]);
 const carta=destaqueHall(filtradas,selecionada?.carreira===atleta?.id?selecionada?.carta:null);
 const paginas=Math.max(1,Math.ceil(filtradas.length/CARTAS_POR_PAGINA)),paginaAtual=Math.min(pagina,paginas-1);
 const visiveis=filtradas.slice(paginaAtual*CARTAS_POR_PAGINA,(paginaAtual+1)*CARTAS_POR_PAGINA);
 const total=acervo.carreiras.reduce((s,c)=>s+c.cartas.length+(c.tecnico?.cartas?.length||0),0);
 return <main className="cx-hall">
 <header className="cx-hall-top"><button type="button" onClick={onVoltar}>← Voltar ao menu</button><span>A JOIA / EXPRESS</span></header>
 <div className="cx-hall-hero"><p>ACERVO PESSOAL</p><h1>Hall da Fama</h1><span>Uma coleção de todas as suas histórias.</span></div>
 {erro&&<p role="alert">{erro}</p>}
 <div className="cx-hall-numeros" style={comCartas?undefined:{gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}><div><strong>{acervo.carreiras.length}</strong><span>Carreiras</span></div>{comCartas&&<div><strong>{total}</strong><span>Cartas</span></div>}<div><strong>{acervo.carreiras.reduce((s,c)=>s+c.titulos,0)}</strong><span>Títulos</span></div><div><strong>{Math.max(0,...acervo.carreiras.filter(c=>!c.soloTecnico).map(c=>c.pico))}</strong><span>Maior OVR</span></div></div>
 <div className="cx-hall-filtros"><label>Buscar atleta ou clube<input type="search" value={busca} placeholder="Nome, clube, nacionalidade..." onChange={e=>{setBusca(e.target.value);setSelecionada(null);setPagina(0);setCategoria('todas');setClube('')}}/></label><label>Carreiras<select value={filtro} onChange={e=>{setFiltro(e.target.value);setSelecionada(null);setPagina(0);setCategoria('todas');setClube('')}}><option value="todas">Todas</option><option value="encerradas">Encerradas</option><option value="abertas">Não encerradas</option></select></label><label>Ordenar<select value={ordem} onChange={e=>setOrdem(e.target.value)}><option value="pico">Maior overall</option><option value="temporadas">Mais temporadas</option><option value="titulos">Mais títulos</option><option value="premios">Mais prêmios</option><option value="fim">Mais recentes</option></select></label></div>
 {!lista.length&&<p>{acervo.carreiras.length?'Nenhuma carreira encontrada com estes filtros.':'Nenhuma carreira neste acervo. Complete uma temporada no Express para começar sua coleção.'}</p>}
 {!!lista.length&&<div className="cx-hall-layout"><aside className="cx-hall-lista" aria-label="Carreiras arquivadas">{lista.map(c=><button type="button" key={c.id} aria-pressed={atleta.id===c.id} onClick={()=>{setSelecionada({carreira:c.id});setProfissao('jogador');setPagina(0);setCategoria('todas');setClube('')}}><strong>{c.nome}</strong><span>{c.inicio}–{c.fim} · {c.posicao} · {c.encerrada?'Encerrada':'Não encerrada'}</span><small>{c.pico} {c.soloTecnico?'REP':'OVR'} · {comCartas&&(c.soloTecnico?c.tecnico?.cartas?.length||0:c.cartas.length)+' cartas · '}{c.titulos} títulos</small></button>)}</aside>
 <section className="cx-hall-detalhe"><h2>{atleta.nome}</h2><p>{atleta.temporadas} temporadas · {atleta.totais.jogos} jogos{atleta.soloTecnico?'':' · '}{atleta.soloTecnico?'':atleta.posicao==='GOL'?atleta.totais.defesas+' defesas':atleta.totais.gols+' gols · '+atleta.totais.assist+' assistências'}</p>
 {atleta.tecnico&&<section className="cx-hall-clubes"><h3>Legado como treinador</h3><p>{atleta.tecnico.temporadas} temporadas · {atleta.tecnico.titulos} títulos · {atleta.tecnico.encerrada?'Encerrado':'Em andamento'}</p><div>{[...(atleta.tecnico.clubes||[]),...(atleta.tecnico.selecoes||[])].map(c=><span key={c}>{c}</span>)}</div><p>{comCartas&&(atleta.tecnico.cartas?.length||0)+' cartas técnicas · '}Pico de reputação {atleta.tecnico.picoReputacao??'—'}</p></section>}
 <div className="cx-hall-dossie" aria-label="Resumo da carreira">{resumoHall(atleta).map(m=><div key={m.nome}><strong>{m.valor.toLocaleString('pt-BR')}</strong><span>{m.nome}</span></div>)}</div>
 {!!atleta.clubes?.length&&<div className="cx-hall-clubes"><h3>Clubes da trajetória</h3><div>{atleta.clubes.map(c=><span key={c}>{c}</span>)}</div></div>}
 {comCartas&&<>{atleta.tecnico&&!atleta.soloTecnico&&<div className="cx-hall-profissao" role="group" aria-label="Profissão da coleção">{[['jogador','Jogador'],['treinador','Treinador']].map(([id,nome])=><button type="button" key={id} aria-pressed={profissao===id} onClick={()=>{setProfissao(id);setCategoria('todas');setClube('');setPagina(0);setSelecionada({carreira:atleta.id})}}>{nome}</button>)}</div>}
 {carta&&<div className="cx-hall-vitrine"><span className="cx-hall-kicker">CARTA EM DESTAQUE</span><CartaExpress carta={carta}/></div>}
 <div className="cx-hall-galeria-controles"><label>Tipo de carta<select value={categoria} onChange={e=>{setCategoria(e.target.value);setPagina(0)}}><option value="todas">Todas</option>{profissao==='jogador'&&<option value="niveis">Progressão de overall</option>}<option value="especiais">Edições especiais</option><option value={profissao==='treinador'?'tecnicoHall':'hall'}>Hall da Fama</option><option value="familia:conquista">Títulos</option><option value="familia:premiacao">Premiações</option><option value="familia:marco">Marcos de carreira</option></select></label><label>Clube<select value={clube} onChange={e=>{setClube(e.target.value);setPagina(0)}}><option value="">Todos os clubes</option>{[...new Set(cartasProfissao.map(c=>c.clube).filter(Boolean))].map(c=><option key={c} value={c}>{c}</option>)}</select></label><label>Ordenar cartas<select value={ordemCarta} onChange={e=>{setOrdemCarta(e.target.value);setPagina(0)}}><option value="recente">Mais recentes</option><option value="antiga">Mais antigas</option><option value="ovr">{profissao==='treinador'?'Maior reputação':'Maior overall'}</option></select></label><span aria-live="polite">{filtradas.length} cartas · Página {paginaAtual+1} de {paginas}</span></div>
 {!filtradas.length&&<p>Nenhuma carta nesta categoria.</p>}
 <div className="cx-hall-cartas">{visiveis.map(c=><button type="button" key={c.id} aria-pressed={carta?.id===c.id} onClick={()=>setSelecionada({carreira:atleta.id,carta:c.id})}><CartaExpress carta={c} mini/></button>)}</div>
 {paginas>1&&<nav className="cx-hall-paginacao" aria-label="Páginas de cartas"><button type="button" disabled={paginaAtual===0} onClick={()=>setPagina(paginaAtual-1)}>← Anterior</button><span>{paginaAtual+1} / {paginas}</span><button type="button" disabled={paginaAtual===paginas-1} onClick={()=>setPagina(paginaAtual+1)}>Próxima →</button></nav>}</>}
 </section></div>}
 <p className="cx-hall-local">Coleção armazenada neste navegador. Limpar os dados do site poderá apagar o acervo.</p>
 </main>;
}
