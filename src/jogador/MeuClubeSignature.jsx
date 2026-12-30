import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {ClubDot} from '../comum/components.jsx';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import {bloquearRolagem} from '../comum/bloqueioRolagem.js';
import BotaoHistoria from '../historia/HistoriaFutebol.jsx';
import {galeriaClube} from '../historia/historiaFutebol.js';
import {clubeDe,ligaDe,ovrDe,statusNoClube,posicaoDe,numeroDe} from './rapido.js';
import {dadosMeuClube} from './meuClubeSignature.js';
import './MeuClubeSignature.css';
import CampoAtlas from './CampoAtlas.jsx';
import {posicaoNova} from '../dados/data.js';

const fmt=v=>Number.isFinite(v)?v.toLocaleString('pt-BR'):'—';
function Placar({nome,valor}){return <div className="mcs-placar"><strong>{valor}</strong><span>{nome}</span></div>}
function Medidor({nome,valor}){return <div className="mcs-medidor"><span>{nome}</span><strong>{fmt(valor)}{Number.isFinite(valor)&&'/100'}</strong>{Number.isFinite(valor)&&<div><i style={{width:Math.max(0,Math.min(100,valor))+'%'}}/></div>}</div>}
export default function MeuClubeSignature({c,onFechar}){
 const ref=useRef(null),[aba,A]=useState('geral'),[filtro,F]=useState(''),[busca,B]=useState('');
 useEffect(()=>{const el=ref.current,anterior=document.activeElement,liberar=bloquearRolagem(document.body);el.showModal();return()=>{el.close();liberar();anterior?.focus({preventScroll:true});};},[]);
 const {nome,elenco,tecnico,temporadas,confianca,torcida}=dadosMeuClube(c),clube=nome?clubeDe(nome):null,ultima=temporadas[0];
 const [alvo,verAtleta]=useState(null);
 const mudarAba=(id,p=null)=>{
  verAtleta(p);
  A(id);
  ref.current.scrollTop=0;
  ref.current.querySelector('[data-aba="'+id+'"]')?.focus({preventScroll:true});
 };
 const grupo=[{id:'voce',nome:c.nome,posicao:c.posicao,idade:c.idade,ovr:ovrDe(c),voce:true},...elenco];
 const posicoes=[...new Set(grupo.map(p=>posicaoNova(p.posicao)).filter(Boolean))];
 const atletas=grupo.filter(p=>(!filtro||posicaoNova(p.posicao)===filtro)&&p.nome.toLocaleLowerCase('pt-BR').includes(busca.toLocaleLowerCase('pt-BR').trim()));
 const acervo=aba==='historia'&&nome?galeriaClube(c,nome):null;
 return createPortal(<dialog ref={ref} className="mcs-dialog" aria-label="Meu clube" onCancel={e=>{if(e.target===e.currentTarget){e.preventDefault();onFechar();}}} onClick={e=>{if(e.target===e.currentTarget)onFechar();}}>
  <div className="mcs-janela" data-area={aba}>
   <header className="mcs-cab"><span><i/> A JOIA <b>/</b> MODO HISTÓRIA</span><h2>Meu clube</h2><button type="button" onClick={onFechar} aria-label="Fechar meu clube">×</button></header>
   {clube?<><section className="mcs-hero" style={{'--mcs-clube':clube.cor||'#d3b67d'}}>
    <div className="mcs-identidade"><div className="mcs-escudo"><ClubDot key={nome} club={clube} size={96}/></div><div><span className="mcs-liga">{ligaDe(clube.liga).nome} <i/> {c.ano}</span><h3>{nome}</h3><span className="mcs-vinculo">{c.emprestimo?'Clube atual · Empréstimo':'Clube atual'}</span></div></div>
    <div className="mcs-forca"><span>FORÇA DO CLUBE</span><strong>{fmt(clube.forca)}</strong><small>Índice do jogo</small></div><small className="mcs-ilustracao">Imagem ilustrativa</small>
   </section>
   <nav className="mcs-nav" aria-label="Áreas de Meu clube">{[['geral','Visão geral'],['elenco','Elenco'],['campo','Tática'],['historia','História']].map(([id,label])=><button key={id} type="button" aria-pressed={aba===id} data-aba={id} onClick={()=>mudarAba(id)}><i/>{label}</button>)}</nav>
   <div className="mcs-corpo">
    {aba==='geral'&&<div className="mcs-grade">
     <section className="mcs-painel mcs-player"><header><h3>Seu lugar no clube</h3><span>{c.ano}</span></header><div className="mcs-atleta"><div className="mcs-numero">#{numeroDe(c)}</div><div><h4>{c.nome}</h4><span>{posicaoDe(c.posicao).label}</span></div><strong>{statusNoClube(c,nome).label}</strong></div><Medidor nome="Seu vínculo com a torcida" valor={torcida}/><Medidor nome="Confiança do treinador" valor={confianca}/></section>
     <section className="mcs-painel"><header><h3>Comando e elenco</h3></header><div className="mcs-comando"><div><span>Treinador</span><strong>{tecnico?.nome||'Sem registro'}</strong></div><div><span>Outros atletas registrados</span><strong>{elenco.length||'—'}</strong></div></div><button type="button" className="mcs-acao" onClick={()=>mudarAba('elenco')}>Consultar elenco <span>→</span></button></section>
     <section className="mcs-painel mcs-temporada"><header><h3>Última temporada no clube</h3><span>{ultima?.ano||''}</span></header>{ultima?<><p>{ultima.ligaNome||'Temporada registrada'} {Number.isFinite(ultima.posLiga)&&' · '+ultima.posLiga+'º lugar'}</p><div className="mcs-placares"><Placar nome="Seus jogos" valor={fmt(ultima.jogos)}/><Placar nome="Seus gols" valor={fmt(ultima.gols)}/><Placar nome="Suas assistências" valor={fmt(ultima.assist)}/></div></>:<p className="mcs-vazio">Ainda não há uma temporada concluída neste clube.</p>}</section>
     <section className="mcs-painel mcs-historia"><header><h3>Tradição do clube</h3></header><p>Conheça o acervo de conquistas e suas participações.</p><button className="mcs-acao" type="button" onClick={()=>mudarAba('historia')}>Ver história <span>→</span></button></section>
    </div>}
    {aba==='campo'&&<CampoAtlas atletas={grupo} inicial={alvo?.posicao||c.posicao} destaque={alvo?.id??'voce'}/>}
    {aba==='elenco'&&<section className="mcs-painel"><header><h3>Elenco registrado</h3><span>{elenco.length+1} atleta(s)</span></header><div className="mcs-filtros"><label>Buscar atleta <input value={busca} onChange={e=>B(e.target.value)} placeholder="Nome do jogador"/></label><label>Posição <select value={filtro} onChange={e=>F(e.target.value)}><option value="">Todas</option>{posicoes.map(p=><option key={p}>{p}</option>)}</select></label></div>{!elenco.length&&<p className="mcs-vazio">O save não possui outros atletas registrados neste clube.</p>}<p>Selecione um atleta para ver sua posição no campo.</p><div className="mcs-lista">{atletas.map(p=>{
     const pos=posicaoNova(p.posicao);
     const mapeada=pos&&posicaoDe(pos).id===pos;
     return <button type="button" key={p.id} className="mcs-linha" data-voce={!!p.voce} disabled={!mapeada}
      title={mapeada?'Ver posição no campo':undefined}
      onClick={()=>mudarAba('campo',p)}>
      <span className="atlas-mini" data-goleiro={pos==='GOL'}>{pos||'—'}</span>
      <span className="atlas-nome">{p.nome}{p.voce&&<small>VOCÊ</small>}
       <span>{Number.isFinite(p.idade)?p.idade+' anos':'Idade desconhecida'}</span>
      </span>
      <strong>{fmt(p.ovr??p.qualidade)}<span>OVR</span></strong>
     </button>;
    })}{!atletas.length&&<p className="mcs-vazio">Nenhum atleta encontrado.</p>}</div></section>}
    {aba==='historia'&&<section className="mcs-painel"><header><h3>Galeria de conquistas</h3><span>{acervo.total} títulos registrados</span></header>{acervo.tacas.some(t=>t.total>0)?<div className="mcs-tacas">{acervo.tacas.filter(t=>t.total>0).sort((a,b)=>b.total-a.total).map(t=><div key={t.nome}><TacaCompeticao tipo={t.tipo} nome={t.nome} size={52}/><strong>{t.total}</strong><span>{t.nome}</span></div>)}</div>:<p className="mcs-vazio">Nenhum título registrado no acervo.</p>}<BotaoHistoria c={c} nome={nome} className="mcs-acao">Abrir arquivo histórico →</BotaoHistoria></section>}
   </div></>:<p className="mcs-vazio">Você está sem clube no momento.</p>}
  </div>
 </dialog>,document.body);
}
