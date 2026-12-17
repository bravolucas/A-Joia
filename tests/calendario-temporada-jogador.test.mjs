import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,jogarTemporada,fecharTemporada,aplicarMomento} from '../src/jogador/rapido.js';
import {atualizarFluxoCopasJogador,recuperarLigaJogador,proximoCompromissoJogador,avancarCalendarioJogador,concluirEventoJogador,etapaAgendaJogador,escolherCopaJogador} from '../src/jogador/copasJogador.js';

function temporada(clube='Flamengo',simulacaoLiga='jogo-a-jogo'){
 const c=criarJogador({nome:'Calendário do atleta',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',simulacaoLiga,codigo:'CAL-ATLETA-'+clube});
 c.clubeNome=clube;c.flags.baseEscolhida=true;
 return jogarTemporada(c,{copasInterativas:true});
}
// Desafios e seleção têm tela própria: no teste, resolvidos direto.
function resolverPausas(card){
 for(let i=0;i<20;i++){
  const p=proximoCompromissoJogador(card);
  if(p?.tipo==='momento')card=concluirEventoJogador(aplicarMomento(card,true));
  else if(p?.tipo==='selecao')card=concluirEventoJogador({...card,copa:{...card.copa,fim:true}});
  else return card;
 }
 return card;
}

test('liga do atleta entra no calendário rodada a rodada, sem resultado antecipado',()=>{
 const {card}=temporada();
 assert.ok(card.ligaPropria,'liga no calendário');
 assert.equal(card.ligaPropria.indice,0);
 assert.equal(card.ligaPropria.rodadas.length,38);
 const d=card.ligaPropria.rodadas.map(r=>r.data);assert.ok(d.every((x,i)=>!i||x>d[i-1]));
 assert.equal(card.classificacoesMundo.brasileirao,undefined,'sem tabela final pronta no início');
 assert.equal(card.titulos.some(t=>t.tipo==='liga'),false);
 assert.ok(card.calendarioCopas.vistos.includes('metade'));
});

test('pular e jogar disputam uma partida; a estratégia vai para o registro',()=>{
 let {card}=temporada();
 for(let i=0;i<8;i++){
  card=resolverPausas(card);
  const antes=(card.calendarioRecentes||[]).length,prox=proximoCompromissoJogador(card);
  card=avancarCalendarioJogador(card,prox.tipo==='liga'?{modo:'jogar',estrategia:'atacar'}:{modo:'pular'});
  assert.equal(card.calendarioRecentes.length,antes+1);
  if(prox.tipo==='liga'){assert.equal(card.calendarioRecentes[0].estrategia,'atacar');assert.equal(card.calendarioRecentes[0].rodada,prox.rodada);}
  card=JSON.parse(JSON.stringify(card));
 }
});

test('simular até uma data respeita a ordem do calendário e o mundo anda junto',()=>{
 let {card}=temporada();
 const alvo=card.ligaPropria.rodadas[12].data;
 for(let i=0;i<20&&proximoCompromissoJogador(card).data<alvo;i++)card=avancarCalendarioJogador(resolverPausas(card),{modo:'ate',data:alvo});
 const prox=proximoCompromissoJogador(card);
 assert.ok(prox.data>=alvo);
 assert.equal(card.ligaPropria.indice,12);
 const minhaLiga=card.calendarioLigasExternas.ligas.brasileirao;
 assert.ok(minhaLiga.classificacao.find(t=>t.nome==='Flamengo').jogos>=11);
 assert.ok(Object.values(card.calendarioLigasExternas.ligas).filter(l=>l.classificacao?.[0]?.jogos>0).length>5);
 assert.equal(etapaAgendaJogador(card)==='calendario',prox.tipo==='liga');
});

test('fim da liga define posição e título pela tabela jogada, e a temporada fecha',()=>{
 let {c,card}=temporada();
 for(let i=0;i<40&&card.calendarioCopas;i++)card=avancarCalendarioJogador(resolverPausas(card),{modo:'ate',data:Infinity});
 assert.equal(card.calendarioCopas,null);
 assert.ok(card.ligaPropria.concluida);
 const tabela=card.classificacoesMundo.brasileirao.classificacao;
 assert.equal(card.posLiga,tabela.findIndex(t=>t.nome==='Flamengo')+1);
 assert.equal(tabela.find(t=>t.nome==='Flamengo').jogos,38);
 assert.equal(card.titulos.some(t=>t.tipo==='liga'),card.posLiga===1);
 const f=fecharTemporada(c,card);
 assert.equal(f.c.temporadas.at(-1).posLiga,card.posLiga);
});

test('Real Madrid: última rodada precede o marco europeu e a temporada encerra',()=>{
 let {c,card}=temporada('Real Madrid');
 assert.equal(card.ligaPropria.rodadas.length,38);
 assert.equal(card.ligaPropria.rodadas.at(-1).data,5.8);
 for(let i=0;i<60&&proximoCompromissoJogador(card);i++){
  card=avancarCalendarioJogador(resolverPausas(card),{modo:'ate',data:Infinity});
  card=JSON.parse(JSON.stringify(card));
 }
 assert.equal(proximoCompromissoJogador(card),null);
 assert.equal(card.calendarioCopas,null);
 assert.equal(card.ligaPropria.concluida,true);
 const tabela=card.classificacoesMundo.espanha.classificacao;
 assert.equal(tabela.find(x=>x.nome==='Real Madrid').jogos,38);
 assert.equal(card.posLiga,tabela.findIndex(x=>x.nome==='Real Madrid')+1);
 const fechado=fecharTemporada(c,card);
 assert.equal(fechado.c.ano,c.ano+1);
 assert.equal(fecharTemporada(fechado.c,card).c.temporadas.length,fechado.c.temporadas.length);
 const legado={...card,ligaPropria:{...card.ligaPropria,indice:37,concluida:false}};
 delete legado.calendarioLigasExternas;
 const reparado=recuperarLigaJogador(legado);
 assert.equal(reparado.ligaPropria.indice,38);
 assert.equal(reparado.ligaPropria.concluida,true);
 assert.deepEqual(reparado.classificacoesMundo.espanha.classificacao,tabela);
 assert.equal(recuperarLigaJogador(reparado),reparado);
});

test('save europeu legado: calendário é reaberto na etapa correta e o fechamento incompleto é recusado',()=>{
 const c={ano:2027,temporadas:[]};
 const clube='Real Madrid',liga='espanha';
 const card={ano:2027,clube,ligaPropria:{liga,nome:'La Liga',indice:0,rodadas:[{rodada:38,data:5.800000000000001,adversario:'Barcelona'}]},calendarioCopas:{ano:2027,clube,pausa:{tipo:'liga',id:'fim'},dataAtual:5.8},titulos:[],destaques:[]};
 assert.equal(proximoCompromissoJogador(card).tipo,'liga');
 const recuperado=atualizarFluxoCopasJogador({c,card,etapa:'calendarioLiga',auto:false});
 assert.equal(recuperado.etapa,'calendario');
 const incompleto={...card,calendarioCopas:null};
 assert.equal(avancarCalendarioJogador(incompleto,{modo:'ate',data:Infinity}),incompleto);
 assert.throws(()=>fecharTemporada(c,incompleto),/resultados pendentes/);
});

test('último compromisso do Real Madrid é preservado ao recarregar antes da rodada 38',()=>{
 let {c,card}=temporada('Real Madrid');
 const alvo=card.ligaPropria.rodadas.at(-1).data;
 for(let i=0;i<40&&card.ligaPropria.indice<37;i++)card=avancarCalendarioJogador(resolverPausas(card),{modo:'ate',data:alvo});
 assert.equal(card.ligaPropria.indice,37);
 card=JSON.parse(JSON.stringify(card));
 const anterior=card.calendarioLigasExternas.ligas.espanha.classificacao.find(t=>t.nome==='Real Madrid');
 assert.equal(anterior.jogos,37);
 for(let i=0;i<60&&proximoCompromissoJogador(card);i++)card=avancarCalendarioJogador(resolverPausas(card),{modo:'ate',data:Infinity});
 assert.equal(card.ligaPropria.concluida,true);
 assert.equal(card.classificacoesMundo.espanha.classificacao.find(t=>t.nome==='Real Madrid').jogos,38);
 assert.equal(fecharTemporada(c,card).c.temporadas.length,1);
});

test('principais jogos: calendário do atleta avança apenas rodadas comuns e preserva copas e jogos importantes',()=>{
 let {c,card}=temporada('Real Madrid','principais');
 assert.equal(c.simulacaoLiga,'principais');assert.equal(card.ligaPropria.simulacaoLiga,'principais');
 let automaticas=0,importantes=0,copas=0;
 for(let i=0;i<250&&proximoCompromissoJogador(card);i++){
  card=resolverPausas(card);const p=proximoCompromissoJogador(card);if(!p)break;
  const indice=card.ligaPropria.indice;
  const novo=avancarCalendarioJogador(card,{modo:'principais'});
  if(p.tipo==='liga'&&p.automatica){
   assert.ok(novo.ligaPropria.indice>indice);automaticas+=novo.ligaPropria.indice-indice;
   const proximo=proximoCompromissoJogador(novo);assert.ok(!proximo||proximo.tipo!=='liga'||!proximo.automatica);
   card=novo;
  }else{
   assert.equal(novo.ligaPropria.indice,indice);
   if(p.tipo==='liga'){assert.ok(p.motivoImportancia);importantes++;}
   if(p.tipo==='copa'){copas++;assert.equal(proximoCompromissoJogador(novo)?.chave,p.chave);}
   card=p.tipo==='liga'?avancarCalendarioJogador(novo,{modo:'jogar',estrategia:'manter'}):p.tipo==='marco'?concluirEventoJogador(novo):escolherCopaJogador(novo,p.chave,p.decisao?(p.decisao.penaltis?'canto':'controlar'):'continuar');
  }
  if(i===7)card=JSON.parse(JSON.stringify(card));
 }
 assert.ok(automaticas>0&&importantes>0&&copas>0);
 assert.equal(card.ligaPropria.indice,38);assert.equal(card.ligaPropria.concluida,true);
 assert.equal(card.classificacoesMundo.espanha.classificacao.find(t=>t.nome==='Real Madrid').jogos,38);
 assert.equal(automaticas+importantes,38);
 assert.equal(fecharTemporada(c,card).c.ano,c.ano+1);
});

test('save existente troca ritmo sem alterar partidas registradas',()=>{
 let {card}=temporada();
 const original=JSON.parse(JSON.stringify(card));
 const novo=avancarCalendarioJogador(card,{modo:'ritmoLiga',ritmo:'principais'});
 assert.equal(novo.ligaPropria.simulacaoLiga,'principais');
 assert.equal(novo.ligaPropria.indice,original.ligaPropria.indice);
 assert.deepEqual(novo.calendarioRecentes,original.calendarioRecentes);
 const volta=avancarCalendarioJogador(JSON.parse(JSON.stringify(novo)),{modo:'ritmoLiga',ritmo:'jogo-a-jogo'});
 assert.equal(volta.ligaPropria.simulacaoLiga,'jogo-a-jogo');assert.equal(volta.ligaPropria.indice,original.ligaPropria.indice);
});

test('agenda europeia residual concluída retorna ao fechamento sem refazer a liga',()=>{
 const c={ano:2027,temporadas:[]};
 const card={ano:2027,clube:'Real Madrid',titulos:[],ligaPropria:{liga:'espanha',indice:38,rodadas:[],concluida:true},
  calendarioCopas:{ano:2027,clube:'Real Madrid',indice:-1,pausa:null,campeonatos:[],concluidas:[],eventos:[{id:'fim',tipo:'liga',data:5.8}],vistos:['fim'],dataAtual:5.8}};
 const estado=atualizarFluxoCopasJogador({c,card,etapa:'calendario',auto:false});
 assert.equal(estado.etapa,'retomarTemporada');
 assert.equal(estado.card.calendarioCopas,null);
 assert.deepEqual(estado.card.ligaPropria,card.ligaPropria);
 assert.deepEqual(estado.card.titulos,card.titulos);
 assert.equal(avancarCalendarioJogador(card,{modo:'ate',data:Infinity}).calendarioCopas,null);
 assert.equal(card.calendarioCopas.indice,-1);
});
test('agenda residual com evento não visto recupera a próxima pausa e não encerra antes da hora',()=>{
 const c={ano:2027,temporadas:[]};
 const card={ano:2027,clube:'Real Madrid',titulos:[],ligaPropria:{liga:'espanha',indice:38,rodadas:[],concluida:true},
  calendarioCopas:{ano:2027,clube:'Real Madrid',indice:-1,pausa:null,campeonatos:[],concluidas:[],eventos:[{id:'fim',tipo:'liga',data:5.8}],vistos:[],dataAtual:5.8}};
 const estado=atualizarFluxoCopasJogador({c,card,etapa:'calendario',auto:false});
 assert.equal(estado.etapa,'calendarioLiga');
 assert.equal(estado.card.calendarioCopas.pausa.id,'fim');
 assert.equal(proximoCompromissoJogador(estado.card).tipo,'marco');
 assert.equal(concluirEventoJogador(estado.card).calendarioCopas,null);
});
