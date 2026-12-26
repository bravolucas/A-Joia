import test from 'node:test';
import assert from 'node:assert/strict';
import {revisoesVarHistoria,CHANCE_VAR_GOL} from '../src/simulacao/varHistoria.js';
test('VAR revisa parte dos gols e expulsões diretas, sem mudar o placar',()=>{
 let revistos=0,gols=0;
 for(let r=1;r<=400;r++){
  const jogo={casa:'A',fora:'B',rodada:r,golsCasa:2,golsFora:1,finalizacoes:[{minuto:10,time:'A',xg:.3,desfecho:'gol'},{minuto:50,time:'B',xg:.2,desfecho:'gol'},{minuto:70,time:'A',xg:.1,desfecho:'fora'},{minuto:88,time:'A',xg:.4,desfecho:'gol'}],dinamicaHistoria:{disciplina:[{minuto:60,time:'B',tipo:'vermelho',motivo:'agressão'},{minuto:75,time:'A',tipo:'vermelho',segundoAmarelo:true}]}};
  const copia=JSON.stringify(jogo);
  const rev=revisoesVarHistoria(jogo);
  assert.equal(JSON.stringify(jogo),copia);
  assert.deepEqual(rev,revisoesVarHistoria(jogo));
  assert.ok(rev.every(x=>x.minuto!==70&&x.minuto!==75));
  for(const x of rev)if(x.lance==='vermelho')assert.equal(x.motivo,'agressão');
  revistos+=rev.filter(x=>x.lance==='gol').length;gols+=3;
 }
 assert.ok(Math.abs(revistos/gols-CHANCE_VAR_GOL)<.04,`taxa ${revistos/gols}`);
 assert.deepEqual(revisoesVarHistoria({}),[]);
});
