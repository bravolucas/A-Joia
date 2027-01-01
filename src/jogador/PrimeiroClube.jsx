import React,{useEffect,useRef,useState} from 'react';
import {clubeDe} from './rapido.js';
import PersonagemCinematico from '../comum/PersonagemCinematico.jsx';
import coletiva from '../../arte/diamond/r07-apresentacao-contratacao-1280.webp';
import coletivaP from '../../arte/diamond/r07-apresentacao-contratacao-768.webp';
import MesaPropostasSignature,{Escudo} from './MesaPropostasSignature.jsx';
import './PrimeiroClube.css';
import LinkEntidade from '../historia/LinkEntidade.jsx';

export default function PrimeiroClube({evento,jogador,onEscolher}){
 const [escolha,S]=useState(null),lock=useRef(false),terminou=useRef(false),timer=useRef(null),ref=useRef(null),callback=useRef(onEscolher);callback.current=onEscolher;
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{if(escolha&&ref.current){if(ref.current.getBoundingClientRect().top<0)ref.current.scrollIntoView({block:'start',behavior:'instant'});ref.current.focus({preventScroll:true});}},[escolha]);
 function concluir(op){if(terminou.current)return;terminou.current=true;clearTimeout(timer.current);callback.current(op.id);}
 function escolher(op){if(lock.current)return;lock.current=true;S(op);const reduz=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!reduz)timer.current=setTimeout(()=>concluir(op),5600);}
 const clube=escolha?clubeDe(escolha.oferta.clube):null;
 const propostas=evento.opcoes.filter(op=>op.oferta);
 const nome=jogador?.nome||'Nova promessa';
 return <section className={`pc pc-signature ${escolha?'pc-assinando':''}`} aria-label="Seu primeiro clube" style={{'--pc-clube':clube?.cor||'#245ac2'}}>
 {!escolha?<MesaPropostasSignature propostas={propostas} jogador={jogador} onAssinar={escolher}/>:<div className="pc-cinema" tabIndex="-1" ref={ref} aria-label={`Assinando com o ${clube.nome}`}>
   <div className="pc-cinema-foto" aria-hidden="true"><img src={coletiva} srcSet={`${coletivaP} 768w, ${coletiva} 1280w`} sizes="100vw" alt=""/></div>
   <div className="pc-cinema-palco" aria-hidden="true"><Escudo clube={clube} className="pc-marca"/><PersonagemCinematico pose="apresentacao" clube={clube} aparencia={jogador?.aparencia} idade={jogador?.idade} className="pc-atleta"/></div>
   <div className="pc-cinema-info">
    <header className="pc-titulo"><h2>O sonho ganhou um escudo.</h2></header>
    <article className="pc-documento" aria-label="Termo de ingresso">
     <div className="pc-documento-clube"><Escudo clube={clube} className="pc-proposta-escudo"/><div><strong><LinkEntidade tipo="clube" nome={clube.nome}/></strong><small>Primeiro contrato · Categoria de base</small></div></div>
     <dl className="pc-dados"><div><dt>Atleta</dt><dd><LinkEntidade tipo="jogador" id="voce" nome={nome}/></dd></div><div><dt>Competição</dt><dd><LinkEntidade tipo="competicao" nome={escolha.oferta.ligaNome}/></dd></div></dl>
     <div className="pc-firma"><span className="pc-assinatura-nome" aria-hidden="true">{nome}</span><span className="pc-carimbo" role="status">✓ Contrato assinado</span></div>
    </article>
   </div>
   <footer className="pc-cinema-rodape"><div className="pc-cinema-progresso" aria-hidden="true"><span/></div><button type="button" className="pc-acao pc-pular" aria-label="Entrar no clube →" onClick={()=>concluir(escolha)}>Entrar no clube →</button></footer>
 </div>}
 </section>;
}
