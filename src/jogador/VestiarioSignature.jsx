import React,{useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {clubeDe,numeroDe,posicaoDe,peDe} from './rapido.js';
import {escudoDe} from '../comum/arte.js';
import {PadraoCamisa} from '../comum/VisualFutebol.jsx';
import {uniformeDe,tintaUniforme} from '../dados/uniformes.js';
import tecido from '../../arte/personagens/camisa-realista-base.webp';
import {bloquearRolagem} from '../comum/bloqueioRolagem.js';
import {PLANOS_ESPACO} from './projetosCarreira.js';
import foto from '../../arte/criacao/vestiario-signature.webp';
import './VestiarioSignature.css';

const OBJETOS=[
 {id:'camisa',nome:'Camisa',x:65,y:59},
 {id:'prancheta',nome:'Prancheta',x:37,y:67},
 {id:'chuteiras',nome:'Chuteiras',x:47,y:78},
 {id:'celular',nome:'Celular',x:56,y:83},
 {id:'bolsa',nome:'Bolsa',x:90,y:72},
];
function dadosObjeto(id,c,clube,numero,mudanca){
 const plano=PLANOS_ESPACO.find(p=>p.id===c.jornada?.espacoClubes?.[clube.nome]?.plano);
 const memoria=c.jornada?.primeiros?.contrato;
 switch(id){
  case 'camisa':return {titulo:'Sua camisa',linhas:[['Clube',clube.nome],['Número',String(numero)],['Atleta',c.nome]]};
  case 'prancheta':return {titulo:'Seu primeiro objetivo',texto:mudanca?.primeiroDia?.objetivo||'Conquistar seu espaço',linhas:plano?[['Plano escolhido',plano.nome]]:[]};
  case 'chuteiras':return {titulo:'Preparação para o campo',linhas:[['Posição',posicaoDe(c.posicao).label],['Pé dominante',peDe(c.pe).nome]]};
  case 'celular':return {titulo:'Contatos da carreira',linhas:c.jornada?.mentor?.nome?[['Orientador',c.jornada.mentor.nome]]:[],texto:'As mensagens da carreira aparecem conforme os acontecimentos.'};
  case 'bolsa':return {titulo:'Sua primeira memória',texto:memoria?.texto||'Seu primeiro contrato é o início desta trajetória.',linhas:memoria?[['Registro',memoria.titulo],['Temporada',String(memoria.ano)]]:[]};
  default:return null;
 }
}
// Reutiliza a fotografia e o uniforme do catálogo. A impressão recebe luz e relevo
// do mesmo tecido, sem alterar as camisas dos demais modos.
function CamisaNoArmario({clube,numero,sobrenome}){
 const id=useId().replace(/:/g,''),u=uniformeDe(clube.nome,clube.cor),tinta=tintaUniforme(u);
 return <svg viewBox="0 0 180 190" className="vf-camisa" aria-hidden="true" data-uniforme={u.padrao} data-cor-camisa={u.base}>
  <defs>
   <mask id={`vs-tecido-${id}`} style={{maskType:'alpha'}}><image href={tecido} width="180" height="190" preserveAspectRatio="none"/></mask>
   <filter id={`vs-tinta-${id}`} x="0" y="0" width="180" height="190" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feImage href={tecido} width="180" height="190" preserveAspectRatio="none" result="tecido"/>
    <feColorMatrix in="tecido" type="matrix" values=".28 .52 .20 0 0 .28 .52 .20 0 0 .28 .52 .20 0 0 0 0 0 1 0" result="luz"/>
    <feGaussianBlur in="luz" stdDeviation=".8" result="relevo"/>
    <feDisplacementMap in="SourceGraphic" in2="relevo" scale="2" xChannelSelector="R" yChannelSelector="G" result="forma"/>
    <feComponentTransfer in="luz" result="sombra"><feFuncR type="linear" slope="1.12" intercept=".02"/><feFuncG type="linear" slope="1.12" intercept=".02"/><feFuncB type="linear" slope="1.12" intercept=".02"/></feComponentTransfer>
    <feComposite in="sombra" in2="forma" operator="in" result="sombraDaTinta"/>
    <feBlend in="forma" in2="sombraDaTinta" mode="multiply"/>
   </filter>
  </defs>
  <image href={tecido} width="180" height="190" preserveAspectRatio="none"/>
  <g mask={`url(#vs-tecido-${id})`} style={{mixBlendMode:'multiply'}}><rect width="180" height="190" fill={u.base}/><PadraoCamisa u={u}/></g>
  <g filter={`url(#vs-tinta-${id})`} fill={tinta} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight="600">
   <text x="90" y="55" fontSize="13" letterSpacing=".4" {...(sobrenome.length>9?{textLength:93,lengthAdjust:'spacingAndGlyphs'}:{})}>{sobrenome}</text>
   <text x="90" y="137" fontSize="65" stroke={tinta==='#19232b'?'#ffffff66':'#14223266'} strokeWidth=".45" paintOrder="stroke">{numero}</text>
  </g>
 </svg>;
}
export default function VestiarioSignature({c,mudanca,onFim}){
 const dialog=useRef(null),titulo=useRef(null),fim=useRef(onFim),concluido=useRef(false),[ativo,setAtivo]=useState(null);
 fim.current=onFim;
 const clube=clubeDe(mudanca.para||c.clubeNome),numero=numeroDe(c),sobrenome=String(c.nome||'Atleta').trim().split(/\s+/).at(-1).toUpperCase();
 const info=dadosObjeto(ativo,c,clube,numero,mudanca);
 function sair(){if(concluido.current)return;concluido.current=true;fim.current();}
 useEffect(()=>{const el=dialog.current,anterior=document.activeElement,liberar=bloquearRolagem(document.body);el.showModal();titulo.current?.focus({preventScroll:true});return()=>{if(el.open)el.close();liberar();anterior?.focus({preventScroll:true});};},[]);
 function selecionar(id){setAtivo(v=>v===id?null:id);}
 return createPortal(<dialog ref={dialog} className="vs-dialog" aria-label="Primeiro dia no clube" onCancel={e=>{e.preventDefault();if(ativo)setAtivo(null);else sair();}}>
  <section className="vs-shell" style={{'--vs-clube':clube.cor||'#1c4166'}}>
   <header className="vs-topo"><span className="vs-kicker">A JOIA · PRIMEIRO DIA</span><button type="button" onClick={sair} className="vs-pular">Pular apresentação <span aria-hidden="true">→</span></button></header>
   <div className="vs-corpo">
    <div className="vs-palco">
     <div className="vs-cena">
      <img className="vs-foto" src={foto} alt="" />
      <div className="vs-sombra" aria-hidden="true"/>
      <div className="vs-placa" aria-hidden="true">{sobrenome}<b>{numero}</b></div>
      <div className="vs-camisa" role="img" aria-label={`Camisa ${numero} de ${c.nome} no ${clube.nome}`}><CamisaNoArmario clube={clube} numero={numero} sobrenome={sobrenome}/></div>
      {OBJETOS.map(obj=><button key={obj.id} type="button" className={`vs-alvo vs-alvo-${obj.id}`} style={{'--vs-x':obj.x+'%','--vs-y':obj.y+'%'}} aria-label={`Examinar ${obj.nome.toLowerCase()}`} aria-pressed={ativo===obj.id} onClick={()=>selecionar(obj.id)}><span className="vs-mira" aria-hidden="true"><i/></span><span className="vs-alvo-nome">{obj.nome}</span></button>)}
     </div>
     <div className="vs-editorial"><h1 ref={titulo} tabIndex={-1}>Seu espaço.<br/>Seu começo.</h1><div className="vs-identidade">{escudoDe(clube.nome)&&<img src={escudoDe(clube.nome)} alt=""/>}<div><small>Bem-vindo ao clube</small><strong>{clube.nome}</strong></div></div>
     <div className="vs-identidade-atleta"><span className="vs-numero">{numero}</span><div><strong>{c.nome}</strong><small>{posicaoDe(c.posicao).label} · {c.idade} anos</small></div></div>
     <p>Explore seu armário antes de entrar na temporada.</p></div>
    </div>
    <nav className="vs-objetos" aria-label="Objetos do vestiário">{OBJETOS.map(obj=><button type="button" key={obj.id} aria-pressed={ativo===obj.id} onClick={()=>selecionar(obj.id)}>{obj.nome}</button>)}</nav>
    <div className="vs-consulta" aria-live="polite">{info?<><div><h2>{info.titulo}</h2>{info.texto&&<p>{info.texto}</p>}</div>{info.linhas.length>0&&<dl>{info.linhas.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}<button className="vs-fechar-info" type="button" onClick={()=>setAtivo(null)} aria-label="Fechar detalhes">×</button></>:<p>Selecione um objeto para consultar seus detalhes.</p>}</div>
   </div>
   <footer className="vs-rodape"><span>Primeiro contrato · {c.ano}</span><button className="vs-avancar" type="button" onClick={sair}>Entrar na temporada <span aria-hidden="true">→</span></button></footer>
  </section>
 </dialog>,document.body);
}
