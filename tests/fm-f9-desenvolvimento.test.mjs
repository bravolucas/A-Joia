import test from 'node:test';
import assert from 'node:assert/strict';
import {desenvolvimentoF9,IDADE_JOVEM_F9} from '../src/treinador/desenvolvimentoF9.js';
import {confiancaAreasF9} from '../src/treinador/confiancaAreasF9.js';
const t=(meses,extra={})=>({clube:'X',ano:2030,acompanhamentoMensalF2:{versao:1,clube:'X',ano:2030,meses,partidas:[],treinos:[]},...extra});
const idades=new Map([['1',19],['2',21],['3',30],['4',25]]);
test('F9 desenvolvimento: participação de jovens nos minutos registrados',()=>{
 const r=desenvolvimentoF9(t({0:{observados:2,minutosPossiveis:180,minutos:{1:90,3:180,4:90}},1:{observados:1,minutosPossiveis:90,minutos:{2:45,3:90,9:45}}}),idades);
 assert.equal(r.status,'informativo');assert.equal(r.partidas,3);
 assert.equal(r.minutosTotais,540);assert.equal(r.minutosJovens,135);assert.equal(r.participacaoJovens,25);
 assert.equal(r.atletasJovens,2,'19 e 21 anos contam; 25 e 30 não');assert.equal(r.minutosSemIdade,45);
 assert.equal(IDADE_JOVEM_F9,21);
});
test('F9 desenvolvimento: amostra curta, outro clube/ano e ausência não inventam número',()=>{
 assert.equal(desenvolvimentoF9(t({0:{observados:2,minutosPossiveis:180,minutos:{1:90}}}),idades).status,'amostra-curta');
 assert.equal(desenvolvimentoF9(t({0:{observados:5,minutosPossiveis:450,minutos:{1:90}}},{ano:2031}),idades).status,'indisponivel');
 assert.equal(desenvolvimentoF9({clube:'X',ano:2030},idades).status,'indisponivel');
});
test('F9 desenvolvimento: área informativa não pesa na segurança no cargo',()=>{
 const d={clube:'X',meta:null,confianca:{diretoria:80},financas:{saldo:100,margem:5},projecao12m:{primeiroMesNegativo:null},desenvolvimento:{status:'informativo',participacaoJovens:2.5,atletasJovens:1,partidas:10}};
 const r=confiancaAreasF9(d,[]);
 const a=r.areas.find(x=>x.area==='desenvolvimento');
 assert.equal(a.status,'informativo');assert.match(a.motivo,/2,5%/);
 assert.equal(r.seguranca,'estavel');assert.ok(!r.motivos.some(m=>/21 anos/.test(m)));
 assert.equal(confiancaAreasF9({...d,desenvolvimento:undefined},[]).areas[2].status,'indisponivel');
});
