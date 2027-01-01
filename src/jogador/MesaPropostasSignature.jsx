import React,{useEffect,useRef,useState} from 'react';
import {clubeDe} from './rapido.js';
import {escudoDe} from '../comum/arte.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import mesa from '../../arte/criacao/mesa-propostas-signature.webp';
import envelope from '../../arte/criacao/envelope-propostas-signature.webp';
import './MesaPropostasSignature.css';

function estiloEnvelope(clube){
 const cor=clube.cor||'#1a3351',hex=/^#([0-9a-f]{6})$/i.exec(cor);
 const clara=hex&&[.2126,.7152,.0722].reduce((y,peso,i)=>y+peso*parseInt(hex[1].slice(i*2,i*2+2),16),0)>150;
 return {'--pc-clube':cor,'--pc-tinta':clara?'#142438':'#fff9e7','--pc-sombra-tinta':clara?'none':'0 1px 3px #000c','--pc-nome-max':`${Math.max(14,Math.min(26,520/clube.nome.length))}px`};
}
function Escudo({clube,className=''}) {
 const escudo=escudoDe(clube.nome);
 return escudo?<img className={className} src={escudo} alt=""/>:<span className={className} aria-hidden="true">{clube.nome.slice(0,2).toUpperCase()}</span>;
}
function DocumentoProposta({op,atleta,onFechar,onAssinar}){
 const dialog=useRef(null),voltar=useRef(null),clube=clubeDe(op.oferta.clube);
 useEffect(()=>{const el=dialog.current;if(!el)return;el.showModal();voltar.current?.focus({preventScroll:true});},[]);
 return <dialog ref={dialog} className="pc-envelope-dialog" aria-label={`Proposta do ${clube.nome}`} onCancel={e=>{e.preventDefault();onFechar();}} onClick={e=>{if(e.target===e.currentTarget)onFechar();}}>
  <article className="pc-envelope-documento" style={{'--pc-clube':clube.cor}}>
   <header className="pc-envelope-doc-topo"><Escudo clube={clube} className="pc-envelope-doc-escudo"/><div><small>Convite da categoria de base</small><h2><LinkEntidade tipo="clube" nome={clube.nome}/></h2></div><button type="button" className="pc-envelope-fechar" aria-label="Fechar proposta" onClick={onFechar}>×</button></header>
   <section className="pc-envelope-doc-corpo"><h3>Proposta de formação</h3><p>{atleta?.nome?atleta.nome+', você':'Você'} recebeu um convite para integrar a categoria de base do clube.</p>
    <dl className="pc-envelope-dados"><div><dt>Competição</dt><dd><LinkEntidade tipo="competicao" nome={op.oferta.ligaNome}/></dd></div><div><dt>Força do clube</dt><dd className="pc-forca"><strong>{Math.round(clube.forca)}</strong><span className="pc-forca-trilho" aria-hidden="true"><i style={{width:`${Math.min(100,Math.max(0,clube.forca))}%`}}/></span></dd></div></dl>
    <p>Analise todas as propostas antes de assinar seu primeiro contrato.</p>
   </section>
   <footer className="pc-envelope-doc-acoes"><button type="button" ref={voltar} className="pc-envelope-voltar" onClick={onFechar}>← Voltar à mesa</button><button type="button" className="pc-assinar" aria-label={`Assinar com o ${clube.nome}`} onClick={()=>onAssinar(op)}>Assinar contrato <span aria-hidden="true">→</span></button></footer>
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
  timer.current=setTimeout(()=>C(op.id),720);
 }
 function fechar(){
  const id=consulta;clearTimeout(timer.current);C(null);A(null);lock.current=false;
  requestAnimationFrame(()=>botoes.current.get(id)?.focus({preventScroll:true}));
 }
 return <div className="pc-envelope-interface" style={{'--pc-mesa':`url(${mesa})`,'--pc-env':`url(${envelope})`}}>
  <header className="pc-envelope-header"><span className="pc-kicker">A JOIA · PRIMEIRO CONTRATO</span><h1>Três portas abertas.</h1><p>Abra os envelopes, conheça as propostas e decida onde sua história começa.</p></header>
  <section className="pc-envelope-mesa" aria-label="Mesa de propostas">
   <div className="pc-envelope-grid">
    {propostas.map(op=>{const x=clubeDe(op.oferta.clube),transicao=abrindo===op.id;return <button key={op.id} type="button" ref={el=>{if(el)botoes.current.set(op.id,el);else botoes.current.delete(op.id);}} className={`pc-envelope ${transicao?'pc-envelope-abrindo':''}`} aria-label={`Abrir proposta do ${x.nome}`} data-clube={x.nome} disabled={abrindo!=null} onClick={()=>abrir(op)} style={estiloEnvelope(x)}>
     <span className="pc-envelope-papel">
      <span className="pc-envelope-superficie"/>
      <span className="pc-envelope-folha" aria-hidden="true"><Escudo clube={x}/><b>Proposta</b></span>
      <span className="pc-envelope-aba"><span className="pc-envelope-superficie"/></span>
      <span className="pc-envelope-impressao"><span className="pc-envelope-nome">{x.nome}</span><small>Convite de formação</small></span>
      <span className="pc-envelope-lacre"><Escudo clube={x}/></span>
     </span>
     <span className="pc-envelope-acao">Consultar proposta <span aria-hidden="true">→</span></span>
    </button>;})}
   </div>
   <p className="pc-envelope-nota">Consulte todas as propostas antes de decidir.</p>
  </section>
  {selecionada&&<DocumentoProposta key={selecionada.id} op={selecionada} atleta={jogador} onFechar={fechar} onAssinar={onAssinar}/>}
 </div>;
}
