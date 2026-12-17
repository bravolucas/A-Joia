import React,{useState} from 'react';
import {PREFIXO_ORDEM_PENALTIS_HISTORIA} from './penaltisHistoria.js';
import './PainelPenaltisHistoria.css';
export function PainelPenaltisHistoria({preparo,ocupado,onEscolher}){
 const [ordem,S]=useState(()=>preparo.ordemSugerida);
 const mover=(i,d)=>S(a=>{const b=[...a],j=i+d;if(j<0||j>=b.length)return a;[b[i],b[j]]=[b[j],b[i]];return b;});
 return <section className="hpp-painel" aria-label="Ordem dos cobradores">
 <header><small>DECISÃO DO TREINADOR</small><h3>Defina seus cobradores</h3><p>Somente atletas que terminaram em campo. Os cinco primeiros iniciam; os demais cobram nas alternadas, se necessário.</p></header>
 <ol>{ordem.map((id,i)=>{const p=preparo.disponiveis.find(j=>j.id===id);return <li key={id}><b>{i+1}º</b><div><strong>{p.nome}</strong><small>{p.vaga} · OVR {p.ovr}{p.condicao!==null?' · '+p.condicao+'%':''}</small></div><span title="Nota estimada para cobrança">{Math.round(p.nota)}</span><button type="button" aria-label={'Subir '+p.nome} disabled={ocupado||i===0} onClick={()=>mover(i,-1)}>↑</button><button type="button" aria-label={'Descer '+p.nome} disabled={ocupado||i===ordem.length-1} onClick={()=>mover(i,1)}>↓</button></li>})}</ol>
 {preparo.excluidos.length>0&&<p>Excluídos para igualar o número de atletas: {preparo.excluidos.map(j=>j.nome).join(', ')}.</p>}
 <p>Goleiro: {preparo.goleiro.nome}. A nota de cobrança é uma estimativa com os atributos disponíveis e a condição física.</p>
 <button type="button" disabled={ocupado} onClick={()=>S(preparo.ordemSugerida)}>Recomendar ordem</button>
 <button type="button" className="ct-primary" disabled={ocupado} onClick={()=>onEscolher(PREFIXO_ORDEM_PENALTIS_HISTORIA+JSON.stringify(ordem))}>Confirmar ordem e simular <span>→</span></button>
 </section>;
}
export function ResultadoPenaltisHistoria({serie:s}){
 const rotulo={gol:'Gol',defesa:'Defendido',fora:'Para fora'};
 return <section className="hpp-painel" aria-label="Resultado individual dos pênaltis"><header><small>PÊNALTIS</small><h3>{s.usuario} {s.placarUsuario} × {s.placarAdversario} {s.adversario}</h3><p>{s.vencedor} venceu a disputa.</p></header><ol>{s.batidas.map((b,i)=><li key={i}><b>{b.ordem}º</b><div><strong>{b.lado==='usuario'?b.cobrador:s.adversario}</strong><small>{b.lado==='usuario'?s.usuario:'Cobrador adversário não identificado'}</small></div><span data-resultado={b.resultado}>{rotulo[b.resultado]}</span></li>)}</ol></section>;
}
