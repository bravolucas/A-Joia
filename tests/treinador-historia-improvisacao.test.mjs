import test from 'node:test';
import assert from 'node:assert/strict';
import {escalarOnzePosicionalTecnico,FORMACOES_POSICIONAIS_TECNICO} from '../src/treinador/escalacaoPosicionalTecnico.js';
import {perdaPosicionalHistoria,projetarImprovisoHistoria} from '../src/treinador/improvisacaoHistoria.js';
import {preverEscalacaoTecnico} from '../src/treinador/previsaoEscalacaoTecnico.js';
import {escalacaoHistoricaTecnico,setoresDoOnzeHistoria} from '../src/treinador/escalacaoHistoricaTecnico.js';
const equipe=()=>FORMACOES_POSICIONAIS_TECNICO['4-4-2'].map((posicao,i)=>({id:'a'+i,nome:'Atleta '+i,clubeNome:'Santos',posicao,ovr:80,idade:25}));
const tecnico={clube:'Santos',formacao:'4-4-2',modalidade:'historia',motorTecnicoVersao:2};
test('último lateral vendido: improviso sem alterar OVR natural nem duplicar atleta',()=>{
 const e=equipe().filter(j=>j.posicao!=='LE');e.push({id:'reserva',posicao:'ZAG',ovr:80});
 const antes=structuredClone(e),r=escalarOnzePosicionalTecnico(e,'4-4-2',{emergencia:true});
 const le=r.titulares.find(t=>t.posicao==='LE');
 assert.equal(le.jogador.id,'reserva');assert.equal(le.improvisado,true);
 assert.equal(le.jogador.ovr,80);assert.equal(le.jogador.ovrEfetivoHistoria,72);
 assert.equal(r.vagasAbertas,0);assert.equal(new Set(r.titulares.map(t=>t.jogador.id)).size,11);assert.deepEqual(e,antes);
 assert.equal(escalarOnzePosicionalTecnico(e,'4-4-2').vagasAbertas,1);
});
test('aptidão secundária explícita não é improviso; fadiga e posição combinam',()=>{
 const j={posicao:'LD',ovr:80,ovrEfetivoHistoria:70,posicoesSecundarias:[{posicao:'LE',apto:true}]};
 assert.equal(perdaPosicionalHistoria(j,'LE'),0);
 assert.equal(projetarImprovisoHistoria(j,'GOL').ovrEfetivoHistoria,28);
 assert.equal(projetarImprovisoHistoria(j,'GOL').ovr,80);
});
test('sete atletas de linha sem goleiro: um improvisado e quatro vagas abertas, sem fantasmas',()=>{
 const e=equipe().filter(j=>j.posicao!=='GOL').slice(0,7);
 const r=escalarOnzePosicionalTecnico(e,'4-4-2',{emergencia:true});
 assert.equal(r.vagasAbertas,4);assert.equal(r.titulares[0].improvisado,true);
 assert.equal(r.titulares[0].jogador.ovrEfetivoHistoria,32);
 assert.equal(new Set(r.titulares.filter(t=>t.jogador).map(t=>t.jogador.id)).size,7);
 const suspenso={...e[0],id:'s',suspenso:true};
 const outro=escalarOnzePosicionalTecnico([...e,suspenso],'4-4-2',{emergencia:true});
 assert.equal(outro.vagasAbertas,4);
});
test('prévia e folha histórica registram penalidade e reduzem força setorial',()=>{
 const e=equipe().filter(j=>j.posicao!=='LE');e.push({id:'reserva',nome:'Reserva',clubeNome:'Santos',posicao:'ZAG',ovr:80});
 const c={tecnico,mundo:{jogadores:e}};
 const previa=preverEscalacaoTecnico(c,e),folha=escalacaoHistoricaTecnico(c);
 assert.equal(previa.titulares.find(t=>t.setor==='LE').ovrEfetivoHistoria,72);
 assert.equal(folha.titulares.find(t=>t.vaga==='LE').jogador.ovrEfetivoHistoria,72);
 assert.ok(setoresDoOnzeHistoria(tecnico,80,folha).defesa<80);
 assert.equal(preverEscalacaoTecnico({...c,tecnico:{...tecnico,modalidade:'express'}},e).vagasAbertas,1);
});
