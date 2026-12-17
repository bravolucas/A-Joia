import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,jogarTemporada,fecharTemporada,aplicarMomento,resolverCopaAuto,ovrDe,transferir,aposentar,carregarRapido} from '../src/jogador/rapido.js';
import {avancarCalendarioJogador,concluirEventoJogador,proximoCompromissoJogador} from '../src/jogador/copasJogador.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';
import {projetarHistoricoH14,congelarLegadoH15,consultarLegadoH15} from '../src/jogador/historia2/historicoLegado.js';
import {iniciarCarreiraTecnico} from '../src/treinador/tecnico.js';
import {idContinental} from '../src/competicoes/regrasCopasRapidas.js';
import {SAVE_HISTORIA} from '../src/simulacao/chavesCarreira.js';

const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));
const copiar=x=>JSON.parse(JSON.stringify(x));
// Exercita a normalização real de abertura, usando armazenamento local em memória.
// Não equivale a IndexedDB nem a uma carreira natural completa.
function reabrir(c,card,etapa){
 const anterior=globalThis.localStorage,raw=JSON.stringify({v:1,c,card,etapa});
 globalThis.localStorage={getItem:k=>k===SAVE_HISTORIA?raw:null,setItem:()=>{throw Error('leitura não deve gravar');}};
 try{const s=carregarRapido(SAVE_HISTORIA);assert.ok(s,'save deve abrir');return s;}
 finally{if(anterior===undefined)delete globalThis.localStorage;else globalThis.localStorage=anterior;}
}
const ids=['libertadores','sulamericana','champions','europa','conference'];
function campeoes(c,ano){
 const ts=ids.map(id=>{
  const es=c.universo.edicoes.filter(t=>t.ano===ano&&idContinental(t.nome)===id);
  const hs=c.historiaFutebol.titulos.filter(t=>t.ano===ano&&idContinental(t.nome)===id);
  assert.equal(es.length,1,id);assert.equal(hs.length,1,id);
  assert.equal(hs[0].clube,es[0].campeao,id);assert.ok(es[0].campeao,id);
  return es[0].campeao;
 });
 assert.notEqual(ts[0],ts[1]);assert.equal(new Set(ts.slice(2)).size,3);
 return ts;
}
for(const caso of [{posicao:'ATA',clubes:['Flamengo','Flamengo','Porto']},{posicao:'GOL',clubes:['Benfica','Benfica','Flamengo']}])test('H16 engine multitemporada '+caso.posicao,{timeout:300000},()=>{
 let c=criarJogador({nome:'Auditoria Multi',nac:'BRA',posicao:caso.posicao,origem:'base',personalidade:'ascensao',codigo:'H16-MULTI-'+caso.posicao,simulacaoLiga:'jogo-a-jogo',ritmo:'normal'});
 c.museuId='h16-multi-'+caso.posicao;c.clubeNome=caso.clubes[0];c.primeiroClube=c.clubeNome;c.flags.baseEscolhida=true;
 c.historia2={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1};
 const anoInicial=c.ano,idadeInicial=c.idade,identidade=c.museuId,arquivos=new Map(),historicos=[];
 for(const [i,clube] of caso.clubes.entries()){
  if(c.clubeNome!==clube)transferir(c,clube,{valor:1000});
  const ano=anoInicial+i,anterior=copiar(c.temporadas);
  let {c:atleta,card}=jogarTemporada(c,{copasInterativas:true,prepararCard});
  assert.equal(card.ano,ano);assert.equal(card.clube,clube);
  assert.equal(card.livroH6.atletaId,identidade);assert.equal(card.livroH6.ano,ano);
  assert.equal(card.livroH6.perfilProducao.modo,'ativo');
  // Reabre após o primeiro compromisso; um livro em andamento deve manter suas fichas.
  for(let j=0;j<100&&proximoCompromissoJogador(card);j++){
   const p=proximoCompromissoJogador(card);
   if(p.tipo==='momento')card=concluirEventoJogador(aplicarMomento(card,true));
   else if(p.tipo==='selecao')card=concluirEventoJogador(resolverCopaAuto(atleta,card));
   else card=avancarCalendarioJogador(card,{modo:'ate',data:Infinity});
   if(j===0){
    const h=copiar(card.livroH6),s=reabrir(atleta,card,'calendario');atleta=s.c;card=s.card;
    assert.deepEqual(card.livroH6,h);
   }
  }
  assert.equal(proximoCompromissoJogador(card),null);assert.equal(card.ligaPropria.concluida,true);
  const f=fecharTemporada(atleta,card);
  assert.equal(f.c.temporadas.length,i+1);assert.equal(f.c.ano,ano+1);assert.equal(f.c.idade,idadeInicial+i+1);
  assert.deepEqual(f.c.temporadas.slice(0,i),anterior);
  const a=f.card.conciliacaoEstatisticasH6;
  assert.equal(a?.aplicado,true,JSON.stringify(a?.problemas));
  assert.equal(f.card.conciliacaoH4?.aplicado,true);
  for(const k of ['jogos','gols','assist','minutos'])assert.equal(f.card[k],a.totais[k],k);
  const s=reabrir(f.c,f.card,'fechamento');c=s.c;
  assert.equal(c.museuId,identidade);assert.deepEqual(c.historia2,f.c.historia2);
  assert.deepEqual(c.temporadas.at(-1).livroH6,f.card.livroH6);
  assert.equal(fecharTemporada(c,card).c,c,'repetição do fechamento');
  arquivos.set(ano,campeoes(c,ano));
  for(const [a,t] of arquivos)assert.deepEqual(campeoes(c,a),t,'campeões anteriores devem persistir');
  const h=projetarHistoricoH14(c);
  assert.deepEqual(h.duplicados,[]);assert.equal(h.temporadas.length,i+1);
  assert.equal(h.posicionalCarreira?.temporadasCompletas,i+1);
  assert.equal(h.posicionalCarreira?.completa,true);
  for(const t of historicos)assert.deepEqual(h.temporadas.find(x=>x.ano===t.ano),t);
  historicos.push(h.temporadas[0]);
  assert.deepEqual(h.titulosSemLista,[]);assert.deepEqual(h.listaSemTemporada,[]);
  assert.ok(h.temporadas.every(t=>Object.values(t.conciliacao).every(v=>v!==false)),'métrica conhecida divergente');
  console.log('H16 MULTI',JSON.stringify({posicao:caso.posicao,ano,clube,jogos:f.card.jogos,fichas:a.partidas,campeoes:arquivos.get(ano),titulosDivergentes:h.titulosSemLista?.length+h.listaSemTemporada?.length,metricasDivergentes:h.temporadas.reduce((n,t)=>n+Object.values(t.conciliacao).filter(v=>v===false).length,0)}));
 }
 assert.equal(c.transferencias.at(-1).para,caso.clubes.at(-1));
 // Idade de aposentadoria preparada exclusivamente para exercitar a transição H15.
 const a=congelarLegadoH15(aposentar({...c,idade:35}),{optIn:true});
 const legado=copiar(a.legadoH15),t=iniciarCarreiraTecnico(a);
 assert.deepEqual(t.legadoH15,legado);assert.equal(t.museuId,identidade);
 assert.equal(consultarLegadoH15(reabrir(t,null,'tecnico').c).temporadas,caso.clubes.length);
});
