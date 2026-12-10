import test from 'node:test';
import assert from 'node:assert/strict';
import {perfilPosicionalHistoria,familiaridadeHistoria,capacidadeEscala200Historia,ajustePePosicionalHistoria} from '../src/simulacao/perfilPosicionalHistoria.js';
import {perdaPosicionalHistoria,projetarImprovisoHistoria} from '../src/treinador/improvisacaoHistoria.js';
import {perfilAtletaHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
test('posições espelhadas perdem 5%, não 10%, em ambas as direções',()=>{
 for(const [p,v] of [['LD','LE'],['LE','LD'],['PE','PD'],['PD','PE']]){
  const j={id:1,posicao:p,ovr:80};assert.equal(perdaPosicionalHistoria(j,v),.05);assert.equal(projetarImprovisoHistoria(j,v).ovrEfetivoHistoria,76);assert.equal(j.ovr,80);
 }
 assert.equal(perdaPosicionalHistoria({posicao:'ZAG'},'LE'),.10);
 assert.equal(perdaPosicionalHistoria({posicao:'ATA'},'GOL'),.60);
});
test('familiaridade individual reduz penalidade e preserva aptidão secundária antiga',()=>{
 const p={id:1,posicao:'LD',ovr:80,familiaridadePosicionalHistoria:{LE:50}};
 assert.equal(familiaridadeHistoria(p,'LD'),100);assert.equal(perdaPosicionalHistoria(p,'LE'),.025);assert.equal(projetarImprovisoHistoria(p,'LE').ovrEfetivoHistoria,78);
 assert.equal(perdaPosicionalHistoria({...p,posicoesSecundarias:[{posicao:'LE',apto:true}]},'LE'),0);
 assert.equal(perdaPosicionalHistoria({...p,familiaridadePosicionalHistoria:{GOL:100}},'GOL'),.60);
});
test('pé conhecido respeita função explícita: ponta invertido não é penalizado',()=>{
 const p={id:1,posicao:'PE',ovr:80,pe:'canhoto'};
 assert.equal(ajustePePosicionalHistoria(p,'PD'),0);
 assert.equal(ajustePePosicionalHistoria(p,'PD','cortar-dentro'),-.02);
 assert.equal(ajustePePosicionalHistoria(p,'PD','amplitude'),.03);
 assert.ok(Math.abs(perdaPosicionalHistoria(p,'PD','cortar-dentro')-.03)<1e-12);
 assert.equal(perdaPosicionalHistoria(p,'PD','amplitude'),.08);
 assert.equal(ajustePePosicionalHistoria({id:2,posicao:'PD'},'PE','amplitude'),0);
});
test('fictícios determinísticos, atletas sem dados não recebem pé inventado',()=>{
 const p={id:'123',posicao:'LD',ovr:80,daBase:true},antes=JSON.stringify(p),r=perfilPosicionalHistoria(p);
 assert.equal(r.origemPe,'simulado');assert.ok(['destro','canhoto','ambidestro'].includes(r.pe));
 assert.deepEqual(perfilPosicionalHistoria({...p,idade:29,clubeNome:'Outro'}),r);assert.equal(JSON.stringify(p),antes);
 const desconhecido=perfilPosicionalHistoria({id:123,posicao:'LD',ovr:80});assert.equal(desconhecido.pe,null);assert.equal(desconhecido.direito,null);assert.equal(desconhecido.esquerdo,null);
 assert.equal(perfilPosicionalHistoria({id:123,posicao:'LD',pe:'destro'}).esquerdo,null);
});
test('escala 1–200 monotônica preserva OVR canônico e potencial desconhecido',()=>{
 assert.equal(capacidadeEscala200Historia(1),1);assert.equal(capacidadeEscala200Historia(99),200);assert.equal(capacidadeEscala200Historia(null),null);
 for(let i=2;i<=99;i++)assert.ok(capacidadeEscala200Historia(i)>capacidadeEscala200Historia(i-1));
 const r=perfilAtletaHistoria({id:1,posicao:'ATA',ovr:99});assert.equal(r.capacidade.atual,99);assert.equal(r.capacidadeEscala200.atual,200);assert.equal(r.capacidadeEscala200.potencial,null);
});
