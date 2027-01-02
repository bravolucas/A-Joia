import React,{useMemo,useState} from 'react';
import {LIGAS} from '../dados/data.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {valorTransferencia,tipoTransferencia} from '../simulacao/historicoTransferencias.js';
import {filtrarCentral,ligaDoClube} from './centralTransferencias.js';
import {Escudo} from './uiTreinador.jsx';
import {Bandeira,FaixaClube,Lupa} from './uiMercado.jsx';
import './MercadoHistoria.css';
import './MercadoGestao.css';
const TIPOS=[['todos','Todos'],['transferencia','Compras'],['emprestimo','Empréstimos'],['livre','De graça'],['dispensa','Rescisões']];
const valor=x=>x.tipo==='transferencia'?valorTransferencia(x.valor,x.moeda):x.tipo==='livre'?'De graça':x.tipo==='dispensa'&&Number.isFinite(x.indenizacao)?valorTransferencia(x.indenizacao,x.moeda):tipoTransferencia(x.tipo);
const Clube=({nome})=><LinkEntidade tipo="clube" nome={nome||''}>{nome||'Sem clube'}</LinkEntidade>;

/** Sem janela de mercado (fim de temporada, sem clube ou seleção) sobra só o histórico. */
export const SoHistorico=({c})=><div className="rh"><HistoricoMercado c={c}/></div>;
/** Negócios do mundo: os maiores em destaque e a lista de quem foi para onde. */
export default function HistoricoMercado({c,onProcurar}){
 const t=c.tecnico,lista=useMemo(()=>c.mundo?.transferencias||[],[c.mundo]);
 const anos=useMemo(()=>[...new Set(lista.map(x=>x.ano??x.temporada))].filter(v=>v!==undefined).sort((a,b)=>b-a),[lista]);
 const ligas=useMemo(()=>[...new Set(lista.flatMap(x=>[ligaDoClube(x.de,t.ligasMundo),ligaDoClube(x.para,t.ligasMundo)]))].filter(l=>l&&LIGAS[l]).sort((a,b)=>LIGAS[a].nome.localeCompare(LIGAS[b].nome,'pt-BR')),[lista,t.ligasMundo]);
 const [temporada,T]=useState('todas'),[liga,L]=useState('todas'),[tipo,P]=useState('todos'),[busca,B]=useState(''),[meu,M]=useState(false),[limite,N]=useState(30),mudar=(f,v)=>{f(v);N(30);};
 const achados=useMemo(()=>filtrarCentral(lista,{temporada,liga,tipo,busca,clube:meu?t.clube:null,ligasMundo:t.ligasMundo}),[lista,temporada,liga,tipo,busca,meu,t.clube,t.ligasMundo]);
 const maiores=useMemo(()=>achados.filter(x=>x.valor>0&&x.tipo==='transferencia').sort((a,b)=>b.valor-a.valor).slice(0,3),[achados]),total=achados.reduce((n,x)=>n+(x.tipo==='transferencia'?x.valor||0:0),0);
 if(!lista.length)return <section className="mg-vazio" aria-label="Histórico de transferências"><svg viewBox="0 0 120 60" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 20h88M90 6l14 14-14 14M104 42H16M30 28L16 42l14 14"/></svg><h2>O mercado ainda não se mexeu</h2><p>Quando os clubes começarem a negociar, cada contratação do mundo aparece aqui, com os maiores negócios em destaque.</p>{onProcurar&&<button type="button" className="mk-principal" onClick={onProcurar}>Procurar reforços</button>}</section>;
 return <section className="mg-negocios" aria-label="Histórico de transferências">
  <div className="mk-barra"><div className="mk-segmentos" role="group" aria-label="Tipo de negócio">{TIPOS.filter(([v])=>v==='todos'||v===tipo||lista.some(x=>x.tipo===v)).map(([v,n])=><button type="button" key={v} aria-pressed={tipo===v} onClick={()=>mudar(P,v)}>{n}</button>)}</div><div className="mk-busca"><label><Lupa/><input type="search" aria-label="Jogador ou clube" placeholder="Jogador ou clube" value={busca} onChange={e=>mudar(B,e.target.value)}/></label></div></div>
  <header><div><h2 aria-live="polite">{achados.length.toLocaleString('pt-BR')} {achados.length===1?'negócio':'negócios'}</h2>{total>0&&<p>{valorTransferencia(total,'EUR')} em compras</p>}</div>{t.clube&&<button type="button" aria-pressed={meu} onClick={()=>mudar(M,!meu)}><Escudo nome={t.clube} size={24}/>Só o {t.clube}</button>}{anos.length>1&&<label>Ano<select value={temporada} onChange={e=>mudar(T,e.target.value)}><option value="todas">Todos</option>{anos.map(a=><option key={a} value={a}>{a}</option>)}</select></label>}<label>Liga<select value={liga} onChange={e=>mudar(L,e.target.value)}><option value="todas">Todas</option>{ligas.map(l=><option key={l} value={l}>{LIGAS[l].nome}</option>)}</select></label></header>
  {maiores.length>0&&<ol className="mg-maiores" aria-label="Maiores negócios">{maiores.map((x,i)=><li key={`${x.id}-${x.temporada}-${i}`}><FaixaClube clube={x.para}><div><p>{x.posicao} · {x.idade} anos</p><h3><LinkEntidade tipo="jogador" id={x.id} nome={x.nome}/></h3><strong>{valorTransferencia(x.valor,x.moeda)}</strong><p className="mg-rota"><span><Escudo nome={x.de||''} size={28}/><Clube nome={x.de}/></span><i aria-hidden="true">→</i><span><Escudo nome={x.para||''} size={28}/><Clube nome={x.para}/></span></p></div></FaixaClube></li>)}</ol>}
  {achados.length?<ul className="mg-lista">{achados.slice(0,limite).map((x,i)=><li key={`${x.id}-${x.temporada}-${x.tipo}-${i}`}><div><strong><LinkEntidade tipo="jogador" id={x.id} nome={x.nome}/></strong><small><Bandeira nac={x.nac}/><b>{x.posicao}</b> {x.idade} anos · OVR {x.ovr}</small></div>
    <p className="mg-rota"><span><Escudo nome={x.de||''} size={34}/><Clube nome={x.de}/></span><i aria-hidden="true">→</i><span><Escudo nome={x.para||''} size={34}/><Clube nome={x.para}/></span></p><div><strong>{valor(x)}</strong><small>{x.tipo==='dispensa'?'Rescisão · ':''}{x.ano??'—'}</small></div></li>)}</ul>:<p className="mk-vazio">Nenhum negócio com esses filtros.</p>}
  {achados.length>limite&&<button type="button" className="mg-todos" onClick={()=>N(n=>n+30)}>Mostrar mais negócios</button>}
 </section>;
}
