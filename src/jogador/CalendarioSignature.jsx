import React from 'react';
import {Escudo} from '../treinador/uiTreinador.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {rotuloDia} from '../competicoes/calendarioCopas.js';

const SELECOES=['copaMundo','continentalSelecao'];
// Converte um item da agenda (liga, playoff ou copa) em mandante x visitante.
export function jogoDaAgenda(x,clube,forca){
 if(!x)return null;
 if(x.tipo==='copa'){
  const d=x.decisao,c=x.campanha;
  if(!d)return null;
  const eu={nome:c.usuario||clube,forca:d.forcaUsuario},rival={nome:d.adversario,forca:d.forcaAdv};
  return {tipo:SELECOES.includes(c.tipo)?'selecao':'clube',competicao:c.nome,emCasa:!!d.casa,rival,lados:d.casa?[eu,rival]:[rival,eu],nota:d.penaltis?'Decisão nos pênaltis':null};
 }
 if(x.tipo&&!['liga','playoff'].includes(x.tipo))return null;
 const a=typeof x.adversario==='string'?{nome:x.adversario,casa:x.casa,forca:x.forca}:x.adversario;
 if(!a?.nome||a.folga)return null;
 const eu={nome:clube,forca};
 return {tipo:'clube',emCasa:!!a.casa,rival:a,lados:a.casa?[eu,a]:[a,eu]};
}

export function DueloCalendario({jogo}){
 return <div className="cal-duelo">{jogo.lados.map((l,i)=><React.Fragment key={i}>
  {i===1&&<b aria-hidden="true">×</b>}
  <div><Escudo nome={l.nome} size={96}/><strong><LinkEntidade tipo={jogo.tipo} nome={l.nome}/></strong>
   <span>{i?'Visitante':'Mandante'}{Number.isFinite(l.forca)?` · Força ${Math.round(l.forca)}`:''}</span></div>
 </React.Fragment>)}{jogo.nota&&<p>{jogo.nota}</p>}</div>;
}

const dia=(data,ano)=>rotuloDia(data,ano).split(' ').slice(0,2).join(' ');
const NOMES={V:'Vitória',E:'Empate',D:'Derrota'};
/* Últimos resultados e próximas datas registradas; nada aqui é estimado. */
export function FaixaJogos({recentes,lista,clube,ano,foco,onFoco}){
 const passados=recentes.slice(0,3).reverse(),futuros=lista.slice(0,8-passados.length);
 if(passados.length+futuros.length<2)return null;
 return <ol className="cal-faixa" aria-label="Sequência de jogos">
  {passados.map((j,i)=>{const casa=j.casa===clube,rival=casa?j.fora:j.casa,r=j.resultado||'E';
   return <li key={`p${i}`} data-resultado={r}><div><time>{dia(j.data,j.ano)}</time><Escudo nome={rival} size={34}/><strong>{j.golsCasa} × {j.golsFora}</strong><small>{NOMES[r]}</small></div></li>;})}
  {futuros.map((x,i)=>{const jogo=jogoDaAgenda(x,clube),atual=i===0,ativo=atual?!foco:foco===x.chave;
   return <li key={x.chave}><button type="button" aria-pressed={ativo} onClick={()=>onFoco(atual?null:x.chave)} aria-label={`${rotuloDia(x.data,ano)}: ${jogo?`${jogo.rival.nome}, ${jogo.emCasa?'em casa':'fora'}`:'sem jogo'}`}>
    <time>{dia(x.data,ano)}</time>{jogo?<Escudo nome={jogo.rival.nome} size={34}/>:<i aria-hidden="true">–</i>}<strong>{jogo?jogo.rival.nome:x.tipo==='copa'?x.campanha.nome:'Folga'}</strong><small>{atual?'Próximo · ':''}{jogo?(jogo.emCasa?'Casa':'Fora'):'Sem jogo'}</small></button></li>;})}
 </ol>;
}
