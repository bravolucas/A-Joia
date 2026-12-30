// Faixa da transferência: escudo antigo, valor e escudo novo. Some sozinha; clicar pula.
import React,{useEffect,useRef} from 'react';
import {Escudo,corDe,reduzido} from './PainelAnual.jsx';
import {euroMercado} from './economiaExpress.js';
import './Transferencia.css';
const TEXTO={compra:t=>['Transferência',euroMercado(t.valor)],livre:()=>['Fim de contrato','Livre'],emprestimo:()=>['Empréstimo','1 ano'],retorno:()=>['Fim do empréstimo','De volta']};
/** O que mostrar na troca de camisa; null quando o atleta fica onde está. */
export function dadosTransferencia(antes,depois){
 const nova=depois?.temporadas?.at(-1),origem=antes.clube;
 if(!nova||!origem||nova.clube===origem)return null;
 const dono=antes.emprestimo?.dono;
 if(nova.emprestimo)return {tipo:'emprestimo',de:dono||origem,para:nova.clube};
 if(nova.clube===dono)return {tipo:'retorno',de:origem,para:dono};
 const vendas=(depois.transferencias||[]).filter(t=>t.valor>0),ultima=depois.transferencias?.at(-1);
 if(!ultima?.valor)return {tipo:'livre',de:dono||origem,para:nova.clube};
 return {tipo:'compra',de:dono||origem,para:nova.clube,valor:ultima.valor,recorde:vendas.length>1&&vendas.slice(0,-1).every(t=>t.valor<ultima.valor)};
}
export default function Transferencia({dados,onFim}){
 const fim=useRef(onFim);fim.current=onFim;
 useEffect(()=>{const t=setTimeout(()=>fim.current(),reduzido()?1000:1300);return()=>clearTimeout(t);},[]);
 const [rotulo,valor]=TEXTO[dados.tipo](dados);
 const lado=nome=><span className="pa-transf-clube"><i><Escudo nome={nome} size={60}/></i><span>{nome}</span></span>;
 return <button type="button" className="pa-transf" style={{'--a':corDe(dados.de),'--b':corDe(dados.para)}} onClick={()=>fim.current()} aria-label={`${rotulo}: ${dados.de} para ${dados.para}, ${valor}. Continuar`}>
  <span className="pa-transf-banda">{lado(dados.de)}<span className="pa-transf-meio"><small>{rotulo}</small><b>{valor}</b><svg viewBox="0 0 120 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M0 6h116M110 1l6 5-6 5"/></svg>{dados.recorde&&<em>Recorde da sua carreira</em>}</span>{lado(dados.para)}</span></button>;
}
