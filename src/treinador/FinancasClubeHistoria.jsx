import React from 'react';
import {resumoGestaoTecnico} from './mercadoTecnico.js';
import {dinheiro} from './uiMercado.jsx';

const ENTRADAS=[['Transmissão','receitaTV'],['Bilheteria','bilheteria'],['Patrocínios','patrocinio'],['Premiações','premiacoes'],['Vendas','vendas'],['Empréstimo de emergência','novoCredito']];
const SAIDAS=[['Salários e comissão','salarios'],['Operação','operacao'],['Compras','compras'],['Juros','juros'],['Pagamento da dívida','amortizacao'],['Academia','investimentoAcademiaIA'],['Comissão do próximo ano','comissaoIAProxima']];
const linhas=(b,lista)=>lista.map(([nome,k])=>[nome,b[k]]).filter(([,v])=>Number.isFinite(v)&&v>0).sort((x,y)=>y[1]-x[1]);
function Barras({titulo,itens,maior,tom}){const total=itens.reduce((s,[,v])=>s+v,0);return <section className="cl-painel" aria-label={titulo}><header><h3>{titulo}</h3><strong data-tom={tom}>{dinheiro(total)}</strong></header><ul className="cl-barras">{itens.map(([nome,v])=><li key={nome}><span>{nome}</span><b>{dinheiro(v)}</b><i data-tom={tom} style={{'--v':Math.max(1,v/maior*100)+'%'}}/></li>)}</ul></section>;}
/** Finanças na História: o dinheiro de hoje, a folha e o que entrou e saiu no último ano. */
export default function FinancasClubeHistoria({c}){
 const t=c.tecnico,f=c.mundo?.financasClubesV2?.[t.clube],g=t.gestao?.clube===t.clube?t.gestao:null,r=g?.elenco?resumoGestaoTecnico(g):null;
 const b=f?.historico?.at(-1),saldo=g?.saldo??c.mundo?.caixaClubes?.[t.clube]??f?.saldo,teto=r?.tetoSalarial??f?.tetoSalarial,folha=r?.folha??f?.folhaMensal,uso=Number.isFinite(folha)&&teto>0?folha/teto*100:null;
 const entradas=b?linhas(b,ENTRADAS):[],saidas=b?linhas(b,SAIDAS):[],maior=Math.max(1,...entradas.map(x=>x[1]),...saidas.map(x=>x[1])),anos=[...(f?.historico||[])].slice(-8),pico=Math.max(1,...anos.map(x=>Math.abs(x.resultado)||0));
 return <section className="cl-financas" aria-label="Finanças do clube">
  <div className="cl-cofre"><div><span>Em caixa</span><strong data-tom={saldo<0?'falta':undefined}>{dinheiro(saldo)}</strong></div>{Number.isFinite(f?.divida)&&<div><span>Dívida</span><strong data-tom={f.divida>0?'falta':undefined}>{f.divida>0?dinheiro(f.divida):'Nenhuma'}</strong></div>}{b&&<div><span>Resultado operacional de {b.ano}</span><strong data-tom={b.resultado<0?'falta':'bom'}>{dinheiro(b.resultado)}</strong></div>}
   {uso!==null&&<div className="cl-folha"><span>Salários por mês</span><strong>{dinheiro(folha)}<small>de {dinheiro(teto)}</small></strong><i data-tom={uso>100?'falta':undefined} style={{'--v':Math.min(100,uso)+'%'}}/><p>{uso>100?`Passou ${dinheiro(folha-teto)} do limite. Não dá para contratar.`:`Sobram ${dinheiro(teto-folha)} por mês para novos contratos.`}</p></div>}</div>
  {b?<div className="cl-duas"><Barras titulo={`O que entrou em ${b.ano}`} itens={entradas} maior={maior} tom="bom"/><Barras titulo={`O que saiu em ${b.ano}`} itens={saidas} maior={maior} tom="falta"/></div>:<div className="mk-vazio"><p>O primeiro balanço sai no fim da temporada, com tudo o que entrou e saiu.</p></div>}
  {anos.length>1&&<section className="cl-painel" aria-label="Resultado por ano"><h3>Resultado operacional por ano</h3><ol className="cl-anos">{anos.map(x=><li key={x.ano}><b>{dinheiro(x.resultado)}</b><i data-tom={x.resultado<0?'falta':'bom'} style={{'--v':Math.max(3,Math.abs(x.resultado)/pico*100)+'%'}}/><span>{x.ano}</span><small>Caixa {dinheiro(x.saldo)}</small></li>)}</ol></section>}
  <p className="mk-rodape">Valores simulados pelo jogo, sem relação com as contas reais do clube.</p></section>;
}
