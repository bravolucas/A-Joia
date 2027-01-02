import React,{useState} from 'react';
import {Escudo} from './uiTreinador.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';

/** Classificação da liga: os seis primeiros e o seu clube, ou a tabela inteira na História. */
export default function TabelaLiga({tabela,zonas,signature=false}){
 const [completa,setCompleta]=useState(false);
 return <><table className="cal-tabela"><thead><tr><th>#</th><th>Clube</th><th>J</th><th>SG</th><th>Pts</th></tr></thead><tbody>
   {tabela.filter((x,i)=>signature&&completa||i<6||x.meuClube).map(x=><tr key={x.nome} className={x.meuClube?'cal-eu':''} data-zona={zonas?.de(x.posicao)||undefined}><td>{x.posicao}</td><td><span className={signature?"sig-time":undefined}>{signature&&<Escudo nome={x.nome} size={23}/>}<LinkEntidade tipo="clube" nome={x.nome}/></span></td><td>{x.jogos}</td><td>{x.saldoGols??(x.golsPro??0)-(x.golsContra??0)}</td><td><b>{x.pontos}</b></td></tr>)}
  </tbody></table>
  {signature&&tabela.some((x,i)=>i>=6&&!x.meuClube)&&<button type="button" className="sig-expandir" aria-expanded={completa} onClick={()=>setCompleta(v=>!v)}>{completa?'Mostrar resumo':'Ver classificação completa'}</button>}</>;
}
