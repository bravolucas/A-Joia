import test from 'node:test';
import assert from 'node:assert/strict';
import {importanciaLiga,modoLiga} from '../src/simulacao/importanciaLiga.js';
test('modo legado continua jogo a jogo e seleção usa contexto atual',()=>{
 assert.equal(modoLiga(), 'jogo-a-jogo');assert.equal(modoLiga('principais'),'principais');
 const tabela=Array.from({length:20},(_,i)=>({nome:'C'+i,posicao:i+1,pontos:60-i*2,jogos:27}));
 const base={clube:'C1',adversario:'C0',rodada:28,total:38,tabela};
 assert.equal(importanciaLiga(base),'Confronto direto pelo título');
 assert.equal(importanciaLiga({...base,clube:'C10',adversario:'C12'}),null);
 assert.ok(importanciaLiga({...base,clube:'C17',adversario:'C19',rodada:36}));
 assert.equal(importanciaLiga({...base,clube:'Corinthians',adversario:'Palmeiras'}),'Clássico e rivalidade');
 assert.equal(importanciaLiga({...base,adversario:{nome:'C0',folga:true}}),null);
});
