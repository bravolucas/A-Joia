import {multiplicadorAutoriaHistoria} from '../simulacao/atributosAutoriaHistoria.js';
import {placarCampoHistoria} from '../simulacao/regrasPartidaHistoria.js';
import {vagaEmMinutoHistoria,fichaGoleirosHistoria} from '../simulacao/papeisPartidaHistoria.js';
import {participacaoPartidaHistoria} from './participacaoPartidaHistoria.js';
import {completarDetalhesLances} from '../simulacao/lancesMundo.js';
import {geradorTecnico} from './momentosTecnico.js';
import {setorJogador} from '../simulacao/forcaEquipe.js';

// Usa somente atletas em campo no minuto do lance. A atribuição individual
// tem sorteio próprio e não altera o placar nem a sequência da temporada.
export function atribuirAutoriaHistoria(jogo) {
 const folha=jogo.escalacao;
 const lado=folha?.clube===jogo.casa?0:folha?.clube===jogo.fora?1:null;
 if(lado===null||!Array.isArray(jogo.cronologia))return jogo;
 if(jogo.dinamicaHistoria?.encerramento?.antesDoInicio)return {...jogo,participantesHistoria:[],lancesAtletas:[null,null]};
 const titulares=[...new Map((folha.titulares||[]).filter(x=>x.jogador?.id!=null)
  .map(x=>[String(x.jogador.id),{...x.jogador,id:String(x.jogador.id),vaga:x.vaga}])).values()];
 const {participantes,substituicoes}=participacaoPartidaHistoria(jogo,titulares);
 const campo=participantes.filter(p=>setorJogador({posicao:p.vaga})!=='GOL'&&(folha.emergenciaPosicionalHistoria||p.posicao!=='GOL'));
 if(!titulares.length)return jogo;
 const rng=geradorTecnico(`autoria-historia-v1|${jogo.partidaId}`);
 const escolher=(lista,pesos,assistencia=false)=>{
  const peso=p=>(pesos[setorJogador({posicao:p.vaga})]||1)*Math.max(1,((folha.emergenciaPosicionalHistoria?p.ovrEfetivoHistoria:undefined)??p.ovr??50)-30)*multiplicadorAutoriaHistoria(p,assistencia);
  let n=rng()*lista.reduce((s,p)=>s+peso(p),0);
  return lista.find(p=>(n-=peso(p))<0)||lista.at(-1);
 };
 const identidade=p=>({id:p.id,nome:p.nome});
 const gols=[];
 const cronologia=jogo.cronologia.map(e=>{
  if(!['gol','chute'].includes(e.tipo)||e.time!==folha.clube)return e;
  const ativos=campo.filter(p=>e.minuto>=p.inicio&&e.minuto<=p.fim&&vagaEmMinutoHistoria(p,e.minuto)!=='GOL');
  if(!ativos.length)return e;
  const autor=escolher(ativos,{ATA:7,MEI:3,DEF:1});
  const parceiros=ativos.filter(p=>p.id!==autor.id);
  const assistencia=e.tipo==='gol'&&parceiros.length&&rng()<.72?escolher(parceiros,{ATA:3,MEI:6,DEF:2},true):null;
  if(e.tipo==='gol')gols.push([autor.id,assistencia?.id??null,e.minuto]);
  return {...e,autor:identidade(autor),assistencia:assistencia?identidade(assistencia):null};
 });
 const lancesAtletas=[...(jogo.lancesAtletas||[null,null])];
 // Sem jogador de linha, preserve a ausência de autoria dos saves anteriores.
 if(!campo.length&&!Array.isArray(jogo.finalizacoes))return jogo;
 const ficha={ids:participantes.map(p=>p.id),gols,goleiro:null};
 if(Array.isArray(jogo.finalizacoes)){
  const campo=placarCampoHistoria(jogo);
  const sofridos=lado===0?campo.golsFora:campo.golsCasa,marcados=lado===0?campo.golsCasa:campo.golsFora;
  const goleiros=fichaGoleirosHistoria(participantes,jogo.finalizacoes,folha.clube,jogo.prorrogacao?120:90);
  if(goleiros.length){ficha.goleiros=goleiros;if(goleiros.length===1)ficha.goleiro=goleiros[0].slice(0,3);}
  completarDetalhesLances(ficha,null,marcados,sofridos,geradorTecnico(`notas-historia-v1|${jogo.partidaId}`));
  ficha.minutos=participantes.map(p=>p.fim-p.inicio+1);
 }
 if(jogo.dinamicaHistoria){
  const eventos=jogo.dinamicaHistoria.disciplina.filter(e=>e.time===folha.clube&&e.atleta);
  ficha.cartoes={amarelos:eventos.filter(e=>e.tipo==='amarelo').map(e=>e.atleta.id),vermelhos:eventos.filter(e=>e.tipo==='vermelho').map(e=>e.atleta.id)};
 }
 lancesAtletas[lado]=ficha;
 const eventos=[...cronologia,...substituicoes].sort((a,b)=>a.minuto-b.minuto||(a.tipo==='substituicao'?-1:b.tipo==='substituicao'?1:0));
 let golsCasa=0,golsFora=0;
 const completa=eventos.map(e=>{if(e.tipo==='gol'){if(e.lado==='casa')golsCasa++;else golsFora++;}return {...e,golsCasa,golsFora};});
 return {...jogo,cronologia:completa,lancesAtletas,...(Array.isArray(jogo.finalizacoes)?{participantesHistoria:participantes.map(({id,nome,vaga,inicio,fim,titular,expulso,lesionado,goleiroDesde})=>({id,nome,vaga,inicio,fim,titular,...(expulso?{expulso:true}:{}),...(lesionado?{lesionado:true}:{}),...(Number.isInteger(goleiroDesde)?{goleiroDesde}:{})})),substituicoes}: {})};
}

// Resultados do calendário e registros do técnico representam a mesma partida.
// O registro persistido tem prioridade, sem duplicar partidas na temporada.
export function jogosLigaComRegistrosHistoria(jogos=[],confrontos=[]) {
 const chave=j=>JSON.stringify([j.rodada,j.casa,j.fora]);
 const mapa=new Map(jogos.map(j=>[chave(j),j]));
 confrontos.forEach((c,i)=>{
  if(!c.registroPartida?.partidaId)return;
  const j={...c.registroPartida,rodada:c.rodada??i+1};
  const anterior=mapa.get(chave(j));
  if(anterior&&(anterior.golsCasa!==j.golsCasa||anterior.golsFora!==j.golsFora))return;
  mapa.set(chave(j),{...anterior,...j});
 });
 return [...mapa.values()];
}
