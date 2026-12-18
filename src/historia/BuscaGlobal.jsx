import React,{useMemo,useState} from 'react';
import {indexarEntidades,buscarNoIndice} from './buscaGlobal.js';
import {abrirEntidade} from './navegacaoEntidades.js';
import {CLUBES,NACIONALIDADES} from '../dados/data.js';
import {CLUBES_REGIONAIS_EXTRAS} from '../competicoes/estaduaisRapidos.js';
const RECENTES='ajoia_busca_recentes_v1';
const lerRecentes=()=>{try{const v=JSON.parse(sessionStorage.getItem(RECENTES)||'[]');return Array.isArray(v)?v.filter(x=>x&&typeof x.nome==='string').slice(0,5):[];}catch{return [];}};
// F10.3: abre a entidade no Arquivo Vivo pelo portal já existente; não troca a tela atual.
export default function BuscaGlobal({c}){
 const [termo,T]=useState(''),[recentes,R]=useState(lerRecentes);
 const indice=useMemo(()=>termo.trim().length<2?null:indexarEntidades(c,{clubes:[...CLUBES,...CLUBES_REGIONAIS_EXTRAS].map(x=>x.nome),selecoes:NACIONALIDADES.map(x=>x.label)}),[c?.mundo,c?.universo,c?.tecnico?.universo,termo.trim().length>=2]);
 const achados=useMemo(()=>indice?buscarNoIndice(indice,termo):[],[indice,termo]);
 const abrir=x=>{const nova=[x,...recentes.filter(r=>!(r.tipo===x.tipo&&r.id===x.id&&r.nome===x.nome))].slice(0,5);R(nova);try{sessionStorage.setItem(RECENTES,JSON.stringify(nova));}catch{}abrirEntidade(x);};
 const lista=termo.trim().length>=2?achados:recentes;
 return <section className="ctm-panel busca-global" aria-label="Busca global">
  <label>Buscar atleta, clube ou seleção<input type="search" value={termo} onChange={e=>T(e.target.value)} placeholder="Digite ao menos 2 letras"/></label>
  {termo.trim().length>=2&&!achados.length&&<p role="status">Nada encontrado.</p>}
  {lista.length>0&&<ul aria-label={termo.trim().length>=2?'Resultados da busca':'Abertos recentemente'} style={{listStyle:'none',padding:0,margin:'6px 0 0',display:'grid',gap:4}}>{lista.map(x=><li key={x.tipo+'|'+x.id+'|'+x.nome}><button type="button" className="ctm-text-button" style={{textAlign:'left',overflowWrap:'anywhere'}} onClick={()=>abrir(x)}><strong>{x.nome}</strong> <small>{x.detalhe}</small></button></li>)}</ul>}
 </section>;
}
