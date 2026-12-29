import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import './CaixaEntradaSignature.css';

const oficiais=[['decisao','Ação necessária'],['resultado','Decisão registrada'],['contrato','Situação contratual'],['aposentadoria','Carreira'],['aviso','Aviso da carreira']];
function categoria(m){return oficiais.find(([id])=>id===m.id)?.[1]||'Empresário';}
function sigla(nome){return nome.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase();}
function Icone({tipo}){
 return <span className="cis-icone" aria-hidden="true">{tipo==='oficial'?'◆':tipo==='pendente'?'!':tipo==='mensagem'?'···':'✦'}</span>;
}
export function CaixaEntradaPainel({mensagens=[],totalMensagens=mensagens.length,conversas=[],ano,onDecisao,onFicha}){
 const [aba,A]=useState(()=>mensagens.some(m=>m.id==='decisao')||!conversas.length?'oficial':'mensagem');
 const [selecionada,S]=useState(null);
 const registros=aba==='oficial'?mensagens:conversas;
 const atual=registros.find(m=>m.id===selecionada)||registros[0];
 const pendente=mensagens.some(m=>m.id==='decisao');
 const escolherAba=a=>{A(a);S(null);};
 return <div className="cis-app">
  <div className="cis-tabs" role="group" aria-label="Tipos de comunicação">
   <button type="button" aria-pressed={aba==='mensagem'} onClick={()=>escolherAba('mensagem')}><Icone tipo="mensagem"/><span>Mensagens</span><b>{conversas.length}</b></button>
   <button type="button" aria-pressed={aba==='oficial'} onClick={()=>escolherAba('oficial')}><Icone tipo="oficial"/><span>Comunicados oficiais</span><b>{totalMensagens}</b>{pendente&&<i className="cis-alerta" aria-label="Decisão pendente"/>}</button>
  </div>
  <div className="cis-corpo" data-tipo={aba}>
   <div className="cis-lista" aria-label={aba==='oficial'?'Comunicados disponíveis':'Conversas disponíveis'}>
    <div className="cis-lista-cab"><span>{aba==='oficial'?'Correspondências':'Conversas'}</span><small>{ano!=null?ano:''}</small></div>
    {registros.length?registros.map(m=><button type="button" key={m.id} className="cis-item" aria-pressed={m.id===atual?.id} data-pendente={m.id==='decisao'} onClick={()=>S(m.id)}>
     {aba==='mensagem'?<span className="cis-avatar">{sigla(m.de)}</span>:<Icone tipo={m.id==='decisao'?'pendente':'oficial'}/>}
     <span className="cis-item-texto"><small>{aba==='oficial'?categoria(m):m.treinador?'Treinador':m.ano!=null?String(m.ano):'Conversa'}</small><strong>{aba==='oficial'?m.titulo:m.de}</strong><span>{aba==='oficial'?m.descricao:m.texto}</span></span><span className="cis-seta" aria-hidden="true">›</span>
    </button>):<div className="cis-sem-registros">Nenhum registro nesta aba.</div>}
    {aba==='oficial'&&totalMensagens>mensagens.length&&<small className="cis-limite">Exibindo {mensagens.length} de {totalMensagens} registros.</small>}
   </div>
   <div className="cis-leitura" aria-label="Leitura da correspondência">
    {!atual?<div className="cis-vazio"><Icone tipo={aba==='oficial'?'oficial':'mensagem'}/><h3>{aba==='oficial'?'Sem comunicados no momento':'Nenhuma mensagem por enquanto'}</h3><p>{aba==='oficial'?'Os registros da carreira aparecem aqui conforme os acontecimentos.':'As conversas recebidas durante sua trajetória aparecem aqui.'}</p></div>:aba==='oficial'?
     <article className="cis-documento">
      <div className="cis-doc-cab"><div className="cis-selo" aria-hidden="true">◆</div><span>A JOIA <small>Correspondência da carreira</small></span>{ano!=null&&<b>{ano}</b>}</div>
      <div className="cis-doc-body"><span className="cis-classificacao" data-pendente={atual.id==='decisao'}>{categoria(atual)}</span><h3>{atual.titulo}</h3>{atual.descricao&&<p>{atual.descricao}</p>}
       {atual.id==='decisao'&&onDecisao&&<button className="cis-cta" onClick={onDecisao}>Ir para decisão <span aria-hidden="true">→</span></button>}
       {atual.id==='contrato'&&onFicha&&<button className="cis-cta" onClick={onFicha}>Consultar ficha <span aria-hidden="true">→</span></button>}
      </div><div className="cis-doc-rodape"><span>◆</span> {atual.id==='decisao'?'Aguardando resposta na carreira':'Registro da carreira'}</div>
     </article>:
     <article className="cis-chat"><header><div className="cis-avatar">{sigla(atual.de)}</div><div><h3>{atual.de}</h3><small>{atual.treinador?'Treinador':atual.ficticio?'Personagem fictício':'Conversa da carreira'}</small></div></header><div className="cis-chat-body">{atual.ano!=null&&<span className="cis-chat-data">Temporada {atual.ano}</span>}<p>{atual.texto}</p></div></article>}
   </div>
  </div>
 </div>;
}
export default function CaixaEntradaSignature({onFechar,...props}){
 const ref=useRef(null);
 useEffect(()=>{const el=ref.current,anterior=document.activeElement;el.showModal();return()=>{el.close();anterior?.focus({preventScroll:true});};},[]);
 return createPortal(<dialog ref={ref} className="cis-dialog" aria-label="Caixa de entrada" onCancel={e=>{e.preventDefault();onFechar();}} onClick={e=>{if(e.target===e.currentTarget)onFechar();}}>
  <section className="cis-janela"><header className="cis-cab"><div><span>◆ &nbsp; A JOIA / MODO HISTÓRIA</span><h2>Caixa de entrada</h2></div><button type="button" onClick={onFechar} aria-label="Fechar caixa de entrada">×</button></header><CaixaEntradaPainel {...props}/></section>
 </dialog>,document.body);
}
