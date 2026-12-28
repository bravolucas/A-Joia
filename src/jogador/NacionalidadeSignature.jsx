import React,{useState} from 'react';
import {NACIONALIDADES} from '../dados/data.js';
import {bandeiraDe} from '../comum/arte.js';
import cena from '../../arte/criacao/nacionalidade-signature.webp';
import './NacionalidadeSignature.css';

const normalizar=texto=>texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
const paises=NACIONALIDADES;

export default function NacionalidadeSignature({nac,nome,onEscolher,onSortear}){
 const [busca,setBusca]=useState('');
 const selecionado=NACIONALIDADES.find(p=>p.id===nac);
 const termo=normalizar(busca);
 const filtrados=paises.filter(p=>normalizar(p.label).includes(termo)||normalizar(p.id).includes(termo));
 const bandeira=bandeiraDe(nac);
 return <>
   <div className="cc-visual cc-pais cc-pais-signature">
     <img className="cc-pais-cenario" src={cena} alt="" />
     <div className="cc-pais-apresentacao">
       <span className="cc-pais-atleta">{nome||'Seu atleta'}</span>
       <div className="cc-pais-moldura">
         {bandeira?<img key={nac} src={bandeira} className="cc-bandeira" alt={`Bandeira: ${selecionado?.label}`}/>:<span className="cc-pais-sem-bandeira">{nac}</span>}
       </div>
       <div className="cc-pais-legenda" aria-live="polite" aria-atomic="true">
         <span>NACIONALIDADE · {nac}</span>
         <strong>{selecionado?.label}</strong>
       </div>
     </div>
   </div>
   <div className="cc-controles cc-pais-controles">
     <label>Nacionalidade<select aria-label="Nacionalidade" value={nac} onChange={e=>{onEscolher(e.target.value);setBusca('');}}>{paises.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
     <div className="cc-pais-lista-cab">
       <label>Buscar país<input type="search" placeholder="Nome ou sigla" value={busca} onChange={e=>setBusca(e.target.value)} /></label>
       <button type="button" className="cc-aleatorio" onClick={()=>{onSortear();setBusca('');}}>↻ Sortear país</button>
     </div>
     <div className="cc-pais-resultados" role="group" aria-label="Países disponíveis">
       {filtrados.map(p=><button type="button" key={p.id} aria-pressed={nac===p.id} onClick={()=>onEscolher(p.id)} className="cc-pais-opcao">
         {bandeiraDe(p.id)?<img loading="lazy" src={bandeiraDe(p.id)} alt=""/>:<span className="cc-pais-opcao-sem-bandeira">◆</span>}
         <span>{p.label}<small>{p.id}</small></span>
         {nac===p.id&&<i aria-hidden="true"/>}
       </button>)}
       {!filtrados.length&&<p className="cc-pais-vazio" role="status">Nenhum país encontrado.</p>}
     </div>
     <div className="cc-pais-total" aria-live="polite">{filtrados.length} de {paises.length} países</div>
     <p>Uma bandeira para carregar. Uma seleção para sonhar.</p>
   </div>
 </>;
}
