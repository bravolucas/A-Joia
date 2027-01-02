import React,{useMemo,useState} from 'react';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {preverEscalacaoTecnico} from './previsaoEscalacaoTecnico.js';
import {FORMACOES_TECNICO} from './taticasTecnico.js';
import {formatarEuro} from '../simulacao/economia.js';
import CampoCamisas from './CampoCamisas.jsx';
import './ElencoSignature.css';

export const SECOES_ELENCO=[['escalacao','Escalação'],['jogadores','Jogadores'],['ficha','Ficha'],['vestiario','Vestiário']];
export function SecoesElenco({secao,onMudar}){
 return <nav aria-label="Seções do elenco">{SECOES_ELENCO.map(([id,nome])=><button type="button" key={id} aria-pressed={secao===id} onClick={()=>onMudar(id)}>{nome}</button>)}</nav>;
}

export const nomeCurto=nome=>{const p=String(nome||'').split(' ');return p.length>1&&nome.length>11?(p[0].length>3?p[0][0]+'. ':'')+p.at(-1):nome;};
const media=l=>{const n=l.filter(j=>j.id!==null).map(j=>j.ovrEfetivoHistoria??j.ovr);return n.length?Math.round(n.reduce((a,b)=>a+b,0)/n.length):null;};
const marca=j=>j.baseTemporariaHistoria?'Base · convocação temporária':j.improvisado?`Improvisado · OVR efetivo ${j.ovrEfetivoHistoria}`:j.secundaria?'Apto em outra posição':'';

export function EscalacaoElenco({c,elenco,onFicha,onFormacao,podeFormacao=false}){
 const t=c.tecnico,atual=FORMACOES_TECNICO.find(f=>f.id===t.formacao)||FORMACOES_TECNICO[1];
 const [formacao,F]=useState(atual.id),[escolhido,S]=useState(null),[erro,E]=useState('');
 const previsao=useMemo(()=>preverEscalacaoTecnico({...c,tecnico:{...t,formacao}},elenco),[c,t,elenco,formacao]);
 if(!previsao)return null;
 const {titulares,banco}=previsao,porId=new Map(elenco.map(p=>[String(p.mundoId??p.id),p]));
 const onze=[...titulares,...banco].find(j=>j.id!==null&&j.id===escolhido)||titulares.find(j=>j.id!==null);
 const ficha=onze&&porId.get(String(onze.id)),titular=titulares.includes(onze),opcao=FORMACOES_TECNICO.find(f=>f.id===formacao);
 const usar=()=>{E('');try{onFormacao(formacao);}catch(e){E(e.message);}};
 return <article className="ctm-panel ele-escalacao" aria-label="Escalação provável">
  <header><div><h2>Escalação provável · {previsao.formacao}</h2><p>{11-previsao.vagasAbertas}/11 titulares · OVR médio {media(titulares)??'—'}</p></div>
   <div className="ele-formacoes" role="group" aria-label="Formação">{FORMACOES_TECNICO.map(f=><button type="button" key={f.id} aria-pressed={formacao===f.id} onClick={()=>{F(f.id);E('');}}>{f.nome}</button>)}</div></header>
  <div className="ele-quadro">
   <CampoCamisas clube={t.clube} formacao={previsao.formacao} rotulo="Titulares" atual={onze?.id} onAtleta={S} onze={titulares.map(j=>j.id===null?null:{chave:j.id,nome:j.nome,nota:j.ovr,marca:marca(j)})}/>
   <div className="ele-lado">
    {onze&&<section className="ele-atleta" aria-label="Atleta selecionado" aria-live="polite"><div><b>{onze.ovr}</b><div><h3><LinkEntidade tipo="jogador" id={onze.id} nome={onze.nome}/></h3><p>{onze.posicao}{Number.isFinite(ficha?.idade)?` · ${ficha.idade} anos`:''} · {titular?`titular como ${onze.setor}`:'reserva'}</p></div></div>
     {marca(onze)&&<p className="ele-marca">{marca(onze)}</p>}
     {ficha&&<dl>{[['Contrato',Number.isFinite(ficha.contrato)?`${ficha.contrato} ${ficha.contrato===1?'ano':'anos'}`:'—'],['Salário/mês',Number.isFinite(ficha.salario)?formatarEuro(ficha.salario):'—'],['Valor',Number.isFinite(ficha.valor)?formatarEuro(ficha.valor):'—']].map(([n,v])=><div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>}
     {ficha&&!onze.baseTemporariaHistoria&&<button type="button" className="ele-botao" onClick={()=>onFicha(String(onze.id))}>Ver atributos e treino</button>}</section>}
    <section aria-label="Banco provável"><h3>Banco de reservas</h3>{banco.length?<ul className="ele-banco">{banco.map(j=><li key={j.id}><button type="button" aria-pressed={j===onze} onClick={()=>S(j.id)}><small>{j.posicao}</small><span>{j.nome}</span><b>{j.ovr}</b></button></li>)}</ul>:<p className="ctm-note">Sem reservas disponíveis neste momento.</p>}</section>
   </div>
  </div>
  {(previsao.indisponiveis>0||previsao.vagasAbertas>0)&&<p className="ctm-lineup-alert">{previsao.indisponiveis>0?`${previsao.indisponiveis} atleta(s) indisponível(is). `:''}{previsao.vagasAbertas>0?`${previsao.vagasAbertas} vaga(s) sem atleta apto.`:''}</p>}
  <footer><div><strong>{opcao.nome}{formacao===atual.id?' · formação em uso':' · só uma prévia'}</strong><p>{opcao.descricao} {podeFormacao?'O efeito na força do time vai de −3 a +3, conforme o elenco.':'A formação só muda na pré-temporada, antes do primeiro jogo.'}</p></div>
   {onFormacao&&<button type="button" className="ele-botao ele-principal" disabled={!podeFormacao||formacao===atual.id} onClick={usar}>{formacao===atual.id?'Em uso':`Usar ${formacao}`}</button>}</footer>
  {erro&&<p role="alert" className="ctm-lineup-alert">{erro}</p>}
  <p className="ele-rodape">A comissão monta o onze com os atletas disponíveis na melhor posição de cada um, e ele pode mudar ao longo da temporada.{titulares.some(marca)?' * fora da posição principal ou vindo da base.':''}</p>
 </article>;
}
