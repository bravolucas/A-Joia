import test from 'node:test';
import assert from 'node:assert/strict';
import {comparacaoPlanosF14} from '../src/simulacao/comparacaoPlanosF14.js';
const linha=(m,seg)=>[m,seg,4,3,3,2,1,1];
test('F14.5: trechos por plano somam todos os minutos sem repetir',()=>{
 const posseF3=[...Array.from({length:30},(_,i)=>linha(i+1,40)),...Array.from({length:10},(_,i)=>linha(i+31,20)),linha(5,60)];
 const r=comparacaoPlanosF14({pilotoPosseF3:true,posseF3,ajustesF4:[{aPartirDe:31,plano:{estilo:'bloco-baixo'}}]});
 assert.deepEqual(r.trechos.map(t=>[t.inicio,t.fim,t.minutos,t.posse,t.estilo,t.amostraCurta]),[[1,30,30,67,null,false],[31,40,10,33,'bloco-baixo',true]]);
 assert.equal(r.trechos[0].precisao,75);assert.equal(r.trechos[0].duelosVencidos,50);
});
test('F14.5: sem ajuste ou sem dados, não há comparação',()=>{
 assert.equal(comparacaoPlanosF14({pilotoPosseF3:true,posseF3:[linha(1,30)]}),null);
 assert.equal(comparacaoPlanosF14({pilotoPosseF3:true,posseF3:[],ajustesF4:[{aPartirDe:10,plano:{estilo:'posse'}}]}),null);
 assert.equal(comparacaoPlanosF14({pilotoPosseF3:true,posseF3:[linha(1,30)],ajustesF4:[{aPartirDe:10,plano:{estilo:'posse'}}]}),null);
});
