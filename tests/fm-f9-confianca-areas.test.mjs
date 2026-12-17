import test from 'node:test';
import assert from 'node:assert/strict';
import {confiancaAreasF9,AMOSTRA_MINIMA_F9} from '../src/treinador/confiancaAreasF9.js';
const diag=(o={})=>({clube:'A',confianca:{diretoria:72,torcida:50},meta:{posicao:4},financas:{saldo:100,folha:5,teto:10,margem:5},projecao12m:{primeiroMesNegativo:null},...o});
const tabela=(posicao,jogos)=>[{nome:'B',posicao:1,jogos},{nome:'A',meuClube:true,posicao,jogos}];
test('F9.4: amostra curta não julga a campanha',()=>{
 const r=confiancaAreasF9(diag(),tabela(15,AMOSTRA_MINIMA_F9-1));
 assert.equal(r.areas[0].status,'amostra-curta');assert.equal(r.seguranca,'estavel');assert.equal(r.decisao,false);
});
test('F9.4: campanha abaixo da meta agrava um nível, com motivo explícito',()=>{
 const r=confiancaAreasF9(diag(),tabela(9,12));
 assert.equal(r.areas[0].status,'abaixo');assert.equal(r.seguranca,'observacao');
 assert.ok(r.motivos.some(m=>/5 posição\(ões\) abaixo da meta 4º/.test(m)));
 assert.equal(confiancaAreasF9(diag(),tabela(5,12)).areas[0].status,'atencao');
 assert.equal(confiancaAreasF9(diag(),tabela(2,12)).areas[0].status,'acima');
 assert.equal(confiancaAreasF9(diag({confianca:{diretoria:40}}),tabela(9,12)).seguranca,'pressao');
});
test('F9.4: finanças distinguem pressão, parcial e desconhecido sem mudar a segurança',()=>{
 const p=confiancaAreasF9(diag({financas:{saldo:100,margem:-2},projecao12m:{primeiroMesNegativo:7}}),[]);
 assert.equal(p.areas[1].status,'pressao');assert.match(p.areas[1].motivo,/folha acima do teto.*mês 7/);assert.equal(p.seguranca,'estavel');
 assert.equal(confiancaAreasF9(diag({financas:{saldo:100,margem:null},projecao12m:null}),[]).areas[1].status,'parcial');
 assert.equal(confiancaAreasF9(diag({financas:{saldo:null,margem:null}}),[]).areas[1].status,'indisponivel');
 assert.equal(confiancaAreasF9(diag({meta:null}),tabela(9,12)).areas[0].status,'indisponivel');
 assert.equal(confiancaAreasF9(diag({confianca:{}}),[]).seguranca,null);
 assert.equal(confiancaAreasF9(null),null);
});
