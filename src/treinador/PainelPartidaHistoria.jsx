import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {escudoDe} from '../comum/arte.js';
import {mostrarTunelDiamond} from '../comum/diamond/cenariosExperienciaDiamond.js';
import CampoCamisas from './CampoCamisas.jsx';
import {FORMACOES_POSICIONAIS_TECNICO} from './escalacaoPosicionalTecnico.js';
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
 return <section className="hpm-bloco hpm-conversa" aria-label="Conversa no vestiário"><CenarioDiamond id={mostrarTunelDiamond({minuto:estado.ate})?'r32-tunel':'r31-vestiario-intervalo'}/><h3>{inicial?'Preleção':'Conversa no vestiário'}</h3>{feita?<><p>Você escolheu {feita.tom} o time {CONTEXTO[feita.situacao]}. Vale para o {tempo} tempo.</p>{feita.bem?.length>0&&<p data-tom="bom">Reagiram bem: {feita.bem.join(', ')}.</p>}{feita.mal?.length>0&&<p data-tom="ruim">Não gostaram: {feita.mal.join(', ')}.</p>}</>:<><p>Opcional, vale para o {tempo} tempo. Depende {inicial?'da força do adversário':'do placar'} e de quem está em campo.</p>{perfis.length>0&&<p>Em campo: {perfis.map(x=>x.rotulo.toLowerCase()+' ('+x.total+')').join(', ')}.</p>}<div className="hpm-tons">{TONS.map(([id,nome])=><button type="button" key={id} disabled={ocupado} onClick={()=>onTom(id)}>{nome}</button>)}</div></>}</section>;
}
// Formação lida das vagas do próprio onze; sem correspondência, o time aparece em lista.
function montarCampo(titulares,campo){
 const conta=v=>[...v].sort().join('|'),formacao=Object.keys(FORMACOES_POSICIONAIS_TECNICO).find(f=>conta(FORMACOES_POSICIONAIS_TECNICO[f])===conta(titulares.map(t=>t.vaga)));
 if(!formacao)return null;
 const livres=[...campo],onze=FORMACOES_POSICIONAIS_TECNICO[formacao].map(v=>{const i=livres.findIndex(j=>j.vaga===v);return i<0?null:livres.splice(i,1)[0];});
 return livres.length?null:{formacao,onze};
}
const MARCAS={gol:'⚽',vermelho:'🟥',amarelo:'🟨',troca:'↔',lesao:'✚'};
function LinhaDoJogo({p,eventos}){
 return <div className="hpm-linha"><progress value={p.minuto} max={p.limite} aria-label="Tempo de jogo"/>{eventos.filter(e=>e.tipo!=='amarelo'&&e.minuto).map((e,i)=><span key={i} data-lado={e.lado} style={{left:`${Math.min(100,e.minuto/p.limite*100)}%`}} title={`${e.minuto}′ · ${e.descricao}`} aria-hidden="true">{MARCAS[e.tipo]||'·'}</span>)}</div>;
}
export function PainelPartidaHistoria({manual,ocupado,onAcao}){
 const {sessao,chave}=manual,p=painelSessaoPartidaHistoria(sessao),e=sessao.estado;
 const [sai,S]=useState(''),[entra,E]=useState('');
 const campo=p.campo.filter(j=>!e.plano.some(t=>t.minuto>p.minuto&&t.sai.id===j.id)),jogador=campo.find(j=>j.id===sai);
 const reservas=p.banco.filter(j=>jogador&&podeSubstituirHistoria(e.escalacao,j,jogador.vaga));
 const trocaValida=p.podeTrocar&&!!jogador&&reservas.some(j=>String(j.id)===entra);
 const agir=(modo,extras={})=>onAcao?.({modo,chave,minuto:p.minuto,...extras}),decidir=decisao=>agir('decidirManualHistoria',{decisao});
 const instrucao=e.intervencoes.at(-1)?.estilo||'manter',stats=resumoPosseF3(e),ladoDe=time=>time===e.contra?'contra':'pro';
 const eventos=[...e.disciplina.map(x=>({...x,lado:ladoDe(x.time)})),...(e.emergencias||[]).map(x=>({...x,lado:ladoDe(x.time)})),...e.substituicoes.map(x=>({...x,tipo:'troca',lado:ladoDe(x.time)})),...sessao.finalizacoes.filter(f=>f.desfecho==='gol').map(f=>({minuto:f.minuto,tipo:'gol',lado:f.lado,descricao:'Gol de '+e[f.lado]}))].sort((a,b)=>b.minuto-a.minuto);
 const mapa=montarCampo(e.escalacao?.titulares||[],p.campo),escolher=id=>{S(v=>v===id?'':id);E('');};
 const pilotoDisponivel=p.minuto===0&&e.escalacao?.cadastroConfirmadoHistoria&&e.adversarioConfirmadoHistoria&&planoInicialF4(e.participantes.filter(j=>j.titular))&&planoInicialF4(e.oponentes);
 const time=lado=><div>{escudoDe(e[lado])&&<img src={escudoDe(e[lado])} alt="" decoding="async"/>}<strong>{e[lado]}</strong></div>;
 return <section className="historia-partida-manual" aria-label="Comando da partida História">
  <header><div className="hpm-placar">{time('pro')}<div><b>{p.pro} : {p.contra}</b><small>{p.minuto}′ de {p.limite}′{p.limite===120?' · prorrogação':p.minuto===45?' · intervalo':''}</small></div>{time('contra')}</div><LinhaDoJogo p={p} eventos={eventos}/></header>
  <div className="hpm-mesa">
   <div className="hpm-campo"><div className="hpm-cabeca"><h3>Em campo</h3><p>{p.podeTrocar?'Toque em um jogador para trocar. ':''}O número é a condição física.</p></div>
    {mapa?<CampoCamisas clube={e.pro} formacao={mapa.formacao} rotulo="Em campo" medida="condição" sufixo="%" atual={sai} onAtleta={escolher} onze={mapa.onze.map(j=>j&&({chave:j.id,nome:j.nome,nota:j.condicaoAtual,baixa:j.condicaoAtual!==null&&j.condicaoAtual<70,alerta:j.amarelos>0?'Amarelo':!campo.some(x=>x.id===j.id)?'Vai sair':''}))}/>
    :<ul className="hpm-lista" aria-label="Em campo">{p.campo.map(j=><li key={j.id}><button type="button" aria-pressed={sai===j.id} disabled={ocupado||!campo.some(x=>x.id===j.id)} onClick={()=>escolher(j.id)}><small>{j.vaga}</small><span>{j.nome}</span><b>{j.condicaoAtual??'—'}{j.condicaoAtual!==null?'%':''}</b></button></li>)}</ul>}</div>
   <div className="hpm-lado">
    {[0,45].includes(p.minuto)&&!p.encerrada&&e.manual&&<ConversaVestiario estado={e} ocupado={ocupado} onTom={tom=>decidir({tipo:'prelecao',tom})}/>}
    <section className="hpm-bloco" aria-label="Instrução para os próximos minutos"><h3>Como jogar agora</h3><div className="hpm-segmento">{[['manter','Manter plano'],['atacar','Atacar'],['proteger','Proteger'],...(p.minuto>=70?[['cera','Fazer cera']]:[])].map(([id,nome])=><button type="button" aria-pressed={instrucao===id} disabled={ocupado} key={id} onClick={()=>decidir({tipo:'tatica',estilo:id})}>{nome}</button>)}</div></section>
    <section className="hpm-bloco" aria-label="Substituições"><div className="hpm-cabeca"><h3>{jogador?`Sai ${jogador.nome}`:'Substituições'}</h3><p>{p.trocasRestantes} trocas em {p.janelasRestantes} {p.janelasRestantes===1?'parada':'paradas'}</p></div>
     {!jogador?<p>{p.podeTrocar?'Escolha no campo quem sai para ver o banco.':'Não há mais trocas nesta partida.'}</p>:<>{reservas.length?<ul className="hpm-lista" aria-label="Quem entra">{reservas.map(j=>{const perda=Math.round(perdaPosicionalHistoria(j,jogador.vaga)*100);return <li key={j.id}><button type="button" aria-pressed={entra===String(j.id)} disabled={ocupado} onClick={()=>E(String(j.id))}><small>{j.posicao}</small><span>{j.nome}{perda>0&&<em>fora de posição, −{perda}%</em>}</span><b>{j.condicaoHistoria!=null?`${j.condicaoHistoria}%`:j.ovr??''}</b></button></li>;})}</ul>:<p>Ninguém do banco joga nessa posição.</p>}
      <div className="hpm-acoes"><button type="button" className="hpm-confirmar" disabled={ocupado||!trocaValida} onClick={()=>{decidir({tipo:'troca',sai,entra});S('');E('');}}>Confirmar substituição</button><button type="button" onClick={()=>{S('');E('');}}>Cancelar</button></div></>}
     {e.auxiliarTrocasHistoria&&<div className="hpm-auxiliar"><p>{e.auxiliarTrocasHistoria.ativo?'Seu auxiliar faz as trocas.':'O auxiliar não está fazendo trocas.'}</p><button type="button" disabled={ocupado||p.encerrada} onClick={()=>decidir({tipo:'delegacao-trocas',ativo:!e.auxiliarTrocasHistoria.ativo})}>{e.auxiliarTrocasHistoria.ativo?'Assumir substituições':'Reativar auxiliar'}</button></div>}
     <small>A troca vale a partir do próximo minuto. No intervalo ela não gasta parada.{e.regraTrocasHistoria?.extraTrocas>0?' Esta fase tem uma troca a mais na prorrogação.':''}</small></section>
    <section className="hpm-bloco hpm-eventos" aria-live="polite"><h3>Lances</h3>{eventos.length?<ol>{eventos.slice(0,6).map((x,i)=><li key={i}><time>{x.minuto}′</time><i aria-hidden="true">{MARCAS[x.tipo]||'·'}</i><span>{x.descricao}</span></li>)}</ol>:<p>{p.minuto?'Nada de mais até aqui.':'A partida ainda não começou.'}</p>}</section>
   </div>
  </div>
  {pilotoDisponivel&&<section className="hpm-bloco" aria-label="Simulação detalhada"><label className="hpm-chave"><input type="checkbox" checked={!!e.pilotoPosseF3} disabled={ocupado} onChange={x=>decidir({tipo:'piloto-f3-f4',ativo:x.target.checked})}/><span><b>Ativar posse, passes e organização tática</b>Opcional e só para esta partida. Ainda em calibração: pode mudar as probabilidades e o resultado.</span></label>{e.pilotoPosseF3&&<EditorTaticoF4 estado={e} ocupado={ocupado} onDecisao={decidir}/>}</section>}
  {p.minuto>0&&!p.encerrada&&e.pilotoPosseF3&&<details className="hpm-bloco f4-ajuste-jogo"><summary>Ajustar organização tática</summary><EditorTaticoF4 estado={e} ocupado={ocupado} onDecisao={decidir}/></details>}
  {e.pilotoPosseF3&&<section className="hpm-bloco hpm-numeros" aria-label="Posse, passes e duelos"><h3>Posse, passes e duelos</h3>{stats?<><table><thead><tr><th>{e.pro}</th><th>{stats.minutos} min com dados</th><th>{e.contra}</th></tr></thead><tbody><tr><td>{Math.round(stats.pro.posse*100)}%</td><th>Posse</th><td>{100-Math.round(stats.pro.posse*100)}%</td></tr><tr><td>{stats.pro.certos}/{stats.pro.passes}</td><th>Passes certos</th><td>{stats.contra.certos}/{stats.contra.passes}</td></tr><tr><td>{stats.pro.duelos}</td><th>Duelos ganhos</th><td>{stats.contra.duelos}</td></tr></tbody></table><AutoriaF3 estado={e}/><PlanosF14 estado={e}/></>:<p>Os números aparecem depois dos primeiros minutos.</p>}</section>}
  <div className="hpm-avancar"><button type="button" className="ct-primary" disabled={ocupado} onClick={()=>agir('avancarManualHistoria')}>{p.minuto+15===p.limite?'Concluir período':'Simular até '+Math.min(p.limite,p.minuto+15)+'′'} <span>→</span></button><small>O resultado entra na tabela só no fim do jogo.</small></div>
 </section>;
}
