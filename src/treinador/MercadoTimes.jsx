import React,{useEffect,useRef,useState} from 'react';
import {Escudo} from './uiTreinador.jsx';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {elencoDoTimeMercado,SETORES_MERCADO} from './mercadoPesquisa.js';
import {Bandeira,FaixaClube,dinheiro,faixaOvr,noCelular} from './uiMercado.jsx';

function ElencoDoTime({time,aberta,onFechar,onAtleta}){
 const [setor,S]=useState(''),ref=useRef(null),lista=elencoDoTimeMercado(time,setor);
 useEffect(()=>{if(aberta&&noCelular())ref.current?.focus({preventScroll:true});},[time.nome,aberta]);
 return <aside className="mk-lado mk-time" role="region" aria-label={`Elenco do ${time.nome}`} data-aberta={aberta||undefined} tabIndex={-1} ref={ref} onKeyDown={e=>{if(e.key==='Escape')onFechar();}}>
  <FaixaClube clube={time.nome}><Escudo nome={time.nome} size={80}/><div><h3><LinkEntidade tipo="clube" nome={time.nome}/></h3><p>{time.atletas.length} jogadores · {dinheiro(time.valor)}</p></div><button type="button" className="mk-fechar mk-so-celular" aria-label="Fechar elenco" onClick={onFechar}>×</button></FaixaClube>
  <div className="mk-setores" role="group" aria-label="Setor">{SETORES_MERCADO.map(([id,nome])=><button type="button" key={nome} aria-pressed={setor===id} onClick={()=>S(id)}>{nome}</button>)}</div>
  <ul className="mk-elenco">{lista.map(j=><li key={j.id}><button type="button" data-atleta={j.id} aria-label={`Analisar ${j.nome}, ${j.posicao}, ${j.idade??'—'} anos, ${dinheiro(j.valor)}, OVR ${j.relatorio?j.relatorio.faixa.join(' a '):'não avaliado'}`} onClick={()=>onAtleta(j.id)}><i>{j.posicao}</i><Bandeira nac={j.nac}/><strong>{j.nome}<small>{j.idade??'—'}</small></strong><span>{dinheiro(j.valor)}</span><b data-vazio={!j.relatorio||undefined}>{faixaOvr(j)}</b></button></li>)}</ul>
  <p className="mk-rodape mk-legenda">O número é o OVR estimado pelo relatório; “?” ainda não foi visto pelos seus olheiros.</p>
 </aside>;
}
/** Explorar times: escolhe a liga, depois o escudo, e o elenco abre ao lado. */
export default function MercadoTimes({ligas,liga,clube,aberta,onLiga,onClube,onFechar,onAtleta,ficha}){
 const atual=ligas.find(l=>l.id===liga)||ligas[0],lista=useRef(null);
 useEffect(()=>{const b=lista.current?.querySelector('[aria-pressed=true]');if(b)b.parentElement.scrollTo({left:b.offsetLeft-16,top:Math.max(0,b.offsetTop-120)});},[atual?.id]);
 if(!atual)return <p className="mk-vazio">Os times aparecem aqui quando o cadastro mundial da temporada estiver pronto.</p>;
 const time=atual.clubes.find(x=>x.nome===clube)||atual.clubes[0];
 return <div className="mk-times">
  <div className="mk-ligas" role="group" aria-label="Ligas" ref={lista}>{ligas.map(l=><button type="button" key={l.id} aria-pressed={l.id===atual.id} onClick={()=>onLiga(l.id)}><Bandeira nac={l.bandeira}/><span>{l.nome}</span><small>{l.clubes.length}</small></button>)}</div>
  <div className="mk-grade" role="group" aria-label={`Times · ${atual.nome}`}>{atual.clubes.map(x=><button type="button" key={x.nome} aria-pressed={x.nome===time.nome} onClick={()=>onClube(x.nome)}><Escudo nome={x.nome} size={60}/><span>{x.nome}</span></button>)}</div>
  {ficha||<ElencoDoTime key={time.nome} time={time} aberta={aberta} onFechar={onFechar} onAtleta={onAtleta}/>}
 </div>;
}
