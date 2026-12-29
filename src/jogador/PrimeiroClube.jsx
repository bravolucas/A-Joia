import React,{useEffect,useRef,useState} from 'react';
import {clubeDe} from './rapido.js';
import {escudoDe} from '../comum/arte.js';
import {CamisaPremium} from '../comum/VisualFutebol.jsx';
import cena from '../../arte/criacao/assinatura-signature.webp';
import MesaPropostasSignature from './MesaPropostasSignature.jsx';
import './PrimeiroClube.css';
import './AssinaturaSignature.css';
import LinkEntidade from '../historia/LinkEntidade.jsx';

export default function PrimeiroClube({evento,jogador,onEscolher}){
 const [escolha,S]=useState(null),lock=useRef(false),terminou=useRef(false),timer=useRef(null),ref=useRef(null),callback=useRef(onEscolher);callback.current=onEscolher;
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{if(escolha&&ref.current){if(ref.current.getBoundingClientRect().top<0)ref.current.scrollIntoView({block:'start',behavior:'instant'});ref.current.focus({preventScroll:true});}},[escolha]);
 function concluir(op){if(terminou.current)return;terminou.current=true;clearTimeout(timer.current);callback.current(op.id);}
 function escolher(op){if(lock.current)return;lock.current=true;S(op);const reduz=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!reduz)timer.current=setTimeout(()=>concluir(op),5600);}
 const clube=escolha?clubeDe(escolha.oferta.clube):null;
 const propostas=evento.opcoes.filter(op=>op.oferta);
 return <section className={`pc pc-signature ${escolha?'pc-assinando':''}`} aria-label="Seu primeiro clube" style={{'--pc-foto':`url(${cena})`,'--pc-cor':clube?.cor||'#245ac2'}}>
 {!escolha?<MesaPropostasSignature propostas={propostas} jogador={jogador} onAssinar={escolher}/>:<div className="pc-cinema pc-cinema-signature" tabIndex="-1" ref={ref} aria-label={`Assinando com o ${clube.nome}`}>
   <div className="pc-cinema-main">
    <div className="pc-cinema-foto" aria-hidden="true"/>
    <div className="pc-cinema-esquerda">
     <header className="pc-cinema-titulo"><span className="pc-kicker">A JOIA · PRIMEIRO CONTRATO</span><h2>O sonho ganhou<br/>um escudo.</h2></header>
     <article className="pc-documento" aria-label="Termo de ingresso">
      <div className="pc-doc-topo">{escudoDe(clube.nome)?<img src={escudoDe(clube.nome)} alt=""/>:<span className="pc-doc-monograma" aria-hidden="true">{clube.nome.slice(0,2).toUpperCase()}</span>}<div><small>Categoria de base</small><strong><LinkEntidade tipo="clube" nome={clube.nome}/></strong></div></div>
      <h3>Termo de ingresso</h3>
      <dl className="pc-doc-dados"><div className="pc-doc-atleta"><dt>Atleta</dt><dd className="pc-nome"><LinkEntidade tipo="jogador" id="voce" nome={jogador?.nome||'Nova promessa'}/></dd></div><div><dt>Competição</dt><dd><LinkEntidade tipo="competicao" nome={escolha.oferta.ligaNome}/></dd></div></dl>
      <div className="pc-firma"><span className="pc-assinatura-nome" aria-hidden="true">{jogador?.nome||'Nova promessa'}</span><span className="pc-firma-legenda">Assinatura do atleta</span></div>
      <div className="pc-doc-final"><span className="pc-carimbo" role="status">✓ Contrato assinado</span></div>
     </article>
    </div>
    <aside className="pc-cinema-clube" aria-label={`Bem-vindo ao ${clube.nome}`}>
     <div className="pc-camisa"><CamisaPremium nome={clube.nome} cor={clube.cor} numero={null}/></div>
     <div className="pc-cinema-clube-texto"><small>Bem-vindo ao clube</small><strong>{clube.nome}</strong></div>
    </aside>
   </div>
   <footer className="pc-cinema-rodape"><div className="pc-cinema-progresso" aria-hidden="true"><span/></div><button type="button" className="pc-pular" aria-label="Entrar no clube →" onClick={()=>concluir(escolha)}>Entrar no clube <span aria-hidden="true">→</span></button></footer>
 </div>}
 </section>;
}
