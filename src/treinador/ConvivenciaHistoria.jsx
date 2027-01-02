import React,{useMemo,useState} from 'react';
import {PAPEIS_CONVIVENCIA,promessaRenovacaoAcordoF6,promessaPosicaoAcordoF6,promessasAnterioresF6,painelConvivenciaHistoria,painelVestiarioHistoria,pautaConversasF6,OPCOES_CONVERSA_F6} from './convivenciaHistoria.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import './ScoutingHistoria.css';
import {JOGOS_PROMESSA_F6} from './promessaMinutosF6.js';
import {ORDEM_PAPEIS_F6} from './promessaStatusF6.js';
import {opcoesAprendizadoPosicionalF5} from '../simulacao/aprendizadoPosicionalF5.js';
import {JOGOS_META_F6,TIPOS_META_F6,tiposMetaF6} from './metaDesempenhoF6.js';
const STATUS_META_F6={'em-andamento':'Em acompanhamento',cumprida:'Cumprida',descumprida:'Não cumprida'};
function MetaF6({m}){
 if(m?.versao!==1||!TIPOS_META_F6[m.tipo])return null;
 return <div><b>Meta combinada · {TIPOS_META_F6[m.tipo].nome} · {STATUS_META_F6[m.status]}</b><small>{m.realizado}/{m.alvo} · {m.jogos}/{JOGOS_META_F6} partidas em campo</small><progress aria-label="Partidas da meta combinada" value={m.jogos} max={JOGOS_META_F6}/></div>;
}
function NovaMetaF6({j,clube,ano,onAcao,pode}){
 const tipos=tiposMetaF6(j.posicao),[tipo,T]=useState(tipos[0]),[alvo,A]=useState(TIPOS_META_F6[tipos[0]]?.metas[0]),[erro,E]=useState('');
 if(!tipos.length)return null;
 const def=TIPOS_META_F6[tipo];
 return <details><summary>Combinar meta de desempenho</summary><p>{def.descricao}. Medida pelas súmulas; não garante titularidade nem muda a moral.</p>
  <label>Meta<select value={tipo} disabled={!pode} onChange={e=>{T(e.target.value);A(TIPOS_META_F6[e.target.value].metas[0]);}}>{tipos.map(k=><option key={k} value={k}>{TIPOS_META_F6[k].nome}</option>)}</select></label>
  <label>Alvo<select value={alvo} disabled={!pode} onChange={e=>A(Number(e.target.value))}>{def.metas.map(n=><option key={n} value={n}>{n}</option>)}</select></label>
  <button type="button" disabled={!pode} onClick={async()=>{E('');try{const ok=await onAcao({tipo:'meta-f6',meta:tipo,alvo,id:j.id,clube,ano});if(ok===false)E('Meta não confirmada.');}catch(e){E(e.message);}}}>Combinar meta</button>{erro&&<small role="alert">{erro}</small>}</details>;
}
function PromessaMinutosF6({p}){
 if(p?.versao!==1)return null;
 const status=({'em-andamento':'Em acompanhamento',cumprida:'Cumprida',descumprida:'Não cumprida'})[p.status];
 return <div><b>Compromisso de minutos · {status}</b><small>{p.jogos}/{JOGOS_PROMESSA_F6} partidas elegíveis · meta {Math.round(p.meta*100)}%{p.possiveis>0?' · realizado '+Math.round(p.minutos/p.possiveis*100)+'%':''}</small><progress aria-label="Partidas elegíveis do compromisso" value={p.jogos} max={JOGOS_PROMESSA_F6}/></div>;
}
const STATUS_RENOVACAO_F6={'em-andamento':'Aguardando renovação até o fim da temporada',cumprida:'Cumprida',descumprida:'Não cumprida',encerrada:'Encerrada com a saída do atleta'};
function PromessaRenovacaoF6({r}){
 if(!r)return null;
 return <div><b>Promessa de renovação · {STATUS_RENOVACAO_F6[r.status]}</b>{r.impacto?<small>Moral {r.impacto>0?'+':''}{r.impacto}</small>:null}</div>;
}
const STATUS_PAPEL_F6={pendente:'Aguardando a definição do papel nesta temporada',cumprida:'Cumprida',descumprida:'Não cumprida',encerrada:'Encerrada com a saída do atleta'};
function PromessaStatusF6({feita,anterior}){
 return <>{feita?.versao===1&&<div><b>Status prometido para {feita.anoOrigem+1} · {PAPEIS_CONVIVENCIA[feita.papel]?.nome}</b><small>Avaliado pelo papel definido na próxima temporada.</small></div>}
 {(anterior||[]).map(p=><div key={p.tipo}><b>{p.tipo==='status'?'Status prometido em '+p.anoOrigem+' · '+PAPEIS_CONVIVENCIA[p.papel]?.nome+' · '+STATUS_PAPEL_F6[p.status]:'Renovação prometida em '+p.anoOrigem+' · '+(p.tipo==='posicao'?'Aprendizado de '+p.posicao+' prometido em '+p.anoOrigem+' · '+STATUS_POSICAO_F6[p.status]:STATUS_RENOVACAO_F6[p.status])}</b>{p.impacto?<small>Moral {p.impacto>0?'+':''}{p.impacto}</small>:null}</div>)}</>;
}
function NovaPromessaStatusF6({a,enviarStatus,ocupado}){
 const acima=Object.keys(ORDEM_PAPEIS_F6).filter(k=>ORDEM_PAPEIS_F6[k]>(ORDEM_PAPEIS_F6[a.papel]??9)),[papel,P]=useState(acima.at(-1));
 if(!acima.length)return null;
 return <details><summary>Prometer status na próxima temporada</summary><p>Vale se você definir esse papel (ou maior) no acordo da próxima temporada. Não muda o papel atual.</p>
  <label>Papel<select value={papel} disabled={ocupado} onChange={e=>P(e.target.value)}>{acima.map(k=><option key={k} value={k}>{PAPEIS_CONVIVENCIA[k].nome}</option>)}</select></label>
  <button type="button" disabled={ocupado} onClick={()=>enviarStatus(papel)}>Prometer status</button></details>;
}
const STATUS_POSICAO_F6={'em-andamento':'Em treinamento',cumprida:'Cumprida',descumprida:'Não aprendida',encerrada:'Encerrada com a saída do atleta'};
function PromessaPosicaoF6({feita,progresso}){
 if(feita?.versao!==1||!progresso)return null;
 return <div><b>Aprendizado prometido · {feita.posicao} · {STATUS_POSICAO_F6[progresso.status]}</b><small>{progresso.status==='em-andamento'?progresso.dias+'/'+feita.metaDias+' dias de plano individual na posição (defina o plano no treinamento individual)':'Avaliado pela posição aprendida no fechamento.'}</small>{progresso.status==='em-andamento'&&<progress aria-label="Dias de treino na posição prometida" value={Math.min(progresso.dias,feita.metaDias)} max={feita.metaDias}/>}</div>;
}
function NovaPromessaPosicaoF6({opcoes,enviarPosicao,ocupado}){
 const [posicao,P]=useState(opcoes[0]?.posicao);
 if(!opcoes.length)return null;
 return <details><summary>Prometer aprendizado de posição</summary><p>O treino acontece pelo plano individual. A promessa é avaliada pela posição aprendida no fechamento da temporada.</p>
  <label>Posição<select value={posicao} disabled={ocupado} onChange={e=>P(e.target.value)}>{opcoes.map(o=><option key={o.posicao} value={o.posicao}>{o.nome}</option>)}</select></label>
  <button type="button" disabled={ocupado} onClick={()=>enviarPosicao(posicao)}>Prometer aprendizado</button></details>;
}
const influencia={capitao:'Capitão','vice-capitao':'Vice-capitão',referencia:'Referência experiente',nucleo:'Núcleo competitivo',jovem:'Jovem em formação',elenco:'Integrante do elenco'};
const CLIMA_GRUPO_F6={'sem-amostra':'sem avaliação ainda',satisfeito:'satisfeito',atencao:'pede atenção',insatisfeito:'insatisfeito'};
const rotulos={avaliando:'Em avaliação',satisfeito:'Satisfeito',atencao:'Atenção',insatisfeito:'Insatisfeito',pedido_transferencia:'Solicita saída'};
function Atleta({j,onAcao,clube,ano,podeLideranca,renovacao,contrato,statusAnterior,posicao,opcoesPosicao=[]}){
 const [papel,P]=useState('rotacao'),[ocupado,O]=useState(false),[erro,E]=useState('');
 const enviar=async(tipo,papelAcao=papel,extra={})=>{if(ocupado)return;O(true);E('');try{const ok=await onAcao({tipo,papel:papelAcao,id:j.id,clube,ano,...extra});if(ok===false)E('Alteração não confirmada.');}catch(e){E(e.message);}finally{O(false);}};
 const a=j.acordo,v=j.avaliacao;
 return <article><div><strong><LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/></strong><small>{j.posicao||'—'}{j.vestiario?' · '+influencia[j.vestiario.influencia]:''}</small>{j.vestiario&&<small>Moral: {j.vestiario.moral.valor}/100{j.vestiario.moral.avaliado?'':' · referência coletiva'}</small>}{podeLideranca&&j.vestiario&&!j.vestiario.capitao&&<button type="button" disabled={ocupado} onClick={()=>enviar('capitao')}>Definir capitão</button>}{podeLideranca&&j.vestiario&&!j.vestiario.capitao&&!j.vestiario.viceCapitao&&<button type="button" disabled={ocupado} onClick={()=>enviar('vice-capitao')}>Definir vice-capitão</button>}</div>
 {a?<><div><b>{PAPEIS_CONVIVENCIA[a.papel]?.nome||'—'}</b><small>{rotulos[v.status]} · {v.jogos}/8 jogos elegíveis</small><small>{v.proporcao==null?'Sem minutos avaliáveis':Math.round(v.proporcao*100)+'% dos minutos · meta '+Math.round(PAPEIS_CONVIVENCIA[a.papel].minimo*100)+'%'}</small></div><div>{v.status==='insatisfeito'&&!a.conversa&&<button type="button" disabled={ocupado} onClick={()=>enviar('conversar')}>Conversar com atleta</button>}{a.conversa&&<small>Conversa registrada; depende de oportunidades reais.</small>}{v.status==='pedido_transferencia'&&<small>Pedido de saída sinalizado para o mercado da próxima janela; nenhuma venda automática.</small>}</div></>:<><label>Expectativa<select value={papel} onChange={e=>P(e.target.value)}>{Object.entries(PAPEIS_CONVIVENCIA).map(([k,v])=><option value={k} key={k}>{v.nome}</option>)}</select></label><button type="button" disabled={ocupado} onClick={()=>enviar('definir')}>Firmar compromisso</button></>}
 <PromessaMinutosF6 p={a?.promessaF6}/><PromessaRenovacaoF6 r={renovacao}/><PromessaStatusF6 feita={a?.promessaStatusF6} anterior={statusAnterior}/><PromessaPosicaoF6 feita={a?.promessaPosicaoF6} progresso={posicao}/>{a&&!a.promessaPosicaoF6&&podeLideranca&&<NovaPromessaPosicaoF6 opcoes={opcoesPosicao} ocupado={ocupado} enviarPosicao={p=>enviar('promessa-posicao',papel,{posicao:p})}/>}{a&&!a.promessaStatusF6&&podeLideranca&&<NovaPromessaStatusF6 a={a} ocupado={ocupado} enviarStatus={p=>enviar('promessa-status',p)}/>}{a&&!a.promessaRenovacaoF6&&podeLideranca&&Number.isInteger(contrato)&&contrato>=1&&contrato<=2&&<button type="button" disabled={ocupado} onClick={()=>enviar('promessa-renovacao')}>Prometer renovação nesta temporada</button>}<MetaF6 m={a?.metaF6}/>{a&&!a.metaF6&&<NovaMetaF6 j={j} clube={clube} ano={ano} onAcao={onAcao} pode={podeLideranca}/>}{erro&&<small role="alert">{erro}</small>}</article>;
}
function ConversaF6({j,t,onAcao,pode}){
 const [resposta,R]=useState('ouvir');
 const opcoes=Object.entries(OPCOES_CONVERSA_F6).filter(([id,o])=>o.status.includes(j.status)&&(id!=='prometer-minutos'||!j.promessaF6));
 const atual=opcoes.some(([id])=>id===resposta)?resposta:opcoes[0]?.[0];
 return <article><strong><LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/></strong><p>{rotulos[j.status]} · {Math.round(j.proporcao*100)}% dos minutos / meta {Math.round(j.meta*100)}%</p>{j.conversaRegistrada?<small>Conversa registrada; aguarda evolução real.</small>:<><label>Resposta<select value={atual} disabled={!pode} onChange={e=>R(e.target.value)}>{opcoes.map(([id,o])=><option key={id} value={id}>{o.nome}</option>)}</select></label><button type="button" disabled={!pode||!atual} onClick={()=>onAcao({tipo:'conversa-f6',resposta:atual,id:j.id,clube:t.clube,ano:t.ano})}>Registrar conversa</button></>}</article>;
}
// Quem tem compromisso sempre aparece; o restante do grupo abre sob demanda.
const LIMITE_COMPACTO=12;
export default function ConvivenciaHistoria({c,elenco,onAcao,compacta=false}){
 const t=c.tecnico,[todos,T]=useState(!compacta),[soAcordos,A]=useState(false),[busca,B]=useState('');
 const lista=useMemo(()=>painelConvivenciaHistoria(t,elenco),[t,elenco]);
 const vestiario=useMemo(()=>painelVestiarioHistoria(t,elenco),[t,elenco]);
 const pauta=useMemo(()=>pautaConversasF6(t,elenco),[t,elenco]);
 const porId=new Map((vestiario?.jogadores||[]).map(j=>[j.id,j]));
 const mundoPorId=useMemo(()=>new Map((Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:[]).filter(p=>p&&p.clubeNome===t.clube&&(p.mundoId??p.id)!=null).map(p=>[String(p.mundoId??p.id),p])),[c.mundo,t.clube]);
 const statusF6=new Map();for(const p of promessasAnterioresF6(t))statusF6.set(p.id,[...(statusF6.get(p.id)||[]),p]);
 const contratos=new Map((t.gestao?.clube===t.clube&&Array.isArray(t.gestao.elenco)?t.gestao.elenco:[]).filter(j=>j&&!j.emprestimo&&!j.voce).map(j=>[String(j.mundoId??j.id),j.contrato]));
 const podeLideranca=['pretemporada','calendario'].includes(t.fase)&&!t.partidaManualHistoria&&!t.copasEmJogo?.pausa;
 if(!lista||!onAcao||!lista.length||t.gestao?.clube!==t.clube)return null;
 const filtrados=lista.filter(j=>(!soAcordos||j.acordo)&&String(j.nome||'').toLocaleLowerCase('pt-BR').includes(busca.toLocaleLowerCase('pt-BR')));
 const visiveis=todos||busca||soAcordos?filtrados:filtrados.filter((j,i)=>i<LIMITE_COMPACTO||j.acordo);
 const notas=<><p className="ctm-note">A coesão estima o cumprimento dos compromissos (mínimo de três avaliados). Moral individual é relativa à coletiva; não modifica OVR. A capitania não dá bônus automático, mas a satisfação ou a insatisfação do capitão e dos líderes pesa mais no grupo.</p>
 <p className="ctm-note">Compromissos não são alteráveis nesta edição. Avaliação após cinco partidas elegíveis e janela de oito, sem contar afastamentos documentados antes do jogo. Só partidas confirmadas do calendário com folha e minutos válidos. Conversas não apagam o desempenho; pedidos de saída não executam transferências.</p></>;
 return <section className="ctm-panel sch" aria-label="Expectativas do elenco"><div className="ctm-panel-heading"><div><span className="ctm-eyebrow">GESTÃO HUMANA · {t.ano}</span><h2>Vestiário, liderança e satisfação</h2><p>Defina a hierarquia individual nesta temporada. Titular: 70% dos minutos; rotação: 40%; reserva: 15%.</p></div></div>
 {vestiario&&<div className="ctm-metrics">{[['Capitão',vestiario.capitao?.nome||'Não definido'],['Vice-capitão',vestiario.viceCapitao?.nome||'Não definido'],['Coesão',vestiario.coesao==null?'Sem amostra':vestiario.coesao+'/100'],['Compromissos avaliados',vestiario.avaliados],['Insatisfeitos',vestiario.insatisfeitos]].map(([n,v])=><article key={n}><span>{n}</span><strong>{v}</strong></article>)}</div>}
 {pauta.length>0&&<section aria-label="Pauta de conversas" className="sch-negociacao"><h3>Pauta prioritária · {pauta.length}</h3><p>Minutos registrados e compromissos assumidos. Conversar não muda a avaliação automaticamente. O compromisso voluntário de minutos acompanha quatro partidas elegíveis futuras e não substitui a expectativa original.</p>{pauta.map(j=><ConversaF6 key={t.ano+'|'+j.id} j={j} t={t} onAcao={onAcao} pode={podeLideranca&&!t.resultadoLigaPendente}/>)}</section>}
 {vestiario&&<details className="sch-grupos"><summary>Grupos do vestiário</summary><p>Líderes e titulares frequentes pesam mais no ambiente do time. A divisão usa função, idade e participação em partidas, não amizades.</p><ul>{vestiario.clima.map(g=><li key={g.grupo}><b>{influencia[g.grupo]}</b> · {g.total} · {CLIMA_GRUPO_F6[g.clima]}{g.insatisfeitos.length>0&&<> · {g.insatisfeitos.map((j,i)=><React.Fragment key={j.id}>{i?', ':''}<LinkEntidade tipo="jogador" id={j.id} nome={j.nome}/></React.Fragment>)}</>}</li>)}</ul><small>{vestiario.partidasLideranca} partidas verificadas na amostra recente.</small></details>}
 {compacta?<details className="ele-regras"><summary>Como funcionam os compromissos</summary>{notas}</details>:notas}
 <div className="sch-filtros"><label>Buscar atleta<input type="search" value={busca} onChange={e=>B(e.target.value)}/></label><label className="sch-check"><input type="checkbox" checked={soAcordos} onChange={e=>A(e.target.checked)}/>Só compromissos</label></div>
 <div className="sch-lista">{visiveis.map(j=><Atleta key={t.clube+'|'+t.ano+'|'+j.id} j={{...j,vestiario:porId.get(j.id)}} renovacao={promessaRenovacaoAcordoF6(t,j.acordo)} contrato={contratos.get(j.id)} statusAnterior={statusF6.get(j.id)} posicao={promessaPosicaoAcordoF6(t,j.acordo)} opcoesPosicao={j.acordo&&!j.acordo.promessaPosicaoF6?opcoesAprendizadoPosicionalF5(mundoPorId.get(j.id)):[]} clube={t.clube} ano={t.ano} onAcao={onAcao} podeLideranca={podeLideranca}/>)}</div>{visiveis.length<filtrados.length&&<button type="button" className="ele-mais" onClick={()=>T(true)}>Mostrar os {filtrados.length} atletas</button>}{!filtrados.length&&<p className="ctm-note">Nenhum atleta encontrado.</p>}</section>;
}
