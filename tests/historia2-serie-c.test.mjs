import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,jogarTemporada,fecharTemporada,abrirJanelaH8,decidirJanelaH8,aplicarMomento,resolverCopaAuto,ovrDe} from '../src/jogador/rapido.js';
import {avancarCalendarioJogador,proximoCompromissoJogador,concluirEventoJogador,dadosCalendarioJogador} from '../src/jogador/copasJogador.js';
import {CLUBES} from '../src/dados/data.js';
import {regulamentoSerieC,ordemFinalSerieC} from '../src/simulacao/serieC.js';
import {provaTituloSerieCHistoria} from '../src/simulacao/provaTituloSerieCHistoria.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';

const FLAGS={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1,motorMercado:1};
const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));
const daC=CLUBES.filter(x=>x.liga==='serieC').sort((a,b)=>b.forca-a.forca),daD=CLUBES.filter(x=>x.liga==='serieD');

function atleta(codigo,ano,clube){
 const c=criarJogador({nome:'Atleta C',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo,simulacaoLiga:'jogo-a-jogo',ritmo:'normal'});
 c.museuId='serie-c-'+codigo;c.clubeNome=clube;c.primeiroClube=clube;c.flags.baseEscolhida=true;c.historia2={...FLAGS};
 // O cenário parte do elenco de 2026, antes dos acessos reais de 2027.
 // A carreira gerada hoje já traz Ferroviária e Santa Cruz na B.
 c.ano=ano;c.anoInicio=ano;
 delete c.vagasInternacionaisAno;delete c.vagasInternacionaisClubes;
 delete c.mundo.ajusteInicial2027;
 const origem=new Map(CLUBES.map(x=>[x.nome,x.liga]));
 for(const p of c.mundo.jogadores)p.liga=origem.get(p.clubeNome)??p.liga;
 // Expansão do regulamento: 24 clubes em 2027 e 28 em 2028.
 c.ligas={...Object.fromEntries(daD.slice(0,regulamentoSerieC(ano).participantes-daC.length).map(x=>[x.nome,'serieC']))};
 return c;
}
/** Percorre a temporada; `passo` observa o card depois de cada avanço. */
function percorrer(c,card,{passo=()=>{},janela=()=>({acao:'recusar'})}={}){
 for(let i=0;i<900&&proximoCompromissoJogador(card);i++){
  const p=proximoCompromissoJogador(card);
  if(p.tipo==='momento')card=concluirEventoJogador(aplicarMomento(card,true));
  else if(p.tipo==='selecao')card=concluirEventoJogador(resolverCopaAuto(c,card));
  else if(p.tipo==='janela'){const k=abrirJanelaH8(c,card);({c,card}=decidirJanelaH8(c,k,janela(c,k)));}
  else card=avancarCalendarioJogador(card,{modo:'pular'});
  passo(card,p);
 }
 assert.equal(proximoCompromissoJogador(card),null,'calendário terminou');
 return {c,card};
}
function temporada(codigo,ano,clube,opcoes){
 const inicio=jogarTemporada(atleta(codigo,ano,clube),{copasInterativas:true,prepararCard});
 // Força do clube fixada no calendário: garante o desfecho sem depender do sorteio.
 if(opcoes?.nivel)inicio.card.calendarioLigasExternas.equipes=inicio.card.calendarioLigasExternas.equipes.map(x=>x.nome===clube?{...x,elenco:opcoes.nivel,ataque:opcoes.nivel,defesa:opcoes.nivel}:x);
 const r=percorrer(inicio.c,inicio.card,opcoes);
 return {...r,inicial:inicio.card,fechado:fecharTemporada(r.c,r.card)};
}

for(const ano of [2026,2027,2028])test(`Série C ${ano}: fases, título, colocação e fichas conciliadas`,{timeout:900000},()=>{
 const regras=regulamentoSerieC(ano),vistos=new Set();
 for(const [i,nivel] of [99,undefined,10].entries()){
  const clube=daC[i].nome,{inicial,fechado}=temporada(`SC-${ano}-${i}`,ano,clube,{nivel});
  assert.equal(inicial.ligaPropria.rodadas.length,regras.rodadas,'só a primeira fase é conhecida no início');
  const card=fechado.card,ed=card.classificacoesMundo.serieC.edicaoSerieC,l=card.ligaPropria;
  assert.ok(provaTituloSerieCHistoria(ed),'final comprovada pelos placares');
  const chave=ed.quadrangulares.find(g=>g.classificacao.some(x=>x.nome===clube)),finalista=[ed.campeao,ed.vice].includes(clube);
  vistos.add(finalista?'final':chave?'quadrangular':'fora');
  assert.equal(l.rodadas.length,regras.rodadas+(chave?6:0)+(finalista?2:0));
  assert.ok(l.rodadas.every((r,k)=>!k||r.rodada===l.rodadas[k-1].rodada+1&&r.data>l.rodadas[k-1].data));
  assert.equal(ed.quadrangulares.flatMap(g=>g.classificacao).length,8);
  assert.ok(ed.quadrangulares.every(g=>g.classificacao.every(x=>x.jogos===6)));
  assert.ok(ed.primeiraFase.grupos.every(g=>g.classificacao.every(x=>x.jogos===regras.rodadas)));
  const ordem=ordemFinalSerieC(ed);
  assert.equal(new Set(ordem).size,regras.participantes);
  assert.deepEqual(new Set(ordem.slice(0,4)),new Set(ed.promovidos));
  assert.deepEqual(new Set(ordem.slice(-regras.descenso)),new Set(ed.rebaixados));
  assert.equal(card.posLiga,ordem.indexOf(clube)+1);assert.equal(card.vencedorLiga,ed.campeao);
  assert.equal(card.campeaoLiga,ed.campeao===clube);
  assert.equal(card.titulos.filter(t=>t.nome===card.ligaNome).length,ed.campeao===clube?1:0);
  assert.equal(!!card.acesso,ed.promovidos.includes(clube),'acesso segue os quadrangulares');
  assert.equal(!!card.rebaixado,ed.rebaixados.includes(clube));
  assert.deepEqual(card.conciliacaoEstatisticasH6.problemas,[]);
  assert.equal(card.conciliacaoEstatisticasH6.aplicado,true);
  assert.equal(card.porCompeticao.find(x=>x.nome===card.ligaNome).partidas,l.rodadas.length);
  const arquivo=fechado.c.universo.edicoes.find(e=>e.ano===ano&&e.serieC),n=regras.participantes;
  // Cada partida arquivada uma única vez: fase regular + 24 dos quadrangulares + 2 da final.
  assert.equal(arquivo.jogos.partidas.length,(ano===2028?2*14*13:n*(n-1)/2)+24+2);assert.equal(arquivo.campeao,ed.campeao);
 }
 assert.ok(vistos.has('final')&&vistos.has('fora'),'a amostra cobre finalista e eliminado: '+[...vistos]);
});

test('Série C: retomar o save em cada rodada produz a mesma temporada',{timeout:600000},()=>{
 const c=atleta('SC-SAVE',2026,daC[0].nome),{c:a,card}=jogarTemporada(c,{copasInterativas:true,prepararCard});
 const direto=percorrer(a,card).card;
 let k=card;
 for(let i=0;i<900&&proximoCompromissoJogador(k);i++){
  k=structuredClone(k);const p=proximoCompromissoJogador(k);
  k=p.tipo==='momento'?concluirEventoJogador(aplicarMomento(k,true)):p.tipo==='selecao'?concluirEventoJogador(resolverCopaAuto(a,k))
   :p.tipo==='janela'?decidirJanelaH8(a,abrirJanelaH8(a,k),{acao:'recusar'}).card:avancarCalendarioJogador(k,{modo:'pular'});
 }
 assert.deepEqual(k.classificacoesMundo.serieC,direto.classificacoesMundo.serieC);
 assert.deepEqual(k.ligaPropria,direto.ligaPropria);
});

test('Série C: a tela mostra a fase, o total e a tabela certos',{timeout:600000},()=>{
 let quadrangular=0,final=0;
 for(let i=0;i<6&&!(quadrangular&&final);i++)temporada(`SC-TELA-${i}`,2026,daC[0].nome,{nivel:99,passo:k=>{
  const p=proximoCompromissoJogador(k),d=dadosCalendarioJogador(k);
  if(p?.tipo!=='liga')return;
  if(p.rodada<=19){assert.equal(p.fase,undefined);assert.equal(p.total,19);assert.equal(d.totalJogos,19);assert.equal(d.tabela.length,20);return;}
  if(p.rodada>20&&p.rodada<=25){quadrangular++;assert.match(p.fase,/^Quadrangular de acesso · jogo [2-6] de 6$/);assert.equal(d.tabela.length,4);assert.equal(d.totalJogos,6);assert.ok(d.tabela.some(x=>x.meuClube));}
  if(p.rodada>25){final++;assert.match(p.fase,/^Final da Série C · (ida|volta)$/);}
 }});
 assert.ok(quadrangular,'alguma temporada passou pelo quadrangular');assert.ok(final,'alguma temporada chegou à final');
});

test('H8: transferência entre clubes da Série C no meio do ano concilia os dois trechos',{timeout:600000},()=>{
 let feita=null;
 for(let i=0;i<10&&!feita;i++){
  const r=temporada(`SC-H8-${i}`,2026,daC[4].nome,{janela:(c,k)=>{const o=k.janelaH8.ofertas.find(x=>x.modo==='imediata');return o?{acao:'aceitar',clube:o.clube}:{acao:'recusar'};}});
  if(r.fechado.card.trechosH8?.length)feita=r.fechado.card;
 }
 assert.ok(feita,'houve transferência imediata saindo da Série C');
 assert.deepEqual(feita.conciliacaoEstatisticasH6.problemas,[]);
 assert.ok(provaTituloSerieCHistoria(feita.classificacoesMundo.serieC.edicaoSerieC),'a Série C terminou mesmo sem o atleta');
});
