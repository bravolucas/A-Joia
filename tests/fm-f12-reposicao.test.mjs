import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticoSelecaoF12} from '../src/treinador/diagnosticoSelecaoF12.js';
const a=(id,posicao,ovr,extra={})=>({id,nome:'J'+id,nac:'BRA',posicao,ovr,idade:27,clubeNome:'X',...extra});
test('F12.3: sugere reposição do mesmo setor, sem repetir e sem alterar a convocação',()=>{
 const conv=[a(1,'ZAG',80),a(2,'ZAG',79),a(3,'ATA',82),a(4,'GOL',78)];
 const mundo=[{...conv[0],lesao:{jogosRestantes:3}},{...conv[1],suspenso:true},conv[2],conv[3],
  a(10,'ZAG',77),a(11,'LD',76),a(12,'ATA',90),a(13,'ZAG',85,{nac:'ARG'}),a(14,'ZAG',84,{aposentado:true})];
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',selecoesV2:{selecoes:{BRA:{ano:2030,convocados:conv}}}},mundo:{jogadores:mundo}};
 const antes=JSON.stringify(c),d=diagnosticoSelecaoF12(c);
 assert.equal(JSON.stringify(c),antes);
 assert.deepEqual(d.reposicoes.map(r=>[r.sai.id,r.entra?.id]),[['1',10],['2',11]]);
 assert.ok(d.reposicoes.every(r=>r.setor==='DEF'));
});
test('F12.3: sem candidato no setor, informa ausência em vez de improvisar',()=>{
 const conv=[a(1,'GOL',80)];
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',selecoesV2:{selecoes:{BRA:{ano:2030,convocados:conv}}}},mundo:{jogadores:[{...conv[0],lesao:{jogosRestantes:2}},a(5,'ZAG',90)]}};
 assert.deepEqual(diagnosticoSelecaoF12(c).reposicoes,[{sai:{id:'1',nome:'J1',posicao:'GOL'},entra:null,setor:'GOL'}]);
});
