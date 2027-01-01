import React,{useState} from 'react';
import {NACIONALIDADES} from '../dados/data.js';
import {bandeiraDe} from '../comum/arte.js';
import PersonagemCinematico from '../comum/PersonagemCinematico.jsx';
import './NacionalidadeSignature.css';

const normalizar=texto=>texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
const paises=NACIONALIDADES;

export default function NacionalidadeSignature({nac,nome,numero,aparencia,onEscolher,onSortear}){
 const [busca,setBusca]=useState('');
 const selecionado=NACIONALIDADES.find(p=>p.id===nac);
 const termo=normalizar(busca);
 const filtrados=paises.filter(p=>normalizar(p.label).includes(termo)||normalizar(p.id).includes(termo));
 const bandeira=bandeiraDe(nac);
 return <>
   <div className="cc-visual cc-pais">
     <div className="cc-pais-moldura">{bandeira?<img key={nac} src={bandeira} className="cc-bandeira" alt={`Bandeira: ${selecionado?.label}`}/>:<span className="cc-pais-sem-bandeira">{nac}</span>}</div>
     <PersonagemCinematico pose="arquivo:mao-no-peito" aparencia={aparencia} className="cc-atleta"/>
     <div className="cc-pais-legenda" aria-live="polite" aria-atomic="true"><strong key={nac}>{selecionado?.label}</strong><span>{nome||'Seu atleta'} · {numero}</span></div>
   </div>
   <div className="cc-controles cc-pais-controles">
     <div className="cc-pais-lista-cab">
       <input type="search" aria-label="Buscar país" placeholder="Buscar país ou sigla" value={busca} onChange={e=>setBusca(e.target.value)} />
       <button type="button" className="cc-aleatorio" onClick={()=>{onSortear();setBusca('');}}>↻ Sortear país</button>
     </div>
     <div className="cc-pais-resultados" role="group" aria-label="Países disponíveis">
       {filtrados.map(p=><button type="button" key={p.id} aria-pressed={nac===p.id} onClick={()=>onEscolher(p.id)} className="cc-pais-opcao">
         {bandeiraDe(p.id)?<img loading="lazy" src={bandeiraDe(p.id)} alt=""/>:<span className="cc-pais-opcao-sem-bandeira">◆</span>}
         <span>{p.label}<small>{p.id}</small></span>
       </button>)}
       {!filtrados.length&&<p className="cc-pais-vazio" role="status">Nenhum país encontrado.</p>}
     </div>
     <div className="cc-pais-total" aria-live="polite">{filtrados.length} de {paises.length} países</div>
   </div>
 </>;
}
