import test from 'node:test';
import assert from 'node:assert/strict';
import {poolElegiveisF12,filtrarPoolF12} from '../src/treinador/poolElegiveisF12.js';
const atleta=(id,extra={})=>({id,nome:'José '+id,nac:'BRA',clubeNome:'São Paulo',idade:22,ovr:70,posicao:'MC',...extra});
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',selecoesV2:{selecoes:{BRA:{ano:2030,convocados:[atleta(1)]}}}},mundo:{jogadores:[atleta(1),atleta(2,{idade:19,ovr:80,posicao:'GOL',nacOrigem:'provisoria'}),atleta(3,{suspenso:true}),atleta(4,{nac:'ARG'}),atleta(5,{aposentado:true}),atleta(6),atleta(6,{nac:'ARG'}),atleta(null),atleta(7,{clubeNome:null}),atleta(8,{idade:null,ovr:null})]}};
test('F12 consulta nacionalidade atual, disponibilidade e identidade sem alterar a convocação',()=>{
 const antes=JSON.stringify(c),r=poolElegiveisF12(c);assert.equal(r.atletas.length,5);assert.equal(r.aptos,3);assert.equal(r.provisorios,1);assert.equal(r.duplicados,1);assert.equal(r.atletas.find(x=>x.id==='1').convocado,true);assert.equal(r.atletas.find(x=>x.id==='3').apto,false);assert.equal(r.atletas.find(x=>x.id==='8').ovr,null);assert.equal(JSON.stringify(c),antes);assert.equal(poolElegiveisF12({...c,tecnico:{...c.tecnico,modalidade:'express'}}),null);
});
test('F12 filtros combinados, busca sem acento e ordenação com valores ausentes',()=>{
 const a=poolElegiveisF12(c).atletas;
 assert.equal(filtrarPoolF12(a,{busca:'sao paulo',setor:'GOL',situacao:'apto',idadeMax:'21'})[0].id,'2');
 assert.equal(filtrarPoolF12(a,{situacao:'indisponivel'}).length,2);
 assert.equal(filtrarPoolF12(a,{situacao:'convocado'}).length,1);
 assert.equal(filtrarPoolF12(a,{ordem:'ovr'}).at(-1).id,'8');
 assert.equal(filtrarPoolF12(a,{idadeMax:'23'}).some(x=>x.id==='8'),false);
});
