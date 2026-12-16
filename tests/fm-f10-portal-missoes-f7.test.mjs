import test from 'node:test';
import assert from 'node:assert/strict';
import {pendenciasPortalF10} from '../src/treinador/portalCarreiraF10.js';
import {agirScoutingHistoria,planejarMissaoScoutingF7,avancarMissoesScoutingF7} from '../src/treinador/scoutingHistoria.js';
import {registrarAcompanhamentoMensalF2} from '../src/treinador/acompanhamentoMensalF2.js';
const ctx={clube:'A',ano:2030};
function carreira(){return {tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',gestao:{...ctx,elenco:[],comissao:[]}},mundo:{jogadores:[1,2,3].map(i=>({id:String(i),nome:'Alvo '+i,clubeNome:'B',posicao:'ATA',idade:20,ovr:65+i,liga:'br'}))}};}
function autorizar(c,limite,prazoJogos){const p=planejarMissaoScoutingF7(c,{posicao:'ATA',idadeMax:23,limite,prazoJogos});assert.ok(p?.alvos.length);return agirScoutingHistoria(c,{...ctx,tipo:'missao-f7',filtros:p.criterios,chaveMissao:p.chave});}
const item=c=>pendenciasPortalF10(c.tecnico,c).find(x=>x.id==='scouting-missoes');
function jogo(c,id){const j={...ctx,partidaId:id,data:1.2,casa:'A',fora:'B',golsCasa:1,golsFora:0,escalacao:{clube:'A'}};return avancarMissoesScoutingF7(c,{...c,tecnico:registrarAcompanhamentoMensalF2(c.tecnico,j)},j);}
test('F10/F7 agrupa missões, usa o prazo canônico e não revela atletas',()=>{
 const c=autorizar(autorizar(carreira(),2,2),1,3),antes=JSON.stringify(c),i=item(c);
 assert.ok(i);assert.equal(i.area,'transferencias');assert.equal(i.prioridade,5);assert.match(i.titulo,/2 missão.*3 atleta.*2 partida/);assert.ok(!i.titulo.includes('Alvo'));assert.equal(JSON.stringify(c),antes);
 const b=jogo(c,'1');assert.match(item(b).titulo,/1 partida/);
 const n=jogo(JSON.parse(JSON.stringify(b)),'2');assert.match(item(n).titulo,/1 missão.*1 atleta.*1 partida/);
 assert.equal(item(jogo(n,'3')),undefined);
});
test('F10/F7 não mostra reservas antigas, canceladas ou fora do História V2',()=>{
 const c=autorizar(carreira(),2,2),s=c.tecnico.scoutingHistoria;
 const cancelado=agirScoutingHistoria(c,{...ctx,tipo:'cancelar-missao-f7',chaveMissao:s.filaF7[0].chave});
 assert.equal(item(cancelado),undefined);
 for(const patch of [{ano:2031},{clube:'C'},{tipoEquipe:'selecao'},{modalidade:'express'},{desempregado:true}])assert.equal(item({...c,tecnico:{...c.tecnico,...patch}}),undefined);
 assert.equal(pendenciasPortalF10(c.tecnico,{...c,tecnico:{...c.tecnico}}).some(x=>x.id==='scouting-missoes'),false);
 assert.equal(item({...c,tecnico:{...c.tecnico,scoutingHistoria:{...s,gastos:0}}}),undefined);
});
