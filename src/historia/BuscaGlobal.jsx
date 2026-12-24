import React,{useMemo,useState} from 'react';
import {indexarEntidades,buscarNoIndice} from './buscaGlobal.js';
import {abrirEntidade} from './navegacaoEntidades.js';
import {CLUBES,NACIONALIDADES} from '../dados/data.js';
import {CLUBES_REGIONAIS_EXTRAS} from '../competicoes/estaduaisRapidos.js';
const RECENTES='ajoia_busca_recentes_v1';
const FAVORITOS='ajoia_busca_favoritos_v1',MAX_FAVORITOS=12;
const chaveItem=x=>x.tipo+'|'+x.id+'|'+x.nome;
// Preferência de interface por carreira (código), fora do save: não altera dados do jogo.
const lerFavoritos=codigo=>{try{const v=JSON.parse(localStorage.getItem(FAVORITOS)||'{}')?.[codigo||'_'];return Array.isArray(v)?v.filter(x=>x&&typeof x.nome==='string'&&typeof x.tipo==='string').slice(0,MAX_FAVORITOS):[];}catch{return [];}};
const gravarFavoritos=(codigo,lista)=>{try{const todos=JSON.parse(localStorage.getItem(FAVORITOS)||'{}')||{};todos[codigo||'_']=lista;localStorage.setItem(FAVORITOS,JSON.stringify(todos));}catch{}};
const lerRecentes=()=>{try{const v=JSON.parse(sessionStorage.getItem(RECENTES)||'[]');return Array.isArray(v)?v.filter(x=>x&&typeof x.nome==='string').slice(0,5):[];}catch{return [];}};
// F10.3: abre a entidade no Arquivo Vivo pelo portal já existente; não troca a tela atual.
export default function BuscaGlobal({c}){
 const codigo=c?.codigo;
 const [termo,T]=useState(''),[recentes,R]=useState(lerRecentes),[favoritos,F]=useState(()=>lerFavoritos(codigo));
 const fav=useMemo(()=>new Set(favoritos.map(chaveItem)),[favoritos]);
 const alternar=x=>{const k=chaveItem(x);const nova=fav.has(k)?favoritos.filter(f=>chaveItem(f)!==k):[{tipo:x.tipo,id:x.id,nome:x.nome,detalhe:x.detalhe},...favoritos].slice(0,MAX_FAVORITOS);F(nova);gravarFavoritos(codigo,nova);};
 const indice=useMemo(()=>termo.trim().length<2?null:indexarEntidades(c,{clubes:[...CLUBES,...CLUBES_REGIONAIS_EXTRAS].map(x=>x.nome),selecoes:NACIONALIDADES.map(x=>x.label)}),[c?.mundo,c?.universo,c?.tecnico?.universo,termo.trim().length>=2]);
 const achados=useMemo(()=>indice?buscarNoIndice(indice,termo):[],[indice,termo]);
 const abrir=x=>{const nova=[x,...recentes.filter(r=>!(r.tipo===x.tipo&&r.id===x.id&&r.nome===x.nome))].slice(0,5);R(nova);try{sessionStorage.setItem(RECENTES,JSON.stringify(nova));}catch{}abrirEntidade(x);};
 const lista=termo.trim().length>=2?achados:recentes;
 return <section className="ctm-panel busca-global" aria-label="Busca global">
  <label>Buscar atleta, clube ou seleção<input type="search" value={termo} onChange={e=>T(e.target.value)} placeholder="Digite ao menos 2 letras"/></label>
  {termo.trim().length>=2&&!achados.length&&<p role="status">Nada encontrado.</p>}
  {lista.length>0&&<Lista rotulo={termo.trim().length>=2?'Resultados da busca':'Abertos recentemente'} itens={lista} fav={fav} abrir={abrir} alternar={alternar}/>}
 {termo.trim().length<2&&favoritos.length>0&&<Lista rotulo="Favoritos" itens={favoritos} fav={fav} abrir={abrir} alternar={alternar}/>}
 </section>;
}

function Lista({rotulo,itens,fav,abrir,alternar}){
 return <ul aria-label={rotulo} style={{listStyle:'none',padding:0,margin:'6px 0 0',display:'grid',gap:4}}>{itens.map(x=>{const marcado=fav.has(chaveItem(x));return <li key={chaveItem(x)} style={{display:'flex',gap:6,alignItems:'flex-start'}}>
  <button type="button" className="ctm-text-button" aria-pressed={marcado} aria-label={(marcado?'Remover dos favoritos: ':'Favoritar: ')+x.nome} onClick={()=>alternar(x)} style={{flex:'none',minWidth:32}}>{marcado?'★':'☆'}</button>
  <button type="button" className="ctm-text-button" style={{textAlign:'left',overflowWrap:'anywhere',minWidth:0}} onClick={()=>abrir(x)}><strong>{x.nome}</strong> <small>{x.detalhe}</small></button>
 </li>;})}</ul>;
}
