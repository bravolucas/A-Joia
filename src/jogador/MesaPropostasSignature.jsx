import React,{useEffect,useRef,useState} from 'react';
import {clubeDe} from './rapido.js';
import {escudoDe} from '../comum/arte.js';
import {CamisaPremium} from '../comum/VisualFutebol.jsx';
import PersonagemCinematico from '../comum/PersonagemCinematico.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';

export function Escudo({clube,className=''}) {
 const escudo=escudoDe(clube.nome);
 return escudo?<img className={className} src={escudo} alt=""/>:<span className={`${className} pc-monograma`} aria-hidden="true">{clube.nome.slice(0,2).toUpperCase()}</span>;
}
function Proposta({op,atleta,onFechar,onAssinar}){
 const dialog=useRef(null),voltar=useRef(null),clube=clubeDe(op.oferta.clube);
 useEffect(()=>{const el=dialog.current;if(!el)return;el.showModal();voltar.current?.focus({preventScroll:true});},[]);
 return <dialog ref={dialog} className="pc-proposta" style={{'--pc-clube':clube.cor}} aria-label={`Proposta do ${clube.nome}`} onCancel={e=>{e.preventDefault();onFechar();}} onClick={e=>{if(e.target===e.currentTarget)onFechar();}}>
  <article className="pc-proposta-corpo">
   <div className="pc-proposta-palco" aria-hidden="true"><Escudo clube={clube} className="pc-marca"/><PersonagemCinematico pose="determinacao" clube={clube} aparencia={atleta?.aparencia} idade={atleta?.idade} className="pc-atleta"/></div>
   <div className="pc-proposta-info">
    <header><Escudo clube={clube} className="pc-proposta-escudo"/><div><h2><LinkEntidade tipo="clube" nome={clube.nome}/></h2><p>Convite para a categoria de base</p></div><button type="button" className="pc-fechar" aria-label="Fechar proposta" onClick={onFechar}>×</button></header>
    <dl className="pc-dados">
     <div><dt>Competição</dt><dd><LinkEntidade tipo="competicao" nome={op.oferta.ligaNome}/></dd></div>
     {op.oferta.status&&<div><dt>Papel no elenco</dt><dd>{op.oferta.status}</dd></div>}
     <div className="pc-forca"><dt>Força do clube</dt><dd><strong>{Math.round(clube.forca)}</strong><span className="pc-forca-trilho" aria-hidden="true"><i style={{width:`${Math.min(100,Math.max(0,clube.forca))}%`}}/></span></dd></div>
    </dl>
    <footer><button type="button" ref={voltar} className="pc-voltar" onClick={onFechar}>← Ver as outras</button><button type="button" className="pc-acao" aria-label={`Assinar com o ${clube.nome}`} onClick={()=>onAssinar(op)}>Assinar contrato →</button></footer>
   </div>
  </article>
 </dialog>;
}
export default function MesaPropostasSignature({propostas,jogador,onAssinar}){
 const [abrindo,A]=useState(null),[consulta,C]=useState(null);
 const timer=useRef(null),lock=useRef(false),botoes=useRef(new Map());
 const selecionada=propostas.find(op=>op.id===consulta);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{
  if((abrindo!=null&&!propostas.some(op=>op.id===abrindo))||(consulta!=null&&!selecionada)){
   clearTimeout(timer.current);lock.current=false;A(null);C(null);
  }
 },[propostas,abrindo,consulta,selecionada]);
 function abrir(op){
  if(lock.current)return;lock.current=true;A(op.id);
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){C(op.id);return;}
  timer.current=setTimeout(()=>C(op.id),420);
 }
 function fechar(){
  const id=consulta;clearTimeout(timer.current);C(null);A(null);lock.current=false;
  requestAnimationFrame(()=>botoes.current.get(id)?.focus({preventScroll:true}));
 }
 return <div className="pc-mesa">
  <header className="pc-titulo"><h1>Três portas abertas.</h1><p>Conheça cada proposta e decida onde sua história começa.</p></header>
  <section className="pc-portas" aria-label="Propostas recebidas" data-abrindo={abrindo!=null||undefined}>
   {propostas.map((op,i)=>{const x=clubeDe(op.oferta.clube);return <button key={op.id} type="button" ref={el=>{if(el)botoes.current.set(op.id,el);else botoes.current.delete(op.id);}} className={`pc-porta ${abrindo===op.id?'pc-porta-abrindo':''}`} aria-label={`Abrir proposta do ${x.nome}`} data-clube={x.nome} disabled={abrindo!=null} onClick={()=>abrir(op)} style={{'--pc-clube':x.cor,'--ordem':i}}>
     <Escudo clube={x} className="pc-marca"/>
     <span className="pc-porta-camisa"><CamisaPremium nome={x.nome} cor={x.cor} numero={null}/></span>
     <span className="pc-porta-texto">
      <Escudo clube={x} className="pc-porta-escudo"/>
      <span className="pc-porta-nome">{x.nome}</span>
      <span className="pc-porta-liga">{op.oferta.ligaNome} · Força {Math.round(x.forca)}</span>
      <span className="pc-porta-acao">Ver proposta <span aria-hidden="true">→</span></span>
     </span>
    </button>;})}
  </section>
  {selecionada&&<Proposta key={selecionada.id} op={selecionada} atleta={jogador} onFechar={fechar} onAssinar={onAssinar}/>}
 </div>;
}
