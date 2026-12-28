import React,{useEffect,useRef,useState} from 'react';
import {clubeDe} from './rapido.js';
import {escudoDe} from '../comum/arte.js';
import {CamisaPremium} from '../comum/VisualFutebol.jsx';
import cena from '../../arte/criacao/primeiro-contrato.webp';
import MesaPropostasSignature from './MesaPropostasSignature.jsx';
import './PrimeiroClube.css';
import LinkEntidade from '../historia/LinkEntidade.jsx';

export default function PrimeiroClube({evento,jogador,onEscolher}){
 const [escolha,S]=useState(null),lock=useRef(false),terminou=useRef(false),timer=useRef(null),ref=useRef(null),callback=useRef(onEscolher);callback.current=onEscolher;
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{if(escolha&&ref.current){if(ref.current.getBoundingClientRect().top<0)ref.current.scrollIntoView({block:'start',behavior:'instant'});ref.current.focus({preventScroll:true});}},[escolha]);
 function concluir(op){if(terminou.current)return;terminou.current=true;clearTimeout(timer.current);callback.current(op.id);}
 function escolher(op){if(lock.current)return;lock.current=true;S(op);const reduz=window.matchMedia('(prefers-reduced-motion: reduce)').matches;timer.current=setTimeout(()=>concluir(op),reduz?700:4200);}
 const clube=escolha?clubeDe(escolha.oferta.clube):null;
 const propostas=evento.opcoes.filter(op=>op.oferta);
 return <section className={`pc pc-signature ${escolha?'pc-assinando':''}`} aria-label="Seu primeiro clube" style={{'--pc-foto':`url(${cena})`,'--pc-cor':clube?.cor||'#245ac2'}}>
 {!escolha?<MesaPropostasSignature propostas={propostas} jogador={jogador} onAssinar={escolher}/>:<div className="pc-cinema" tabIndex="-1" ref={ref} role="status" aria-label={`Assinando com o ${clube.nome}`}>
   <div className="pc-cinema-foto"/><div className="pc-cinema-titulo"><span className="pc-kicker">A JOIA · PRIMEIRO CONTRATO</span><h2>O sonho ganhou<br/>um escudo.</h2></div>
   <div className="pc-assinatura-palco"><div className="pc-documento"><div className="pc-doc-topo">{escudoDe(clube.nome)&&<img src={escudoDe(clube.nome)} alt=""/>}<div><small>Categoria de base</small><strong><LinkEntidade tipo="clube" nome={clube.nome}/></strong></div></div>
    <h3>Termo de ingresso</h3><p>Uma oportunidade. Uma camisa.<br/>Uma vida inteira para fazer história.</p><div className="pc-doc-atleta"><small>Atleta</small><strong className="pc-nome"><LinkEntidade tipo="jogador" id="voce" nome={jogador?.nome||'Nova promessa'}/></strong></div>
    <svg className="pc-assinatura" viewBox="0 0 300 64" aria-hidden="true"><path d="M12 48Q39 2 47 15T35 48Q22 57 43 33L59 12 49 50Q72 24 76 40T94 29Q101 22 96 45L119 28Q105 50 124 41L143 25 130 46Q152 24 157 39T177 27Q182 20 176 44L194 31Q211 12 201 41Q212 48 224 28L221 44Q243 27 248 39T274 29M39 57Q151 43 288 51"/></svg>
    <div className="pc-doc-final"><div className="pc-carimbo">Contrato assinado ✓</div><span>Escolha seu número no vestiário.</span></div>
   </div><div className="pc-camisa"><CamisaPremium nome={clube.nome} cor={clube.cor} numero={null} sobrenome={jogador?.nome?.split(' ').at(-1)?.toUpperCase()}/></div></div>
   <button className="pc-pular" aria-label="Entrar no clube →" onClick={()=>concluir(escolha)}>Entrar no clube <span aria-hidden="true">→</span></button>
 </div>}
 </section>;
}
