import test from 'node:test';
import assert from 'node:assert/strict';
import {calcularVagasRapidas,clubesParaCopas,idContinental} from '../src/competicoes/regrasCopasRapidas.js';
import {participantesInternacionaisEdicao,extrasInternacionais} from '../src/competicoes/clubesInternacionais.js';
import {inscritosEdicao,terceirosLibertadores} from '../src/competicoes/repescagensPersistentes.js';
import {torneiosDaEdicao} from '../src/competicoes/jogosCampanha.js';
import {prepararCopasJogador,escolherCopaJogador,chaveCopaJogador} from '../src/jogador/copasJogador.js';
import {decisaoCopa} from '../src/treinador/copasEscolha.js';
import {simularMundo,registrarAnoHistoria} from '../src/historia/historiaFutebol.js';
import {registrarMundoVivo} from '../src/simulacao/mundoVivo.js';
import {serializarCarreira,lerCarreira} from '../src/simulacao/arquivoSave.js';
const catalogo=clubesParaCopas();
const ids=['libertadores','sulamericana','champions','europa','conference'];
const porComp=(card,comp)=>torneiosDaEdicao(card).find(t=>idContinental(t.nome)===comp);
function validar(card){
 const [lib,sul,cl,el,conf]=ids.map(comp=>porComp(card,comp));
 for(const t of [lib,sul,cl,el,conf])assert.ok(t?.campeao,card.ano+' '+t?.nome);
 assert.notEqual(lib.campeao,sul.campeao);
 const terceiros=terceirosLibertadores(lib,card.ano),inscritos=inscritosEdicao(lib);
 assert.equal(terceiros.length,8);
 assert.deepEqual(new Set(sul.classificadosRepescagem),new Set(terceiros));
 for(const n of inscritosEdicao(sul))if(inscritos.has(n))assert.ok(terceiros.includes(n),n+' não foi terceiro');
 for(const g of sul.grupos)for(const r of g.classificacao)assert.ok(!inscritos.has(r.nome),r.nome+' em dois grupos');
 assert.equal(new Set([cl.campeao,el.campeao,conf.campeao]).size,3);
 for(const [a,b] of [[cl,el],[cl,conf],[el,conf]])for(const n of inscritosEdicao(a))assert.ok(!inscritosEdicao(b).has(n),n+' em duas copas UEFA');
}
test('vaga explícita do campeão extra nunca é sobrescrita pelo catálogo recalculado',()=>{
 const ano=2030,vagas=calcularVagasRapidas({ano:ano-1}),promovido=extrasInternacionais('sulamericana',ano,catalogo)[0];
 vagas[promovido.nome]={ano,competicao:'libertadores',entrada:'principal'};
 assert.ok(participantesInternacionaisEdicao(vagas,'libertadores',ano,catalogo).some(x=>x.nome===promovido.nome));
 assert.ok(!participantesInternacionaisEdicao(vagas,'sulamericana',ano,catalogo).some(x=>x.nome===promovido.nome));
 const europeu=extrasInternacionais('conference',ano,catalogo)[0];
 vagas[europeu.nome]={ano,competicao:'champions',entrada:'principal'};
 assert.ok(participantesInternacionaisEdicao(vagas,'champions',ano,catalogo).some(x=>x.nome===europeu.nome));
 assert.ok(!participantesInternacionaisEdicao(vagas,'conference',ano,catalogo).some(x=>x.nome===europeu.nome));
});
test('100 edições anuais em 10 sequências: IA, vagas de campeões, repescagem e UEFA',()=>{
 for(let i=0;i<10;i++){
  let vagas=calcularVagasRapidas({ano:2025});
  for(let ano=2026;ano<2036;ano++){
   const c={codigo:'continental-ia-'+i,vagasInternacionaisAno:ano,vagasInternacionaisClubes:vagas};
   const card={ano,clube:'Santos',torneios:[],classificacoesMundo:{}};
   simularMundo(c,card);validar(card);
   const next=calcularVagasRapidas({ano,torneios:torneiosDaEdicao(card),historiaV2:true});
   for(const comp of ['libertadores','sulamericana'])assert.equal(next[porComp(card,comp).campeao]?.competicao,'libertadores');
   vagas=JSON.parse(JSON.stringify(next));
  }
 }
});
test('100 agendas do jogador (amostra que reproduzia o bug): repescagem e arquivo sem nova edição',()=>{
 let repescados=0,sulas=0;
 for(let i=0;i<100;i++){
  const ano=2026+i%5,vagas=calcularVagasRapidas({ano:ano-1});
  const comp=i%2?'libertadores':'sulamericana';
  const clube=catalogo.find(x=>vagas[x.nome]?.competicao===comp&&x.liga==='brasileirao').nome;
  const c={codigo:'continental-jogador-'+i,ano,vagasInternacionaisAno:ano,vagasInternacionaisClubes:vagas,temporadas:[]};
  let card=prepararCopasJogador(c,{ano,clube,titulos:[],destaques:[],forcaClube:73});
  const externa=card.torneiosMundo?.find(t=>t.nome==='Libertadores');
  if(comp==='sulamericana'){sulas++;assert.ok(externa?.campeao);}
  for(let k=0;card.calendarioCopas&&k<300;k++){
   const p=card.calendarioCopas,cp=p.campeonatos[p.indice],d=p.pausa?null:decisaoCopa(cp);
   card=escolherCopaJogador(card,chaveCopaJogador(card),d?(d.penaltis?'canto':'controlar'):'continuar');
   if(k===10)card=JSON.parse(JSON.stringify(card));
  }
  assert.equal(card.calendarioCopas,null);
  if(comp==='libertadores'&&porComp(card,'libertadores')?.repescagemSulamericana){repescados++;assert.ok(porComp(card,'sulamericana'));}
  simularMundo(c,card);validar(card);
  if(externa)assert.deepEqual(porComp(card,'libertadores'),externa);
  if(i===0||i===1){
   registrarAnoHistoria(c,card);registrarMundoVivo(c,card);
   const salvo=lerCarreira(serializarCarreira(c));
   for(const id of ids){
    const t=porComp(card,id),hist=salvo.historiaFutebol.titulos.filter(e=>e.ano===ano&&idContinental(e.nome)===id),arquivo=salvo.universo.edicoes.filter(e=>e.ano===ano&&idContinental(e.nome)===id);
    assert.equal(hist.length,1);assert.equal(hist[0].clube,t.campeao);assert.equal(arquivo.length,1);assert.equal(arquivo[0].campeao,t.campeao);
    if(id==='sulamericana')assert.deepEqual(arquivo[0].classificadosRepescagem,t.classificadosRepescagem);
   }
   const antes=JSON.stringify(salvo.historiaFutebol);registrarAnoHistoria(salvo,card);assert.equal(JSON.stringify(salvo.historiaFutebol),antes);
  }
 }
 assert.equal(sulas,50);assert.ok(repescados>0,'amostra precisa conter repescagem local');
});
