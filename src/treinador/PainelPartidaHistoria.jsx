import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {mostrarTunelDiamond} from '../comum/diamond/cenariosExperienciaDiamond.js';
import {escudoDe} from '../comum/arte.js';
import {diamondPreviewAtivo} from '../comum/diamond/visualDiamond.js';
import React,{useState} from 'react';
import {comparacaoPlanosF14} from '../simulacao/comparacaoPlanosF14.js';
import EditorTaticoF4 from './EditorTaticoF4.jsx';
import {planoInicialF4} from './planoTaticoF4.js';
import {resumoPosseF3} from '../simulacao/posseDuelosF3.js';
import {autoriaPosseF3} from '../simulacao/autoriaPosseF3.js';
import {painelSessaoPartidaHistoria} from './sessaoPartidaHistoria.js';
import {perfisEmCampoHistoria} from '../simulacao/prelecaoHistoria.js';
import {podeSubstituirHistoria} from '../simulacao/dinamicaPartidaHistoria.js';
import {perdaPosicionalHistoria} from './improvisacaoHistoria.js';
import './PainelPartidaHistoria.css';
function PlanosF14({estado}){
 const r=comparacaoPlanosF14(estado);if(!r)return null;
 return <details><summary>Comparação por plano tático · {r.trechos.length} trechos</summary><table><thead><tr><th>Trecho</th><th>Plano</th><th>Posse</th><th>Passes</th><th>Duelos</th></tr></thead><tbody>{r.trechos.map(t=><tr key={t.ordem}><td>{t.inicio}′–{t.fim}′{t.amostraCurta?' · amostra curta':''}</td><td>{t.inicial?'Inicial':t.estilo}</td><td>{t.posse}%</td><td>{t.precisao??'—'}{t.precisao!=null?'%':''}</td><td>{t.duelosVencidos??'—'}{t.duelosVencidos!=null?'%':''}</td></tr>)}</tbody></table><small>Tendência da própria partida, não conclusão: o placar e o adversário também mudam entre os trechos.</small></details>;
}
function AutoriaF3({estado}){
 const a=autoriaPosseF3(estado);if(!a?.pro.length)return null;
 return <details><summary>Participação individual · {estado.pro}</summary><table><thead><tr><th>Atleta</th><th>Passes certos/tentados</th><th>Duelos ganhos/disputados</th></tr></thead><tbody>{a.pro.map(x=><tr key={x.id}><th>{x.nome}</th><td>{x.certos}/{x.passes}</td><td>{x.duelosGanhos}/{x.duelos}</td></tr>)}</tbody></table><p>Atribuição simulada dos totais do piloto aos atletas em campo em cada minuto.</p></details>;
}
const TONS=[['elogiar','Elogiar'],['cobrar','Cobrar'],['acalmar','Acalmar'],['motivar','Motivar']];
const CONTEXTO={vencendo:'vencendo',empatando:'empatando',perdendo:'perdendo',favorito:'como favorito',equilibrado:'em jogo equilibrado',azarao:'como azarão'};
function ConversaVestiario({estado,ocupado,onTom}){
 const inicial=estado.ate===0,feita=inicial?estado.prelecaoInicialHistoria:estado.prelecaoHistoria,tempo=inicial?'1º':'2º',perfis=feita?[]:perfisEmCampoHistoria(estado);
 return <section className="hpm-tatica" aria-label="Conversa no vestiário"><strong>{inicial?'Preleção':'Conversa no vestiário'}</strong>{feita?<><p>Você escolheu {feita.tom} o time {CONTEXTO[feita.situacao]}. Vale para o {tempo} tempo.</p>{feita.bem?.length>0&&<p>Reagiram bem: {feita.bem.join(', ')}.</p>}{feita.mal?.length>0&&<p>Não gostaram: {feita.mal.join(', ')}.</p>}</>:<><p>Opcional, vale para o {tempo} tempo. O efeito depende {inicial?'da força do adversário':'do placar'} e do perfil de quem está em campo.</p>{perfis.length>0&&<p>Em campo: {perfis.map(x=>x.rotulo.toLowerCase()+' ('+x.total+')').join(', ')}.</p>}<div>{TONS.map(([id,nome])=><button type="button" key={id} disabled={ocupado} onClick={()=>onTom(id)}>{nome}</button>)}</div></>}</section>;
}
export function PainelPartidaHistoria({manual,ocupado,onAcao}){
 const {sessao,chave}=manual,p=painelSessaoPartidaHistoria(sessao);
 const [sai,S]=useState(''),[entra,E]=useState('');
 const jogador=p.campo.find(j=>j.id===sai);
 const campo=p.campo.filter(j=>!sessao.estado.plano.some(t=>t.minuto>p.minuto&&t.sai.id===j.id));
 const reservas=p.banco.filter(j=>jogador&&podeSubstituirHistoria(sessao.estado.escalacao,j,jogador.vaga));
 const trocaValida=p.podeTrocar&&campo.some(j=>j.id===sai)&&reservas.some(j=>String(j.id)===entra);
 const agir=(modo,extras={})=>onAcao?.({modo,chave,minuto:p.minuto,...extras});
 const instrucao=sessao.estado.intervencoes.at(-1)?.estilo||'manter';
 const stats=resumoPosseF3(sessao.estado);
 return <section className="historia-partida-manual" aria-label="Comando da partida História">
  <header><small>COMANDO DO TREINADOR · {p.minuto}′ / {p.limite}′{p.limite===120?' · PRORROGAÇÃO':''}</small><div className="hpm-placar"><span>{diamondPreviewAtivo()&&escudoDe(sessao.estado.pro)&&<img className="dx-placar-escudo" src={escudoDe(sessao.estado.pro)} alt="" decoding="async"/>}{sessao.estado.pro}</span><strong>{p.pro} : {p.contra}</strong><span>{diamondPreviewAtivo()&&escudoDe(sessao.estado.contra)&&<img className="dx-placar-escudo" src={escudoDe(sessao.estado.contra)} alt="" decoding="async"/>}{sessao.estado.contra}</span></div><progress value={p.minuto} max={p.limite}/></header>
  {mostrarTunelDiamond(p)&&<CenarioDiamond id="r32-tunel"/>}
  {p.minuto===45&&!p.encerrada&&<CenarioDiamond id="r31-vestiario-intervalo"/>}
  {[0,45].includes(p.minuto)&&!p.encerrada&&sessao.estado.manual&&<ConversaVestiario estado={sessao.estado} ocupado={ocupado} onTom={tom=>agir('decidirManualHistoria',{decisao:{tipo:'prelecao',tom}})}/>}
  {p.minuto===0&&sessao.estado.escalacao?.cadastroConfirmadoHistoria&&sessao.estado.adversarioConfirmadoHistoria&&planoInicialF4(sessao.estado.participantes.filter(j=>j.titular))&&planoInicialF4(sessao.estado.oponentes)&&<section aria-label="Motor experimental"><h4>Motor experimental F3/F4</h4><label><input type="checkbox" checked={!!sessao.estado.pilotoPosseF3} disabled={ocupado} onChange={e=>agir('decidirManualHistoria',{decisao:{tipo:'piloto-f3-f4',ativo:e.target.checked}})}/> Ativar posse, passes, duelos e táticas nesta partida</label><p>Opcional. Pode afetar as probabilidades e o resultado; ainda em calibração. A escolha é por partida.</p>{sessao.estado.pilotoPosseF3&&<EditorTaticoF4 estado={sessao.estado} ocupado={ocupado} onDecisao={decisao=>agir('decidirManualHistoria',{decisao})}/>}</section>}
  {p.minuto>0&&!p.encerrada&&sessao.estado.pilotoPosseF3&&<details className="f4-ajuste-jogo"><summary>Ajustar organização tática · piloto F4</summary><EditorTaticoF4 estado={sessao.estado} ocupado={ocupado} onDecisao={decisao=>agir('decidirManualHistoria',{decisao})}/></details>}
  {sessao.estado.pilotoPosseF3&&<section aria-label="Estatísticas experimentais da partida"><h4>Posse, passes e duelos · piloto</h4>{stats?<><p>{stats.minutos} minuto(s) com dados · {Math.round(stats.cobertura*100)}% de cobertura</p><table><thead><tr><th>{sessao.estado.pro}</th><th>Métrica</th><th>{sessao.estado.contra}</th></tr></thead><tbody><tr><td>{Math.round(stats.pro.posse*100)}%</td><th>Posse</th><td>{100-Math.round(stats.pro.posse*100)}%</td></tr><tr><td>{stats.pro.certos}/{stats.pro.passes}</td><th>Passes certos/tentados</th><td>{stats.contra.certos}/{stats.contra.passes}</td></tr><tr><td>{stats.pro.duelos}</td><th>Duelos ganhos</th><td>{stats.contra.duelos}</td></tr></tbody></table><AutoriaF3 estado={sessao.estado}/><PlanosF14 estado={sessao.estado}/></>:<p>Aguardando dados válidos das duas equipes.</p>}</section>}
  <div className="hpm-tatica"><strong>Instrução para os próximos minutos</strong><div>{[['manter','Manter plano'],['atacar','Atacar'],['proteger','Proteger'],...(p.minuto>=70?[['cera','Fazer cera']]:[])].map(([id,nome])=><button type="button" aria-pressed={instrucao===id} disabled={ocupado} key={id} onClick={()=>agir('decidirManualHistoria',{decisao:{tipo:'tatica',estilo:id}})}>{nome}</button>)}</div></div>
  <div className="hpm-duas"><section><h4>Em campo</h4><ul>{p.campo.map(j=><li key={j.id}><span>{j.vaga} · {j.nome}</span><b>{j.condicaoAtual??'—'}{j.condicaoAtual!==null?'%':''}</b></li>)}</ul></section><section><h4>Banco e trocas</h4><p>{p.trocasRestantes} trocas · {p.janelasRestantes} janelas restantes</p>{sessao.estado.auxiliarTrocasHistoria&&<><p>Auxiliar: {sessao.estado.auxiliarTrocasHistoria.ativo?'substituições delegadas':'delegação suspensa'}</p><button type="button" disabled={ocupado||p.encerrada} onClick={()=>agir('decidirManualHistoria',{decisao:{tipo:'delegacao-trocas',ativo:!sessao.estado.auxiliarTrocasHistoria.ativo}})}>{sessao.estado.auxiliarTrocasHistoria.ativo?'Assumir substituições':'Reativar auxiliar'}</button></>}<label>Retirar<select value={sai} disabled={ocupado||!p.trocasRestantes} onChange={e=>{S(e.target.value);E('');}}><option value="">Selecione</option>{campo.map(j=><option key={j.id} value={j.id}>{j.vaga} · {j.nome}</option>)}</select></label><label>Colocar<select value={entra} disabled={ocupado||!sai} onChange={e=>E(e.target.value)}><option value="">Selecione</option>{reservas.map(j=><option key={j.id} value={j.id}>{j.posicao} · {j.nome}{jogador&&perdaPosicionalHistoria(j,jogador.vaga)>0?` · improviso −${Math.round(perdaPosicionalHistoria(j,jogador.vaga)*100)}%`:''}</option>)}</select></label><button type="button" disabled={ocupado||!trocaValida} onClick={()=>{agir('decidirManualHistoria',{decisao:{tipo:'troca',sai,entra}});S('');E('');}}>Confirmar substituição</button><small>A troca começa no próximo minuto. Intervalos não consomem janela.{sessao.estado.regraTrocasHistoria?.extraTrocas>0?' Esta fase admite troca adicional na prorrogação.':''}</small></section></div>
  <section className="hpm-eventos" aria-live="polite"><h4>Últimos acontecimentos</h4>{[...sessao.estado.disciplina,...(sessao.estado.emergencias||[]),...sessao.estado.substituicoes,...sessao.finalizacoes.filter(f=>f.desfecho==='gol').map(f=>({minuto:f.minuto,descricao:'Gol de '+sessao.estado[f.lado]}))].sort((a,b)=>b.minuto-a.minuto).slice(0,6).map((e,i)=><p key={i}>{e.minuto}′ · {e.descricao}</p>)}{!p.minuto&&<p>A partida ainda não começou.</p>}</section>
  <button type="button" className="ct-primary" disabled={ocupado} onClick={()=>agir('avancarManualHistoria')}>{p.minuto+15===p.limite?'Concluir período':'Simular até '+Math.min(p.limite,p.minuto+15)+'′'} <span>→</span></button><small>O resultado só entra na tabela após o fim de jogo. A partida parcial integra o save.</small>
 </section>;
}
