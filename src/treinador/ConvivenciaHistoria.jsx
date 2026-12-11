import React,{useMemo,useState} from 'react';
import {PAPEIS_CONVIVENCIA,painelConvivenciaHistoria,painelVestiarioHistoria,pautaConversasF6,OPCOES_CONVERSA_F6} from './convivenciaHistoria.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import './ScoutingHistoria.css';
import {JOGOS_PROMESSA_F6} from './promessaMinutosF6.js';
function PromessaMinutosF6({p}){
 if(p?.versao!==1)return null;
 const status=({'em-andamento':'Em acompanhamento',cumprida:'Cumprida',descumprida:'Não cumprida'})[p.status];
 return <div><b>Compromisso de minutos · {status}</b><small>{p.jogos}/{JOGOS_PROMESSA_F6} partidas elegíveis · meta {Math.round(p.meta*100)}%{p.possiveis>0?' · realizado '+Math.round(p.minutos/p.possiveis*100)+'%':''}</small><progress aria-label="Partidas elegíveis do compromisso" value={p.jogos} max={JOGOS_PROMESSA_F6}/></div>;
}
const influencia={capitao:'Capitão','vice-capitao':'Vice-capitão',referencia:'Referência experiente',nucleo:'Núcleo competitivo',jovem:'Jovem em formação',elenco:'Integrante do elenco'};
const rotulos={avaliando:'Em avaliação',satisfeito:'Satisfeito',atencao:'Atenção',insatisfeito:'Insatisfeito',pedido_transferencia:'Solicita saída'};
function Atleta({j,onAcao,clube,ano,podeLideranca}){
 const [papel,P]=useState('rotacao'),[ocupado,O]=useState(false),[erro,E]=useState('');
 const enviar=async(tipo)=>{if(ocupado)return;O(true);E('');try{const ok=await onAcao({tipo,papel,id:j.id,clube,ano});if(ok===false)E('Alteração não confirmada.');}catch(e){E(e.message);}finally{O(false);}};
 const a=j.acordo,v=j.avaliacao;
 return <article><div><strong><LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/></strong><small>{j.posicao||'—'}{j.vestiario?' · '+influencia[j.vestiario.influencia]:''}</small>{j.vestiario&&<small>Moral: {j.vestiario.moral.valor}/100{j.vestiario.moral.avaliado?'':' · referência coletiva'}</small>}{podeLideranca&&j.vestiario&&!j.vestiario.capitao&&<button type="button" disabled={ocupado} onClick={()=>enviar('capitao')}>Definir capitão</button>}{podeLideranca&&j.vestiario&&!j.vestiario.capitao&&!j.vestiario.viceCapitao&&<button type="button" disabled={ocupado} onClick={()=>enviar('vice-capitao')}>Definir vice-capitão</button>}</div>
 {a?<><div><b>{PAPEIS_CONVIVENCIA[a.papel]?.nome||'—'}</b><small>{rotulos[v.status]} · {v.jogos}/8 jogos elegíveis</small><small>{v.proporcao==null?'Sem minutos avaliáveis':Math.round(v.proporcao*100)+'% dos minutos · meta '+Math.round(PAPEIS_CONVIVENCIA[a.papel].minimo*100)+'%'}</small></div><div>{v.status==='insatisfeito'&&!a.conversa&&<button type="button" disabled={ocupado} onClick={()=>enviar('conversar')}>Conversar com atleta</button>}{a.conversa&&<small>Conversa registrada; depende de oportunidades reais.</small>}{v.status==='pedido_transferencia'&&<small>Pedido de saída sinalizado para o mercado da próxima janela; nenhuma venda automática.</small>}</div></>:<><label>Expectativa<select value={papel} onChange={e=>P(e.target.value)}>{Object.entries(PAPEIS_CONVIVENCIA).map(([k,v])=><option value={k} key={k}>{v.nome}</option>)}</select></label><button type="button" disabled={ocupado} onClick={()=>enviar('definir')}>Firmar compromisso</button></>}
 <PromessaMinutosF6 p={a?.promessaF6}/>{erro&&<small role="alert">{erro}</small>}</article>;
}
function ConversaF6({j,t,onAcao,pode}){
 const [resposta,R]=useState('ouvir');
 const opcoes=Object.entries(OPCOES_CONVERSA_F6).filter(([id,o])=>o.status.includes(j.status)&&(id!=='prometer-minutos'||!j.promessaF6));
 const atual=opcoes.some(([id])=>id===resposta)?resposta:opcoes[0]?.[0];
 return <article><strong><LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/></strong><p>{rotulos[j.status]} · {Math.round(j.proporcao*100)}% dos minutos / meta {Math.round(j.meta*100)}%</p>{j.conversaRegistrada?<small>Conversa registrada; aguarda evolução real.</small>:<><label>Resposta<select value={atual} disabled={!pode} onChange={e=>R(e.target.value)}>{opcoes.map(([id,o])=><option key={id} value={id}>{o.nome}</option>)}</select></label><button type="button" disabled={!pode||!atual} onClick={()=>onAcao({tipo:'conversa-f6',resposta:atual,id:j.id,clube:t.clube,ano:t.ano})}>Registrar conversa</button></>}</article>;
}
export default function ConvivenciaHistoria({c,elenco,onAcao}){
 const t=c.tecnico,[soAcordos,A]=useState(false),[busca,B]=useState('');
 const lista=useMemo(()=>painelConvivenciaHistoria(t,elenco),[t,elenco]);
 const vestiario=useMemo(()=>painelVestiarioHistoria(t,elenco),[t,elenco]);
 const pauta=useMemo(()=>pautaConversasF6(t,elenco),[t,elenco]);
 const porId=new Map((vestiario?.jogadores||[]).map(j=>[j.id,j]));
 const podeLideranca=['pretemporada','calendario'].includes(t.fase)&&!t.partidaManualHistoria&&!t.copasEmJogo?.pausa;
 if(!lista||!onAcao||!lista.length||t.gestao?.clube!==t.clube)return null;
 const filtrados=lista.filter(j=>(!soAcordos||j.acordo)&&String(j.nome||'').toLocaleLowerCase('pt-BR').includes(busca.toLocaleLowerCase('pt-BR')));
 return <section className="ctm-panel sch" aria-label="Expectativas do elenco"><div className="ctm-panel-heading"><div><span className="ctm-eyebrow">GESTÃO HUMANA · {t.ano}</span><h2>Vestiário, liderança e satisfação</h2><p>Defina a hierarquia individual nesta temporada. Titular: 70% dos minutos; rotação: 40%; reserva: 15%.</p></div></div>
 {vestiario&&<div className="ctm-metrics">{[['Capitão',vestiario.capitao?.nome||'Não definido'],['Vice-capitão',vestiario.viceCapitao?.nome||'Não definido'],['Coesão',vestiario.coesao==null?'Sem amostra':vestiario.coesao+'/100'],['Compromissos avaliados',vestiario.avaliados],['Insatisfeitos',vestiario.insatisfeitos]].map(([n,v])=><article key={n}><span>{n}</span><strong>{v}</strong></article>)}</div>}
 {pauta.length>0&&<section aria-label="Pauta de conversas" className="sch-negociacao"><h3>Pauta prioritária · {pauta.length}</h3><p>Minutos registrados e compromissos assumidos. Conversar não muda a avaliação automaticamente. O compromisso voluntário de minutos acompanha quatro partidas elegíveis futuras e não substitui a expectativa original.</p>{pauta.map(j=><ConversaF6 key={t.ano+'|'+j.id} j={j} t={t} onAcao={onAcao} pode={podeLideranca&&!t.resultadoLigaPendente}/>)}</section>}
 {vestiario&&<details><summary>Hierarquia de influência</summary><p>Estimativa por função, idade e participação em partidas registradas. Não representa amizades ou conflitos pessoais.</p><ul>{Object.entries(vestiario.grupos).map(([k,n])=><li key={k}>{influencia[k]}: {n}</li>)}</ul><small>{vestiario.partidasLideranca} partidas verificadas na amostra recente.</small></details>}
 <p className="ctm-note">A coesão estima o cumprimento dos compromissos (mínimo de três avaliados). Moral individual é relativa à coletiva; não modifica OVR. A capitania é uma responsabilidade do grupo, sem bônus automático de desempenho.</p>
 <p className="ctm-note">Compromissos não são alteráveis nesta edição. Avaliação após cinco partidas elegíveis e janela de oito, sem contar afastamentos documentados antes do jogo. Só partidas confirmadas do calendário com folha e minutos válidos. Conversas não apagam o desempenho; pedidos de saída não executam transferências.</p>
 <div className="sch-filtros"><label>Buscar atleta<input type="search" value={busca} onChange={e=>B(e.target.value)}/></label><label className="sch-check"><input type="checkbox" checked={soAcordos} onChange={e=>A(e.target.checked)}/>Só compromissos</label></div>
 <div className="sch-lista">{filtrados.map(j=><Atleta key={t.clube+'|'+t.ano+'|'+j.id} j={{...j,vestiario:porId.get(j.id)}} clube={t.clube} ano={t.ano} onAcao={onAcao} podeLideranca={podeLideranca}/>)}</div></section>;
}
