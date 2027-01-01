import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,ANO_INICIO,POSICOES} from '../src/dados/data.js';
import {FORCAS_2027} from '../src/dados/forcas2027.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {criarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {criarJogador,clubeDe,jogarTemporada,sincronizarLigas} from '../src/jogador/rapido.js';
import {avaliarClubeNoMundo} from '../src/simulacao/forcaEquipe.js';
import {estadoClubes2027} from '../src/simulacao/abertura2027.js';
import {estadoInicialClubes,competicaoSelecaoDoAno} from '../src/comum/lib.js';
import {snapshotInicioReal2027,vagaJogador} from '../src/competicoes/regrasCopasRapidas.js';

const dados={nome:'Teste',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'equilibrado',codigo:'AJOIA-27'};
test('a tabela cobre as duas bases por nome sem editar o cadastro legado',()=>{
 assert.deepEqual(new Set(Object.keys(FORCAS_2027)),new Set(CLUBES_EXPRESS.map(c=>c.nome)));
 for(const v of Object.values(FORCAS_2027))assert.ok(Number.isInteger(v)&&v>=40&&v<=99);
 assert.equal(CLUBES.find(c=>c.nome==='Fortaleza').forca,64);
 assert.equal(FORCAS_2027.Fortaleza,67);
});
test('História aplica a divisão, janela continental e força no primeiro calendário',()=>{
 const c=criarJogador({...dados,clube:'Fortaleza'});
 assert.equal(c.anoInicio,2027);
 assert.equal(clubeDe('Botafogo').liga,'serieB');
 assert.equal(clubeDe('Fortaleza').liga,'brasileirao');
 assert.equal(vagaJogador(c,clubeDe('Santos')).entrada,'pre');
 assert.equal(vagaJogador(c,clubeDe('Botafogo')),null);
 assert.equal(c.mundo.jogadores.find(p=>p.clubeNome==='Fortaleza').liga,'brasileirao');
 c.flags.baseEscolhida=true;c.desafioAno=c.ano;
 const {card}=jogarTemporada(c,{copasInterativas:true});
 assert.equal(card.ano,2027);assert.equal(card.ligaId,'brasileirao');assert.equal(card.totalLiga,20);
 sincronizarLigas({ano:2027,ligas:{Fortaleza:'serieC'}});
 assert.equal(clubeDe('Fortaleza').liga,'serieC');
 sincronizarLigas(null);
});
test('a correção de abertura perde peso e não reaparece em uma carreira antiga',()=>{
 const cl={nome:'Fortaleza',forca:64};
 const medir=(temporada,ajusteInicial2027)=>avaliarClubeNoMundo({mundo:{temporada,ajusteInicial2027}},cl).forca;
 assert.deepEqual([0,1,2,3,4].map(t=>medir(t,{Fortaleza:3})),[67,66,65,64,64]);
 assert.equal(medir(0),64);
});
test('Express marca somente a criação de 2027',()=>{
 const cat={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES,anoInicio:ANO_INICIO};
 const novo=criarCarreiraExpress(dados,cat);
 assert.equal(novo.baseClubes,2027);assert.equal(novo.divisoes.Internacional,'serieB');
 assert.equal(criarCarreiraExpress(dados,{...cat,anoInicio:2026}).baseClubes,undefined);
});
test('Completo mantém o palmarés e a base antiga intacta',()=>{
 const antes=estadoInicialClubes(),depois=estadoClubes2027(antes,snapshotInicioReal2027().ligas);
 assert.equal(depois.Botafogo.liga,'serieB');assert.equal(antes.Botafogo.liga,'brasileirao');
 assert.equal(depois.Bahia.forca,FORCAS_2027.Bahia);
 assert.deepEqual(depois.Bahia.palmares,antes.Bahia.palmares);
 assert.notEqual(competicaoSelecaoDoAno(1,'BRA').nome,competicaoSelecaoDoAno(4,'BRA').nome);
});

test('História em 2027 usa os 24 participantes reais da Série C e 23 rodadas',()=>{
 const c=criarJogador({...dados,clube:'ABC'});
 c.flags.baseEscolhida=true;c.desafioAno=c.ano;
 const {card}=jogarTemporada(c,{copasInterativas:true});
 assert.equal(card.ligaId,'serieC');
 assert.equal(card.ligaPropria.rodadas.length,23);
 assert.equal(Object.values(c.ligas).filter(x=>x==='serieC').length,24);
});

test('quem vira treinador continua nas divisões da própria carreira',async()=>{
 const {criarJogador,aposentar}=await import('../src/jogador/rapido.js');
 const {iniciarCarreiraTecnico,iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,calendarioLigaTecnico}=await import('../src/treinador/tecnico.js');
 const jogador=criarJogador({nome:'Do campo ao banco',nac:'BRA',posicao:'ATA',personalidade:'equilibrado',origem:'base',codigo:'BANCO-2027'});
 for(const c of [iniciarCarreiraTecnico(aposentar({...structuredClone(jogador),idade:40})),iniciarCarreiraTecnicoDireta(structuredClone(jogador),'equilibrado')]){
  assert.deepEqual(c.tecnico.ligasMundo,c.ligas);assert.notEqual(c.tecnico.ligasMundo,c.ligas);
  for(const o of c.tecnico.opcoesInicio)if(c.ligas[o.clube])assert.equal(o.liga,c.ligas[o.clube],o.clube);
  // Botafogo caiu em 2026: abre 2027 na Série B mesmo constando na A do cadastro.
  c.tecnico.reputacao=99;c.tecnico.opcoesInicio=[{clube:'Botafogo',afinidade:0}];
  const t=iniciarNoClubeIdolo(c,'Botafogo').tecnico;assert.equal(t.liga,'serieB');
  const nomes=new Set(calendarioLigaTecnico(t)[0].flatMap(j=>[j.casa,j.fora]));
  assert.equal(nomes.size,20);assert.ok(nomes.has('Botafogo')&&nomes.has('Santa Cruz'));
  assert.equal(calendarioLigaTecnico({...t,clube:'Guarani',liga:'serieC'}).length,23);
 }
});
