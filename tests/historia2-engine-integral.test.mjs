import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,jogarTemporada,fecharTemporada,aplicarMomento,resolverCopaAuto,ovrDe} from '../src/jogador/rapido.js';
import {avancarCalendarioJogador,concluirEventoJogador,proximoCompromissoJogador} from '../src/jogador/copasJogador.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';
import {calcularVagasRapidas} from '../src/competicoes/regrasCopasRapidas.js';
import {terceirosLibertadores} from '../src/competicoes/repescagensPersistentes.js';
import {projetarPosicionalTemporadaH14} from '../src/jogador/historia2/historicoPosicional.js';

// Este teste reproduz a inicialização antecipada do modo engine na interface.
for(const caso of ['ATA','GOL','ZAG','MC','LD','PE','SUL']) test(`H16 engine integral: ${caso}, fechamento e histórico`,{timeout:240000},()=>{
 const posicao=caso==='SUL'?'ATA':caso;
 const atleta=criarJogador({nome:'Auditoria Integral',nac:'BRA',posicao,origem:'base',personalidade:'ascensao',codigo:'H16-ENGINE-INTEGRAL-'+caso,simulacaoLiga:'jogo-a-jogo',ritmo:'normal'});
 atleta.museuId='h16-engine-integral-'+caso;atleta.clubeNome='Flamengo';atleta.primeiroClube='Flamengo';atleta.flags.baseEscolhida=true;
 atleta.historia2={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1};
 if(caso==='SUL'){
  atleta.vagasInternacionaisAno=atleta.ano;
  atleta.vagasInternacionaisClubes={...calcularVagasRapidas({ano:atleta.ano-1}),Flamengo:{ano:atleta.ano,competicao:'sulamericana',entrada:'principal'}};
 }
 const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));
 const r=jogarTemporada(atleta,{copasInterativas:true,prepararCard});
 const c=r.c;
 let card=r.card;
 const externa=caso==='SUL'?card.torneiosMundo?.find(t=>t.nome==='Libertadores'):null;
 if(caso==='SUL'){assert.ok(externa?.campeao,'edição externa deve sobreviver à inicialização do H6');assert.equal(terceirosLibertadores(externa,card.ano).length,8);}
 const perfil=card.livroH6?.perfilProducao;
 assert.equal(perfil?.modo,'ativo');
 for(const k of ['avaliacao','posicional','copasAutomaticas','playoffs','prorrogacao'])assert.equal(perfil[k],1,k);
 assert.ok(card.evolucaoH4);
 for(let i=0;i<60&&proximoCompromissoJogador(card);i++){
  const prox=proximoCompromissoJogador(card);
  if(prox.tipo==='momento')card=concluirEventoJogador(aplicarMomento(card,true));
  else if(prox.tipo==='selecao'){card=resolverCopaAuto(c,card);assert.ok(card.copa?.fim);card=concluirEventoJogador(card);}
  else card=avancarCalendarioJogador(card,{modo:'ate',data:Infinity});
  card=JSON.parse(JSON.stringify(card));
 }
 assert.equal(proximoCompromissoJogador(card),null);
 assert.equal(card.calendarioCopas,null);assert.equal(card.ligaPropria.concluida,true);
 const h=card.livroH6,ps=h.partidas;
 assert.equal(h.conflito??false,false);
 assert.equal(new Set(ps.map(p=>p.id)).size,ps.length);
 const liga=ps.filter(p=>p.competicao==='liga');
 assert.equal(liga.length,card.ligaPropria.rodadas.length);
 assert.ok(liga.every(p=>p.ficha));
 assert.ok(liga.some(p=>p.ficha.jogou));
 for(const p of ps){
  if(!p.ficha)continue;
  const f=p.ficha,pro=p.casa===card.clube?p.golsCasa:p.golsFora;
  assert.ok(f.minutos>=0&&f.minutos<=p.duracao,p.id);
  assert.equal(f.jogou,f.minutos>0,p.id);
  assert.ok(f.gols+f.assistencias<=pro,p.id);
  if(!f.jogou)assert.equal(f.gols+f.assistencias,0,p.id);
  if(f.jogou&&p.competicao==='liga'){
   assert.ok(f.posicional,p.id);
   assert.ok(f.posicional.simulado.passesCertos<=f.posicional.simulado.passesTentados,p.id);
   if(f.minutos>=15)assert.equal(f.origemNota,'participacao-h6-v1',p.id);
  }
 }
 const f=fecharTemporada(c,card),a=f.card.conciliacaoEstatisticasH6;
 assert.equal(f.c.temporadas.length,1);
 if(caso==='SUL'){
  const sul=f.card.torneios.find(t=>t.nome==='Copa Sul-Americana');
  assert.ok(sul?.campeao);
  assert.notEqual(sul.campeao,externa.campeao);
  assert.deepEqual(new Set(sul.classificadosRepescagem),new Set(terceirosLibertadores(externa,card.ano)));
  const libArquivada=f.c.universo.edicoes.filter(t=>t.ano===card.ano&&t.nome==='Libertadores');
  assert.equal(libArquivada.length,1);assert.equal(libArquivada[0].campeao,externa.campeao);
 }
 assert.ok(a,'auditoria H6 obrigatória');
 console.log('H16 ENGINE INTEGRAL',JSON.stringify({aplicado:a.aplicado,problemas:a.problemas,partidas:ps.length,fichas:ps.filter(p=>p.ficha).length,totais:a.totais}));
 // Gate estrito: fallback não equivale à homologação do motor ativo.
 assert.equal(a.aplicado,true,JSON.stringify(a.problemas));
 for(const k of ['jogos','gols','assist','minutos'])assert.equal(f.card[k],a.totais[k],k);
 const historico=projetarPosicionalTemporadaH14(f.card,c.museuId);
 assert.ok(historico?.temporadaCompleta,'histórico posicional deve reconciliar a temporada integral');
 assert.ok(historico.fichasSimuladas>0);
 const rec=JSON.parse(JSON.stringify(f.c)),repetido=fecharTemporada(rec,card);
 assert.equal(repetido.c,rec);assert.equal(repetido.c.temporadas.length,1);
 assert.deepEqual(projetarPosicionalTemporadaH14(repetido.card,c.museuId),historico);
});
