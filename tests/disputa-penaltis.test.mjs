import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarDisputa,avancarDisputa,ZONAS_PENALTI,situacaoDisputa} from '../src/competicoes/disputaPenaltis.js';
test('ordem, seis alvos, encerramento antecipado e morte súbita, sem segunda cobrança do usuário',()=>{
 let pulou=0,morte=0;
 for(let i=0;i<200;i++)for(let ordem=1;ordem<=5;ordem++){
  const p=avancarDisputa(iniciarDisputa({seed:'teste'+i,usuario:'A',adversario:'B',ordem,primeiro:i%2?'usuario':'adversario'}));
  const final=p.status==='concluida'?(pulou++,p):avancarDisputa(JSON.parse(JSON.stringify(p)),ZONAS_PENALTI[i%6]);
  assert.equal(final.status,'concluida');
  const proprias=final.batidas.filter(b=>b.proprio);
  assert.equal(proprias.length,p.status==='concluida'?0:1);
  if(proprias.length)assert.equal(proprias[0].ordem,ordem);
  assert.equal(final.placarUsuario,final.batidas.filter(b=>b.lado==='usuario'&&b.resultado==='gol').length);
  assert.equal(final.placarAdversario,final.batidas.filter(b=>b.lado==='adversario'&&b.resultado==='gol').length);
  assert.equal(final.vencedor,final.placarUsuario>final.placarAdversario?'A':'B');
  assert.strictEqual(avancarDisputa(final,'meio_cima'),final);
  assert.ok(situacaoDisputa(final));
  if(final.batidas.length>10)morte++;
 }
 assert.ok(pulou>0&&morte>0);
});