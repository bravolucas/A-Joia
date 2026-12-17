import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,jogarTemporada,fecharTemporada,aplicarMomento,resolverCopaAuto} from '../src/jogador/rapido.js';
import {avancarCalendarioJogador,concluirEventoJogador,proximoCompromissoJogador} from '../src/jogador/copasJogador.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH,projetarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {coberturaCopasH6} from '../src/jogador/historia2/coberturaCopas.js';
test('H16 temporada interativa completa de clube, com piloto e reaberturas',{timeout:240000},()=>{
 const atleta=criarJogador({nome:'Auditoria Temporada',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'H16-CAL-COMPLETO',simulacaoLiga:'jogo-a-jogo',ritmo:'normal'});
 atleta.museuId='h16-completo';atleta.clubeNome='Flamengo';atleta.primeiroClube='Flamengo';atleta.flags.baseEscolhida=true;
 const {c,card:inicial}=jogarTemporada(atleta,{copasInterativas:true});
 let card=iniciarCicloH(c,iniciarLivroH6(c,inicial,{optIn:true}));
 assert.ok(card.baseH4);
 for(let i=0;i<60&&proximoCompromissoJogador(card);i++){
  const prox=proximoCompromissoJogador(card);
  if(prox.tipo==='momento')card=concluirEventoJogador(aplicarMomento(card,true));
  else if(prox.tipo==='selecao'){
   // Usa resolvedor existente; a seleção ainda não alimenta o livro de clube.
   card=resolverCopaAuto(c,card);
   assert.ok(card.copa?.fim,'resolver seleção antes de avançar');
   card=concluirEventoJogador(card);
  }else card=avancarCalendarioJogador(card,{modo:'ate',data:Infinity});
  card=JSON.parse(JSON.stringify(card));
 }
 assert.equal(proximoCompromissoJogador(card),null);assert.equal(card.calendarioCopas,null);assert.equal(card.ligaPropria.concluida,true);
 const liga=card.livroH6.partidas.filter(p=>p.competicao==='liga');
 assert.equal(liga.length,card.ligaPropria.rodadas.length);
 assert.equal(new Set(liga.map(p=>p.id)).size,liga.length);
 assert.equal(card.livroH6.conflito??false,false);
 const ciclo=projetarCicloH(card);assert.ok(ciclo.projecao.mesesObservados>0);
 assert.ok(ciclo.janelas.every(j=>j.estado!=='aberta'&&j.estado!=='registro-ausente'));
 const copas=coberturaCopasH6(card);assert.ok(copas.copas.length>0);
 console.log('H16 COBERTURA',JSON.stringify(copas));
 const f=fecharTemporada(c,card);assert.equal(f.c.temporadas.length,1);
 assert.equal(f.card.resumoCicloH.aplicado,false);assert.equal(f.card.resumoCicloH.ovrAnualReal,f.card.ovrDepois);
 const reaberto=JSON.parse(JSON.stringify(f.c));
 assert.equal(fecharTemporada(reaberto,card).c,reaberto);
});

test('H16 engine: temporada integral aplica conciliação H4 uma única vez',{timeout:240000},async()=>{
 const {prepararEscalacaoH}=await import('../src/jogador/historia2/escalacaoLiga.js');
 const {iniciarEvolucaoH4,nivelMensalH4}=await import('../src/jogador/historia2/evolucaoEfetiva.js');
 const {ovrDe}=await import('../src/jogador/rapido.js');
 const atleta=criarJogador({nome:'Auditoria Engine',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'H16-ENGINE-H4',simulacaoLiga:'jogo-a-jogo',ritmo:'normal'});
 atleta.museuId='h16-engine-h4';atleta.clubeNome='Flamengo';atleta.primeiroClube='Flamengo';atleta.flags.baseEscolhida=true;
 atleta.historia2={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorEstatisticas:1};
 const {c,card:inicial}=jogarTemporada(atleta,{copasInterativas:true});
 let card=iniciarEvolucaoH4(c,prepararEscalacaoH(c,iniciarCicloH(c,iniciarLivroH6(c,inicial,{optIn:true})),ovrDe(c)));
 assert.ok(card.evolucaoH4);
 const attrsAntes=JSON.stringify(c.attrs);
 for(let i=0;i<60&&proximoCompromissoJogador(card);i++){
  const prox=proximoCompromissoJogador(card);
  if(prox.tipo==='momento')card=concluirEventoJogador(aplicarMomento(card,true));
  else if(prox.tipo==='selecao'){
   card=resolverCopaAuto(c,card);
   assert.ok(card.copa?.fim);
   card=concluirEventoJogador(card);
  }else card=avancarCalendarioJogador(card,{modo:'ate',data:Infinity});
  card=JSON.parse(JSON.stringify(card));
 }
 assert.equal(proximoCompromissoJogador(card),null);assert.equal(card.ligaPropria.concluida,true);
 assert.equal(JSON.stringify(c.attrs),attrsAntes);
 const nivel=nivelMensalH4(card);assert.ok(nivel&&nivel.meses>0);
 const f=fecharTemporada(c,card);assert.ok(f.card.conciliacaoH4?.aplicado);
 assert.equal(f.card.conciliacaoH4.meses,nivel.meses);
 assert.equal(f.card.resumoCicloH.aplicado,true);
 const a=f.card.conciliacaoEstatisticasH6;assert.ok(a);
 if(a.aplicado){for(const k of ['jogos','gols','assist','minutos'])assert.equal(f.card[k],a.totais[k]);assert.equal(f.card.porCompeticao.reduce((n,p)=>n+p.jogos,0),f.card.jogos);}
 else{assert.ok(a.problemas.length);assert.equal(f.card.jogos,a.legado.jogos);}
 console.log('H16 estatísticas',JSON.stringify({aplicado:a.aplicado,problemas:a.problemas,totais:a.totais,legado:a.legado}));
 assert.equal(f.card.resumoCicloH.ovrAnualReal,f.card.ovrDepois);
 const rec=JSON.parse(JSON.stringify(f.c)),repetido=fecharTemporada(rec,card);
 assert.equal(repetido.c,rec);assert.equal(repetido.c.temporadas.length,1);
 assert.deepEqual(repetido.card.conciliacaoH4,f.card.conciliacaoH4);
});
