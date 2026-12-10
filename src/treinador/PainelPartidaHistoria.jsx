import React,{useState} from 'react';
import {painelSessaoPartidaHistoria} from './sessaoPartidaHistoria.js';
import {podeSubstituirHistoria} from '../simulacao/dinamicaPartidaHistoria.js';
import {perdaPosicionalHistoria} from './improvisacaoHistoria.js';
import './PainelPartidaHistoria.css';
export function PainelPartidaHistoria({manual,ocupado,onAcao}){
 const {sessao,chave}=manual,p=painelSessaoPartidaHistoria(sessao);
 const [sai,S]=useState(''),[entra,E]=useState('');
 const jogador=p.campo.find(j=>j.id===sai);
 const campo=p.campo.filter(j=>!sessao.estado.plano.some(t=>t.minuto>p.minuto&&t.sai.id===j.id));
 const reservas=p.banco.filter(j=>jogador&&podeSubstituirHistoria(sessao.estado.escalacao,j,jogador.vaga));
 const trocaValida=p.podeTrocar&&campo.some(j=>j.id===sai)&&reservas.some(j=>String(j.id)===entra);
 const agir=(modo,extras={})=>onAcao?.({modo,chave,minuto:p.minuto,...extras});
 const instrucao=sessao.estado.intervencoes.at(-1)?.estilo||'manter';
 return <section className="historia-partida-manual" aria-label="Comando da partida História">
  <header><small>COMANDO DO TREINADOR · {p.minuto}′ / {p.limite}′{p.limite===120?' · PRORROGAÇÃO':''}</small><div className="hpm-placar"><span>{sessao.estado.pro}</span><strong>{p.pro} : {p.contra}</strong><span>{sessao.estado.contra}</span></div><progress value={p.minuto} max={p.limite}/></header>
  <div className="hpm-tatica"><strong>Instrução para os próximos minutos</strong><div>{[['manter','Manter plano'],['atacar','Atacar'],['proteger','Proteger']].map(([id,nome])=><button type="button" aria-pressed={instrucao===id} disabled={ocupado} key={id} onClick={()=>agir('decidirManualHistoria',{decisao:{tipo:'tatica',estilo:id}})}>{nome}</button>)}</div></div>
  <div className="hpm-duas"><section><h4>Em campo</h4><ul>{p.campo.map(j=><li key={j.id}><span>{j.vaga} · {j.nome}</span><b>{j.condicaoAtual??'—'}{j.condicaoAtual!==null?'%':''}</b></li>)}</ul></section><section><h4>Banco e trocas</h4><p>{p.trocasRestantes} trocas · {p.janelasRestantes} janelas restantes</p>{sessao.estado.auxiliarTrocasHistoria&&<><p>Auxiliar: {sessao.estado.auxiliarTrocasHistoria.ativo?'substituições delegadas':'delegação suspensa'}</p><button type="button" disabled={ocupado||p.encerrada} onClick={()=>agir('decidirManualHistoria',{decisao:{tipo:'delegacao-trocas',ativo:!sessao.estado.auxiliarTrocasHistoria.ativo}})}>{sessao.estado.auxiliarTrocasHistoria.ativo?'Assumir substituições':'Reativar auxiliar'}</button></>}<label>Retirar<select value={sai} disabled={ocupado||!p.trocasRestantes} onChange={e=>{S(e.target.value);E('');}}><option value="">Selecione</option>{campo.map(j=><option key={j.id} value={j.id}>{j.vaga} · {j.nome}</option>)}</select></label><label>Colocar<select value={entra} disabled={ocupado||!sai} onChange={e=>E(e.target.value)}><option value="">Selecione</option>{reservas.map(j=><option key={j.id} value={j.id}>{j.posicao} · {j.nome}{jogador&&perdaPosicionalHistoria(j,jogador.vaga)>0?` · improviso −${Math.round(perdaPosicionalHistoria(j,jogador.vaga)*100)}%`:''}</option>)}</select></label><button type="button" disabled={ocupado||!trocaValida} onClick={()=>{agir('decidirManualHistoria',{decisao:{tipo:'troca',sai,entra}});S('');E('');}}>Confirmar substituição</button><small>A troca começa no próximo minuto. Intervalos não consomem janela.{sessao.estado.regraTrocasHistoria?.extraTrocas>0?' Esta fase admite troca adicional na prorrogação.':''}</small></section></div>
  <section className="hpm-eventos" aria-live="polite"><h4>Últimos acontecimentos</h4>{[...sessao.estado.disciplina,...(sessao.estado.emergencias||[]),...sessao.estado.substituicoes,...sessao.finalizacoes.filter(f=>f.desfecho==='gol').map(f=>({minuto:f.minuto,descricao:'Gol de '+sessao.estado[f.lado]}))].sort((a,b)=>b.minuto-a.minuto).slice(0,6).map((e,i)=><p key={i}>{e.minuto}′ · {e.descricao}</p>)}{!p.minuto&&<p>A partida ainda não começou.</p>}</section>
  <button type="button" className="ct-primary" disabled={ocupado} onClick={()=>agir('avancarManualHistoria')}>{p.minuto+15===p.limite?'Concluir período':'Simular até '+Math.min(p.limite,p.minuto+15)+'′'} <span>→</span></button><small>O resultado só entra na tabela após o fim de jogo. A partida parcial integra o save.</small>
 </section>;
}
