import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticoFormacaoF9,areaFormacaoF9} from '../src/treinador/diagnosticoFormacaoF9.js';
import {diagnosticoDiretoriaF9} from '../src/treinador/diagnosticoDiretoriaF9.js';
import {confiancaAreasF9} from '../src/treinador/confiancaAreasF9.js';
const academia=()=>({ultimoAno:2030,estrutura:64,candidatos:[{id:1},{id:'1'},{id:2}],promocoes:[{id:5,ano:2027},{id:6,ano:2028},{id:7,ano:2030},{id:'7',ano:2030},{id:8,ano:2031}],projetoEstrutura:{alvo:69,anoConclusao:2031,custo:100}});
test('F9.4: apresenta dados da academia vigente e deduplica as promoções sem inventar meta',()=>{
 const a=academia(),antes=JSON.stringify(a),f=diagnosticoFormacaoF9(a,2030);
 assert.deepEqual(f,{estrutura:64,candidatos:2,promocoesRegistradas:[{ano:2028,total:1},{ano:2029,total:0},{ano:2030,total:1}],projeto:{alvo:69,anoConclusao:2031}});
 const area=areaFormacaoF9({formacao:f});assert.equal(area.status,'informativo');assert.match(area.motivo,/Sem meta de formação pactuada/);assert.equal(JSON.stringify(a),antes);
});
test('F9.4: distingue academia ausente, desatualizada e dados incompletos',()=>{
 assert.equal(diagnosticoFormacaoF9(null,2030),null);assert.equal(diagnosticoFormacaoF9(academia(),2031),null);
 assert.deepEqual(diagnosticoFormacaoF9({ultimoAno:2030},2030),{estrutura:null,candidatos:null,promocoesRegistradas:null,projeto:null});
 assert.equal(areaFormacaoF9({formacao:null}).status,'indisponivel');
 assert.equal(areaFormacaoF9({formacao:diagnosticoFormacaoF9({ultimoAno:2030},2030)}).status,'indisponivel');
});
test('F9.4: diagnóstico institucional inclui a academia do clube sem alterar segurança nem save',()=>{
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,diretoria:80},mundo:{academiasV2:{A:academia(),B:{ultimoAno:2030,estrutura:99}}}};
 const antes=JSON.stringify(c),d=diagnosticoDiretoriaF9(c),r=confiancaAreasF9(d);
 assert.equal(d.formacao.estrutura,64);assert.equal(r.areas[2].area,'desenvolvimento');assert.equal(r.areas[2].status,'informativo');assert.equal(r.seguranca,'estavel');assert.equal(r.decisao,false);assert.ok(!r.motivos.includes(r.areas[2].motivo));assert.equal(JSON.stringify(c),antes);
 assert.equal(diagnosticoDiretoriaF9({...c,tecnico:{...c.tecnico,modalidade:'express'}}),null);
});
