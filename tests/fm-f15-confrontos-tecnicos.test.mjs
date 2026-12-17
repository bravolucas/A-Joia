import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarConfrontoTecnicoF15,rankingConfrontosTecnicosF15} from '../src/treinador/confrontosTecnicosF15.js';
const tecnico=(o={})=>({modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,
 mercadoTecnicosIA:{postos:{B:{tecnicoId:'t1',desde:2028},C:{tecnicoId:'t2',desde:2031}},tecnicos:{t1:{id:'t1',nome:'Rival Um',clube:'B'},t2:{id:'t2',nome:'Novo',clube:'C'}}},...o});
const jogo=(o)=>({ano:2030,data:10,competicao:'liga',casa:'A',fora:'B',golsCasa:2,golsFora:1,...o});
test('F15.4: confronto com técnico registrado no momento do jogo, sem contar duas vezes',()=>{
 let t=tecnico();
 t=registrarConfrontoTecnicoF15(t,jogo({partidaId:'x1'}));
 assert.strictEqual(registrarConfrontoTecnicoF15(t,jogo({partidaId:'x1'})),t);
 t=registrarConfrontoTecnicoF15(t,jogo({data:40,casa:'B',fora:'A',golsCasa:3,golsFora:0}));
 t=registrarConfrontoTecnicoF15(t,jogo({data:70,golsCasa:1,golsFora:1,competicao:'Copa'}));
 const r=t.confrontosTecnicosF15.tecnicos.t1;
 assert.deepEqual([r.jogos,r.v,r.e,r.d,r.gp,r.gc],[3,1,1,1,3,5]);assert.equal(r.nome,'Rival Um');
 const k=rankingConfrontosTecnicosF15(t);
 assert.equal(k.maisEnfrentados[0].aproveitamento,44);assert.equal(k.melhor.id,'t1');assert.equal(k.pior,null);
});
test('F15.4: sem técnico confirmado, seleção, placar ausente ou outro modo não registra',()=>{
 const t=tecnico();
 assert.strictEqual(registrarConfrontoTecnicoF15(t,jogo({fora:'C'})),t);
 assert.strictEqual(registrarConfrontoTecnicoF15(t,jogo({fora:'D'})),t);
 assert.strictEqual(registrarConfrontoTecnicoF15(t,jogo({golsFora:null})),t);
 assert.strictEqual(registrarConfrontoTecnicoF15(t,jogo({casa:'X',fora:'B'})),t);
 const s={...t,tipoEquipe:'selecao'};assert.strictEqual(registrarConfrontoTecnicoF15(s,jogo()),s);
 const e={...t,modalidade:'express'};assert.strictEqual(registrarConfrontoTecnicoF15(e,jogo()),e);
 assert.equal(rankingConfrontosTecnicosF15(t),null);
});
