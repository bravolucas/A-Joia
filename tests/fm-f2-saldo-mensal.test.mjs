import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarSaldoMensalF2,consultarSaldoMensalF2} from '../src/treinador/saldoMensalF2.js';
import {registrarAcompanhamentoMensalF2} from '../src/treinador/acompanhamentoMensalF2.js';
const p={id:'p',clubeNome:'A',idade:19,posicao:'MC',ovr:60,potencial:90};
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030},mundo:{jogadores:[p]}};
const pares=Array.from({length:11},(_,i)=>[i?'outro'+i:'p',90]);
function jogo(c,data,chave,carga=pares){
 const j={partidaId:chave,ano:2030,data,casa:'A',fora:'B',golsCasa:1,golsFora:0,escalacao:{clube:'A'},cargaFisicaHistoria:carga};
 const t=registrarAcompanhamentoMensalF2(c.tecnico,j);
 return {...c,tecnico:registrarSaldoMensalF2(c,t,j)};
}
test('F2: crédito apenas no fechamento do mês observado, sem alterar cadastro ou repetir',()=>{
 const a=jogo(c,1.1,'a'),b=jogo(a,1.5,'b');assert.equal(consultarSaldoMensalF2(b.tecnico,p),null);
 const d=jogo(b,2.1,'c'),s=consultarSaldoMensalF2(d.tecnico,p);
 assert.equal(s.meses,1);assert.ok(s.ganho>0&&s.ganho<=6);assert.equal(p.ovr,60);assert.strictEqual(d.mundo,c.mundo);
 assert.deepEqual(jogo(d,2.1,'c').tecnico.saldoMensalF2,d.tecnico.saldoMensalF2);
 assert.deepEqual(consultarSaldoMensalF2(JSON.parse(JSON.stringify(d.tecnico)),p),s);
 assert.equal(consultarSaldoMensalF2(d.tecnico,{...p,ovr:61}),null);
});
test('F2: não retroage a save antigo, não inventa meses nem credita recém-chegado',()=>{
 const a=jogo(c,1.1,'a'),b=jogo(a,1.5,'b');
 const antigo={...b,tecnico:{...b.tecnico,saldoMensalF2:undefined}};
 const d=jogo(antigo,3.1,'c');assert.equal(consultarSaldoMensalF2(d.tecnico,p),null);
 const f=jogo(jogo(d,3.5,'d',[]),4.1,'e');assert.equal(consultarSaldoMensalF2(f.tecnico,p),null);
 const novo={...p,id:'q'},reforco={...b,mundo:{jogadores:[p,novo]}},g=jogo(reforco,2.1,'c');
 assert.equal(consultarSaldoMensalF2(g.tecnico,novo),null);
 assert.equal(consultarSaldoMensalF2(g.tecnico,{...p,clubeNome:'B'}),null);
 assert.equal(consultarSaldoMensalF2(g.tecnico,{...p,emprestimo:{}}),null);
});
test('F2: acumula com teto anual, sem extrapolar mês sem ficha',()=>{
 let a=c;for(let mes=1;mes<=12;mes++){a=jogo(a,mes+.1,'a'+mes);a=jogo(a,mes+.5,'b'+mes);}
 a=jogo(a,13.1,'fim');const s=consultarSaldoMensalF2(a.tecnico,p);
 assert.equal(s.meses,12);assert.ok(s.ganho<=6&&s.ganho>0);assert.equal(a.mundo.jogadores[0].ovr,60);
});
