import CenarioDiamond from '../comum/diamond/CenarioDiamond.jsx';
import {PainelPenaltisHistoria,ResultadoPenaltisHistoria} from './PainelPenaltisHistoria.jsx';
import {prepararPenaltisHistoria} from './penaltisHistoria.js';
import {PainelPartidaHistoria} from './PainelPartidaHistoria.jsx';
import {CartasEstrategia,Revelacao} from './CartasEstrategia.jsx';
import ResumoPartida from '../comum/ResumoPartida.jsx';
import SimulacaoCopa from './SimulacaoCopa.jsx';
import CenaViceFinal from './CenaViceFinal.jsx';
import {deveMostrarViceFinal} from './cenaViceFinal.js';
import {TEMPO_PRE_RESULTADO_COPA} from './narrativaCopa.js';
import CenaPenaltis from './CenaPenaltis.jsx';
import DisputaPenaltis from './DisputaPenaltis.jsx';
import {escolhasCopa} from './estrategiasCopas.js';
import CenaFotografica from '../comum/CenaFotografica.jsx';
import {cenaCopa} from '../comum/direcaoCenas.js';
import React,{useEffect,useRef,useState} from 'react';
import {JanelaTreinador,Escudo} from './uiTreinador.jsx';
import {TacaCompeticao} from '../comum/trofeus.jsx';
import {chancesDecisaoCopa,chancePenaltis,decisaoCopa,rodadaAutomaticaCopa} from './copasEscolha.js';
import {temaCopa} from '../competicoes/temasCopas.js';
import './CopaEscolha.css';
import './Paulista.css';
import './JogoTema.css';
import './MomentosPartida.css';
import {corCompeticao} from '../competicoes/corCompeticao.js';
import {dataPorExtenso} from '../competicoes/calendarioCopas.js';
import LinkEntidade from '../historia/LinkEntidade.jsx';
import {QuadroCompeticao} from '../jogador/PainelCompeticoes.jsx';
import ResumoHistoria from './ResumoHistoria.jsx';
import SorteioCopa,{sorteioPendente} from './SorteioCopa.jsx';
// Na História o resumo é o mesmo da liga, com abas.
export default function CopaEscolha({campanha:c,chave,onEscolher,ocupado,onMinimizar,signature=false,tematica=false,modoJogador=false,calendario,data=null,manual=null,manualDisponivel=false,onManual=null}){
 const d=decisaoCopa(c),r=c.resultado,penaltis=d?.penaltis,disputaPenaltis=!!(d?.penaltis||r?.jogo?.penaltis),final=d?.final||r?.final,cena=temaCopa(c),tema=tematica?{...cena,cor:corCompeticao(c.nome,null,c.tipo)}:cena;
 const Resumo=tematica?ResumoHistoria:ResumoPartida;
 const rodadaIA=!modoJogador&&c.gruposSincronizadosHistoria&&rodadaAutomaticaCopa(c);
 const preparoPenaltis=!modoJogador&&penaltis?prepararPenaltisHistoria(c):null;
 const jogoExibido=r?.jogoExibido||r?.jogo,partidaVencida=jogoExibido?.vencedor===c.usuario;
 const resultadoAnimacao=r?{...r,jogo:jogoExibido,venceu:partidaVencida,penaltisPendentes:false}:null;
 const nomePerna=d?.perna&&!penaltis?d.perna==='ida'?'JOGO DE IDA':'JOGO DE VOLTA':r?.jogoIda?'JOGO DE IDA':r?.jogo?.agregado?'JOGO DE VOLTA':null;
 const [revelando,R]=useState(false),[revelacao,S]=useState(null),[cobranca,C]=useState(false),[movimentoReduzido,MR]=useState(false),[planoAnimado,P]=useState(null),timer=useRef(null),lock=useRef(false);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 // Sorteio animado (potes, grupos, confrontos) antes da próxima decisão; pode ser pulado.
 const [serieRevelada,setSerieRevelada]=useState(false);
 const disputaNova=r?.disputaPenaltis?.status==='concluida';
 const [sorteio,setSorteio]=useState(()=>sorteioPendente(c));
 useEffect(()=>{setSorteio(sorteioPendente(c));},[c]);
 const escolher=op=>{if(lock.current||ocupado)return;lock.current=true;C(!!penaltis);P(op);const plano=escolhasCopa(c,d).opcoes.find(x=>x.id===op);S({nome:plano.nome,probabilidades:penaltis?{classificacao:chancePenaltis(d.forcaUsuario,d.forcaAdv,op,final)}:chancesDecisaoCopa(d,op)});const reduzir=window.matchMedia('(prefers-reduced-motion: reduce)').matches;MR(reduzir);R(!reduzir||!penaltis);onEscolher(chave,op);if(reduzir&&penaltis)lock.current=false;else timer.current=setTimeout(()=>{R(false);lock.current=false;},penaltis?1350:TEMPO_PRE_RESULTADO_COPA);};
 return <JanelaTreinador titulo={`Copa em jogo · ${c.nome}`} onFechar={onMinimizar} classe={`cce-modal cce-${tema.id}${signature?" sig-copa":""}${tematica?" jogo-tema":""}`}>
  <div className="cce-corpo" style={{'--cce-cor':tema.cor,'--cce-fundo':tema.fundo}} data-penaltis={disputaPenaltis} data-tema={tema.id} data-motivo={tema.motivo} aria-busy={revelando}>
   <CenaFotografica className="cce-foto" cena={cenaCopa(c,d)}/><div className="cce-ambiente" aria-hidden="true"><i/><i/><i/><i/><i/></div>
   <div className="cce-topo"><TacaCompeticao nome={c.nome} tipo={c.tipo} size={62}/><div><small>{calendario?.data||`TEMPORADA ${c.ano}`} · {modoJogador?'MODO HISTÓRIA · JOGADOR':tema.lema}</small><h2><LinkEntidade tipo="competicao" nome={c.nome}/></h2><p>{d?.fase||r?.fase||c.faseUsuario}{nomePerna?` · ${nomePerna}`:''}{tematica&&Number.isFinite(data)?` · ${dataPorExtenso(data)}`:''}</p></div>{tematica&&<span className="jogo-tema-selo">{d?.perna||d?.final||c.fase==='mata'||/Copa do Brasil/.test(c.nome)?'Mata-mata':c.tipo==='continental'?'Copa continental':c.tipo==='estadual'?'Estadual':c.tipo==='mundial'?'Mundial':'Copa'}</span>}</div>
   {calendario?.liga&&<div className="cce-agenda"><span>Calendário da temporada</span><b>{calendario.data}</b><span>Entre as rodadas de {calendario.liga}</span></div>}
   {manual?<PainelPartidaHistoria manual={manual} ocupado={ocupado} onAcao={onManual}/>:sorteio?<SorteioCopa campanha={c} sorteio={sorteio} onConcluir={()=>setSorteio(null)}/>:<div className={revelando?'cce-conteudo cce-oculto':'cce-conteudo'}>
   {d&&<>
    {d.perna&&!penaltis&&<div className="cce-etapa" aria-label="Etapa do confronto"><span className={d.perna==='ida'?'atual':''}>1 · JOGO DE IDA</span><span className={d.perna==='volta'?'atual':''}>2 · JOGO DE VOLTA</span></div>}
    {d.perna==='volta'&&d.idaAnterior&&!penaltis&&<div className="cce-placar-anterior" aria-label="Resultado do jogo de ida"><small>JOGO DE IDA · RESULTADO CONFIRMADO</small><strong>{d.idaAnterior.casa} {d.idaAnterior.golsCasa} × {d.idaAnterior.golsFora} {d.idaAnterior.fora}</strong><p>Agora é uma nova partida: escolha a estratégia para os 90 minutos da volta.</p></div>}
    <div className={`cce-confronto ${penaltis?'cce-confronto-penaltis':''}`}>{penaltis&&!modoJogador&&<CenaPenaltis/>}<div><Escudo estado={c.estado} nome={d.casa?c.usuario:d.adversario} size={44}/><strong><LinkEntidade tipo={['copaMundo','continentalSelecao'].includes(c.tipo)?'selecao':'clube'} nome={d.casa?c.usuario:d.adversario}/></strong><span>Mandante · Força {Math.round(d.casa?d.forcaUsuario:d.forcaAdv)}</span></div><b><small>{penaltis?'PÊNALTIS':d.perna==='ida'?'IDA':d.perna==='volta'?'VOLTA':final?'FINAL':tematica?'':'DIA DE COPA'}</small>×</b><div><Escudo estado={c.estado} nome={d.casa?d.adversario:c.usuario} size={44}/><strong><LinkEntidade tipo={['copaMundo','continentalSelecao'].includes(c.tipo)?'selecao':'clube'} nome={d.casa?d.adversario:c.usuario}/></strong><span>Visitante · Força {Math.round(d.casa?d.forcaAdv:d.forcaUsuario)}</span></div></div>
    {c.fase==='liga'&&<details className="cce-info cce-formato"><summary>Formato · {c.times.length} clubes · {c.totalRodadas} jogos</summary><p>Tabela única · {c.times.length} clubes · {c.totalRodadas} jogos. Duas decisões suas; os demais jogos são simulados. 1º–8º: oitavas. 9º–24º: playoff. 25º em diante: eliminado.</p></details>}
    <div className={`cce-pressao ${final?'cce-final':!penaltis?'cce-contexto-generico':''}`}>{penaltis?'EMPATE · DECISÃO NOS PÊNALTIS':final?'FINAL · PRESSÃO MÁXIMA':'QUAL VAI SER A SUA LEITURA DO JOGO?'}</div>
    {preparoPenaltis&&!r?.disputaPenaltis?<PainelPenaltisHistoria key={chave} preparo={preparoPenaltis} ocupado={ocupado||revelando} onEscolher={op=>onEscolher(chave,op)}/>:penaltis&&modoJogador?<DisputaPenaltis disputa={r?.disputaPenaltis} usuario={c.usuario} adversario={d.adversario} ocupado={ocupado||revelando} onEscolher={op=>onEscolher(chave,op)}/>:<>
    <p className="cce-situacao">{escolhasCopa(c,d).titulo} <span>{d.perfilAdversario?`Rival: ${d.perfilAdversario.nome}. `:''}As chances aparecem depois.</span></p>
    <CartasEstrategia opcoes={escolhasCopa(c,d).opcoes} ocupado={ocupado||revelando} onEscolher={escolher}/>{!penaltis&&manualDisponivel&&onManual&&<button type="button" className="ct-primary" disabled={ocupado||revelando} onClick={()=>onManual({modo:'iniciarManualHistoria',chave})}>Comandar partida · etapas de 15 min <span>→</span></button>}</>}
    {penaltis&&(r?.jogoExibido||r?.jogo)?.dinamicaHistoria?.manual&&<Resumo jogo={r.jogoExibido||r.jogo} usuario={c.usuario} mostrarParticipacao={false} separarTimes/>}
    {penaltis&&<p className="cce-info">{final?'A taça será decidida na marca. A pressão reduz a vantagem do favorito.':'Um empate no mata-mata abre uma disputa própria. A força dos dois times continua contando.'}</p>}
   </>}

   {r&&!r.penaltisPendentes&&<div className={`cce-resultado ${disputaNova&&!serieRevelada?'cce-empatou':r.jogoIda?(partidaVencida?'cce-venceu':r.empate?'cce-empatou':'cce-perdeu'):r.venceu?'cce-venceu':r.empate?'cce-empatou':'cce-perdeu'}`} role="status">

    <small>{r.jogoIda?'JOGO DE IDA · ENCERRADO':r.jogo.agregado?'JOGO DE VOLTA · ENCERRADO':'FIM DE JOGO'}</small>
    <div className="cce-placar"><Escudo estado={c.estado} nome={jogoExibido.casa} size={48}/><strong>{jogoExibido.golsCasa}<i>:</i>{jogoExibido.golsFora}</strong><Escudo estado={c.estado} nome={jogoExibido.fora} size={48}/></div>

    <h3>{disputaNova&&!serieRevelada?'DECISÃO NOS PÊNALTIS':r.jogoIda?(partidaVencida?'VITÓRIA NA IDA!':r.empate?'EMPATE NA IDA':'DERROTA NA IDA'):r.jogo.penaltis?r.venceu?(c.campeao===c.usuario?'CAMPEÃO NOS PÊNALTIS!':'PASSOU NOS PÊNALTIS!'):c.vice===c.usuario?'VICE-CAMPEÃO NOS PÊNALTIS':'ELIMINADO NOS PÊNALTIS':r.jogo.agregado?r.venceu?(c.campeao===c.usuario?'CAMPEÃO!':'CLASSIFICADO!'):c.vice===c.usuario?'VICE-CAMPEÃO':'ELIMINADO':r.venceu?c.campeao===c.usuario?'CAMPEÃO!':'VITÓRIA!':c.vice===c.usuario?'VICE-CAMPEÃO':r.empate?'EMPATE':'DERROTA'}</h3>
    {!revelando&&(!disputaNova||serieRevelada)&&r.venceu===false&&!r.empate&&!r.jogoIda&&!deveMostrarViceFinal(c,modoJogador)&&<CenarioDiamond id="r26-derrota-eliminacao"/>}
     <p>{jogoExibido.casa} · {jogoExibido.fora}{jogoExibido.prorrogacao?' · após a prorrogação':''}{r.jogo.penaltis?' · pênaltis no agregado':''}</p>
    {(modoJogador||jogoExibido.cronologia)&&(!disputaNova||serieRevelada)&&<Resumo jogo={jogoExibido} usuario={c.usuario} lances={modoJogador?r.lancesJogador:{cronologia:jogoExibido.cronologia}} mostrarParticipacao={modoJogador} penaltis={!!r.jogo.penaltis} vencedor={r.jogo.vencedor} separarTimes/>}
    {c.campeao===c.usuario&&!r.jogoIda&&!r.jogo.penaltis&&<TacaCompeticao nome={c.nome} tipo={c.tipo} size={82}/>}
    {r.seriePenaltisHistoria?<ResultadoPenaltisHistoria serie={r.seriePenaltisHistoria}/>:r.disputaPenaltis?<DisputaPenaltis disputa={r.disputaPenaltis} usuario={c.usuario} adversario={r.disputaPenaltis.adversario} onRevelar={()=>setSerieRevelada(true)}/>:r.jogo.penaltis&&<div className="cce-penalti-fim"><CenaPenaltis lado={c.etapa%2?"esquerda":"direita"} resultado venceu={r.venceu}/></div>}
    {!revelando&&(!disputaNova||serieRevelada)&&deveMostrarViceFinal(c,modoJogador)&&<CenaViceFinal key={`${c.nome}-${c.ano}-${c.etapa}`} campanha={c}/>}
    {r.jogoIda&&<p className="cce-info">A vaga ainda está em disputa. A volta terá outra tela e uma nova escolha tática.</p>}
    {r.jogo.partidas?.length===2&&<div className="cce-ida-volta" aria-label="Resultados e placar agregado">{r.jogo.partidas.map(p=><span key={p.etapa}>{p.etapa}: {p.casa} {p.golsCasa} × {p.golsFora} {p.fora}</span>)}<strong>Agregado · {r.jogo.casa} {r.jogo.golsCasa} × {r.jogo.golsFora} {r.jogo.fora}</strong></div>}


    <small>{disputaNova&&!serieRevelada?'Aguarde a cobrança.':r.jogoIda?'Primeiro jogo registrado. O confronto só será definido após a volta.':c.fase==='fim'?c.faseUsuario:'Resultado registrado. A campanha continua.'}</small>
   </div>}
   {r?.revelacao&&!r.penaltisPendentes&&<Revelacao dados={r.revelacao}/> }
   {rodadaIA&&<div className="cce-resultado"><h3>Rodada dos demais clubes</h3><p>{c.preliminarAtivaHistoria?'Pré-classificação · rodada '+c.preliminarAtivaHistoria.rodada:c.pendenteIA?.playoff?'Playoff':c.fase==='grupos'?'Fase de grupos':c.tamanho===2?'Final':c.tamanho===4?'Semifinais':c.tamanho===8?'Quartas de final':'Oitavas de final'}{c.idaIA?.length?' · Volta':''}</p><p>Os resultados serão definidos nesta data. Seu clube não joga nesta rodada.</p></div>}
   {!r&&c.fase==='fim'&&<div className="cce-resultado"><h3>Campanha encerrada</h3><p>{c.faseUsuario}</p></div>}
   {c.regulamento==='paulista-a1'&&<details className="cce-info cce-formato"><summary>Regulamento · 16 clubes · 8 rodadas</summary><p>Os oito melhores avançam às quartas; os dois últimos ficam na zona de rebaixamento. Quartas e semifinal em jogo único, com mando da melhor campanha.</p></details>}
   {signature&&modoJogador&&(!disputaNova||serieRevelada)&&<details className="cce-formato"><summary>Ver tabela e chave</summary><QuadroCompeticao campanha={c}/></details>}
   {!(signature&&modoJogador)&&!c.externaSulHistoria&&c.classificacao?.length>0&&<details className="cce-tabela"><summary>Ver classificação · {c.classificacao.find(x=>x.meuClube)?.posicao}º</summary>{c.classificacao.filter((x,i)=>c.regulamento==='paulista-a1'||i<8||x.meuClube).map(x=><div key={x.nome} className={x.meuClube?'cce-eu':''} data-zona={c.regulamento==='paulista-a1'?(x.posicao<=8?'classificado':x.posicao>=15?'rebaixamento':''):undefined}><span>{x.posicao}º</span><strong><LinkEntidade tipo={['copaMundo','continentalSelecao'].includes(c.tipo)?'selecao':'clube'} nome={x.nome}/></strong><span>{x.jogos}J</span><b>{x.pontos} pts</b></div>)}</details>}
   </div>}
   {revelando&&<div className={`cce-cinematica ${cobranca?'':'cce-partida-inteira'}`} aria-live="polite"><>{cobranca?<div className="cce-penalti-filme"><CenaPenaltis lado={c.etapa%2?"esquerda":"direita"} animar venceu={r?.venceu}/><span>DECISÃO NOS PÊNALTIS</span></div>:<SimulacaoCopa reduzirMovimento={movimentoReduzido} estado={c.estado} plano={planoAnimado} resultado={r?.escolha===planoAnimado?resultadoAnimacao:null} usuario={c.usuario}/>}</>{cobranca&&<><strong>SANGUE FRIO.</strong><small>Estratégia definida. Estas são as suas chances.</small></>}{revelacao&&<Revelacao dados={revelacao}/>}</div>}
  </div>
  {!sorteio&&((r&&!r.penaltisPendentes)||(!r&&c.fase==='fim')||rodadaIA)&&<footer className="cce-rodape"><button disabled={ocupado||revelando||disputaNova&&!serieRevelada} className="ct-primary" onClick={()=>{setSerieRevelada(false);onEscolher(chave,'continuar');}}>{rodadaIA?'Simular rodada dos demais clubes':r?.jogoIda?'Ir para jogo de volta':c.fase==='fim'?'Concluir campanha':'Continuar campanha'} <span>→</span></button></footer>}
 </JanelaTreinador>;
}
export function MarcoLiga({agenda,onContinuar,onMinimizar,temporada,ligasExternas,signature=false}){
 const marco=agenda.pausa,fim=marco.id==='fim',posicao=temporada?.posLiga||temporada?.posicao,campeao=fim&&posicao===1,jogos=temporada?.confrontos?.filter(x=>!x.folga)||[],parcial=jogos.slice(0,Math.floor(jogos.length*marco.fracao)),pontos=parcial.reduce((n,j)=>n+(j.resultado==='V'?3:j.resultado==='E'?1:0),0);
 return <JanelaTreinador titulo={`Calendário · ${marco.nome}`} onFechar={onMinimizar} classe={`cce-modal cce-marco${signature?' sig-copa':''}`}><div className="cce-corpo"><div className="cce-topo"><TacaCompeticao nome={marco.nome} tipo="liga" size={64}/><div><small>TEMPORADA {agenda.ano}</small><h2>{marco.nome}</h2><p>{marco.titulo}</p></div></div><div className="cce-linha-tempo"><i style={{width:`${Math.max(3,marco.fracao*100)}%`}}/></div><div className="cce-resultado"><Escudo nome={agenda.clube} size={70}/>{campeao&&<TacaCompeticao nome={marco.nome} tipo="liga" size={100}/>}<h3>{marco.fracao===0?'VAI COMEÇAR!':fim?campeao?'CAMPEÃO!':`${posicao||'—'}º LUGAR`:'O CAMPEONATO CONTINUA'}</h3><p>{agenda.clube}</p>{parcial.length>0&&<div aria-label="Campanha parcial"><strong>{agenda.clube}</strong><p>{parcial.length} jogos · {pontos} pontos</p><small>{parcial.filter(j=>j.resultado==='V').length}V · {parcial.filter(j=>j.resultado==='E').length}E · {parcial.filter(j=>j.resultado==='D').length}D</small></div>}<small>{fim?'Campanha nacional concluída. Confira os detalhes no resumo da temporada.':'As copas acontecem entre as rodadas da liga. Sua temporada segue na ordem do calendário.'}</small></div>{ligasExternas}</div><footer className="cce-rodape"><button className="ct-primary" onClick={onContinuar}>Continuar temporada <span>→</span></button></footer></JanelaTreinador>;
}
