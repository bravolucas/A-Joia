import {useState} from 'react';
import {relogioOfertasF8,proximoEventoJanelaF8,rotuloEventoJanelaF8} from './janelaOfertasF8.js';
import {ofertasPendentesTecnico} from './mercadoTecnico.js';

/** F8: dia da janela da pré-temporada e o botão de avançar até o próximo evento. */
export default function JanelaOfertasF8({c,onNegociar,ocupado=false}){
 const t=c?.tecnico,relogio=relogioOfertasF8(t);
 const [aviso,setAviso]=useState(null),[avancando,setAvancando]=useState(false);
 if(!relogio||!onNegociar)return null;
 const g=t.gestao,prox=proximoEventoJanelaF8(g),pendentes=ofertasPendentesTecnico(g).length;
 async function avancar(){
  setAvancando(true);
  try{const r=await onNegociar('janela-avancar',null);setAviso(r||null);}
  catch(e){setAviso({texto:e.message,erro:true});}
  finally{setAvancando(false);}
 }
 return <section className="ct-janela-f8" aria-label="Janela de transferências">
  <div><small>JANELA DE TRANSFERÊNCIAS</small><strong>Dia {relogio.dia} de {relogio.fim}</strong>
   <span>{pendentes?`${pendentes} proposta${pendentes>1?'s':''} aguardando resposta`:'Nenhuma proposta aguardando resposta'} · Próximo: {rotuloEventoJanelaF8(prox)}</span></div>
  <button type="button" className="ct-prep-optional" disabled={ocupado||avancando||!prox} onClick={avancar}>Avançar até o próximo evento</button>
  {aviso?.texto&&<p className={aviso.erro?'ct-warning':'ct-positive'} role="status">{aviso.texto}</p>}
  {pendentes>0&&<p className="ct-warning">Ao começar a temporada a janela fecha: propostas sem resposta serão perdidas.</p>}
 </section>;
}
