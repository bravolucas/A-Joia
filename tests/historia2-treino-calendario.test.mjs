import test from 'node:test';
import assert from 'node:assert/strict';
import {escolherTreinoH7,preverMicrocicloH7,concluirMicrocicloH7,treinoMensalH7} from '../src/jogador/historia2/treinoCalendario.js';
const rodadas=[{rodada:1,data:1},{rodada:2,data:1.2},{rodada:3,data:1.4},{rodada:4,data:1.43}];
const partida=(data,id)=>({id,data,ficha:{minutos:90}});
const card=()=>({ano:2030,clube:'A',escalacaoH:{versao:1,atletaId:'x',ano:2030,clube:'A'},livroH6:{versao:1,atletaId:'x',ano:2030,clube:'A',partidas:[partida(1,'r1')]},ligaPropria:{liga:'L',indice:1,rodadas}});
const concluir=(a,r)=>concluirMicrocicloH7(a,{...a,ligaPropria:{...a.ligaPropria,indice:a.ligaPropria.indice+1},livroH6:{...a.livroH6,partidas:[...a.livroH6.partidas,partida(r.data,'r'+r.rodada)]}},r);
test('H7 escolha persistida e restrita à próxima rodada',()=>{
 const a=card();assert.equal(escolherTreinoH7(a,rodadas[0],'intenso'),a);
 assert.equal(escolherTreinoH7(a,rodadas[1],'invalido'),a);
 const b=escolherTreinoH7(a,rodadas[1],'intenso');
 assert.equal(a.treinoH7,undefined);
 assert.equal(preverMicrocicloH7(JSON.parse(JSON.stringify(b)),rodadas[1]).plano,'intenso');
 assert.equal(escolherTreinoH7(b,rodadas[1],'intenso'),b);
 const legado={...a,escalacaoH:undefined};assert.equal(escolherTreinoH7(legado,rodadas[1],'intenso'),legado);
});
test('H7 sessões são simuladas só entre compromissos conhecidos',()=>{
 const a=card(),b=escolherTreinoH7(a,rodadas[1],'intenso');
 const m=preverMicrocicloH7(b,rodadas[1]);
 assert.ok(m.sessoes.length>0);assert.ok(m.sessoes.every(s=>s.dia>30&&s.dia<36));
 const c={...b,livroH6:{...b.livroH6,partidas:[...b.livroH6.partidas,partida(1.19,'copa')]}};
 assert.equal(preverMicrocicloH7(c,rodadas[1]).sessoes.length,0);
 const d={...b,livroSelecaoH12:{partidas:[{}]}};
 assert.equal(preverMicrocicloH7(d,rodadas[1]).lacunas,true);
});
test('H7 grava somente quando a rodada avança e impede repetir sessão',()=>{
 const a=escolherTreinoH7(card(),rodadas[1],'recuperacao');
 assert.equal(concluirMicrocicloH7(a,a,rodadas[1]),a);
 const b=concluir(a,rodadas[1]);assert.equal(b.treinoH7.realizados.length,1);
 assert.equal(b.treinoH7.pendente,null);assert.equal(escolherTreinoH7(b,rodadas[1],'intenso'),b);
 const c=concluir(escolherTreinoH7(b,rodadas[2],'intenso'),rodadas[2]);
 const dias=c.treinoH7.realizados.flatMap(x=>x.sessoes.map(s=>s.dia));
 assert.equal(dias.length,new Set(dias).size);
 assert.equal(preverMicrocicloH7(c,rodadas[3]).score,null);
 assert.equal(concluirMicrocicloH7(c,c,rodadas[3]),c);
});
test('H4 usa somente microciclos registrados com cobertura suficiente',()=>{
 const a=concluir(escolherTreinoH7(card(),rodadas[1],'recuperacao'),rodadas[1]);
 assert.equal(treinoMensalH7(a,1,2,rodadas),null);
 const b=concluir(escolherTreinoH7(a,rodadas[2],'intenso'),rodadas[2]);
 assert.ok(Math.abs(treinoMensalH7(b,1,2,rodadas)-.575)<1e-10);
 assert.equal(treinoMensalH7(b,2,3,rodadas),null);
 const c={...b,treinoH7:{...b.treinoH7,realizados:[...b.treinoH7.realizados,b.treinoH7.realizados[0]]}};
 assert.equal(treinoMensalH7(c,1,2,rodadas),null);
});
test('H7 sem jogo anterior ou livro conflitante não inventa treino',()=>{
 const a=card(),b={...a,livroH6:{...a.livroH6,partidas:[]}};
 assert.equal(preverMicrocicloH7(b,rodadas[1]).score,null);
 assert.equal(preverMicrocicloH7({...a,livroH6:{...a.livroH6,conflito:true}},rodadas[1]),null);
});
