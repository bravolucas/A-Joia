import test from 'node:test';
import assert from 'node:assert/strict';
import {fatorConversaoF3} from '../src/simulacao/momentosAtributosF3.js';
import {simularFinalizacoesHistoria} from '../src/simulacao/finalizacoesHistoria.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {validarPlanoTaticoF4,cargaTaticaF4} from '../src/treinador/planoTaticoF4.js';
import {planejarSemanaF5,avaliarCargaSemanaF5} from '../src/treinador/treinoSemanalF5.js';
const p=(id,posicao,ovr)=>({id,posicao,vaga:posicao,ovr,inicio:1,fim:90});
test('F3: vantagem de conversão é limitada, respeita participação e ausência de dados',()=>{
 const gol=p('g','GOL',70),forte=p('a','ATA',95),fraco=p('a','ATA',40);
 assert.ok(fatorConversaoF3([forte],[gol],30)>fatorConversaoF3([fraco],[gol],30));
 assert.equal(fatorConversaoF3([forte],[],30),1);
 assert.equal(fatorConversaoF3([{...forte,expulso:true}],[gol],30),1);
 assert.equal(fatorConversaoF3([forte],[gol],91),1);
 for(const a of [forte,fraco])assert.ok(fatorConversaoF3([a],[gol],30)>=.82&&fatorConversaoF3([a],[gol],30)<=1.18);
});
test('F3: opção neutra não altera resultado antigo e xG fica válido',()=>{
 for(let i=0;i<100;i++){
  const taxas={pro:2,contra:1};
  const a=simularFinalizacoesHistoria(taxas,geradorTecnico('f3'+i));
  const b=simularFinalizacoesHistoria(taxas,geradorTecnico('f3'+i),{conversaoF3:{pro:1,contra:1}});
  assert.deepEqual(a,b);
  const c=simularFinalizacoesHistoria(taxas,geradorTecnico('f3'+i),{conversaoF3:{pro:1.18,contra:.82}});
  for(const f of c.finalizacoes)assert.ok(f.xg>0&&f.xg<1);
  assert.equal(c.pro,c.finalizacoes.filter(f=>f.lado==='pro'&&f.desfecho==='gol').length);
 }
});
test('F4: mesmas onze identidades, um goleiro e instruções válidas nas duas fases',()=>{
 const pos=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','PD','PE','ATA'];
 const ids=pos.map((_,i)=>String(i)),comBola=ids.map((id,i)=>({id,posicao:pos[i]})),semBola=comBola.map(x=>({...x}));
 semBola[8].posicao='MC';const plano={estilo:'pressao',comBola,semBola,instrucoes:{pressao:80}};
 const r=validarPlanoTaticoF4(plano,ids);assert.ok(r);assert.equal(r.semBola[8].posicao,'MC');assert.ok(cargaTaticaF4(r)>.5);
 assert.equal(validarPlanoTaticoF4({...plano,semBola:[...semBola.slice(0,10),semBola[0]]},ids),null);
 assert.equal(validarPlanoTaticoF4({...plano,instrucoes:{pressao:101}},ids),null);
});
test('F5: jogos prevalecem sobre treino, recuperação e descanso são explícitos',()=>{
 const semana=planejarSemanaF5({inicio:100,jogos:[102,105],intensidade:'alta'});
 assert.equal(semana.length,7);assert.equal(semana[2].tipo,'jogo');assert.equal(semana[3].tipo,'recuperacao');assert.equal(semana[5].tipo,'jogo');
 assert.equal(avaliarCargaSemanaF5(semana).partidas,2);
 assert.equal(avaliarCargaSemanaF5(semana,{reabilitacao:true}).alerta,'reabilitacao');
 assert.equal(avaliarCargaSemanaF5(semana.map((s,i)=>i===0?{...s,carga:999}:s)),null);
 assert.ok(planejarSemanaF5({inicio:100,jogos:[102]}).some(s=>s.tipo==='descanso'));
});
