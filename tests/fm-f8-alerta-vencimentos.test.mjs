import test from 'node:test';
import assert from 'node:assert/strict';
import {alertaVencimentosF8} from '../src/treinador/alertaVencimentosF8.js';
import {fotografiaVinculosHistoria,detalharSaidasMercadoF8} from '../src/simulacao/auditoriaMercadoElencosHistoria.js';
const j=(id,extra={})=>({id,nome:id,clubeNome:'CSA',posicao:'ZAG',contrato:2,...extra});
test('alerta distingue vencimentos, empréstimos e vínculos desconhecidos sem modificar o save',()=>{
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'CSA'},mundo:{temporada:9,jogadores:[...Array.from({length:9},(_,i)=>j('v'+i,{contrato:1})),j('emprestado',{emprestimo:{ateTemporada:10},contrato:1}),j('fica'),j('incerto',{contrato:null}),j('fora',{clubeNome:'B'}),j('retirado',{aposentado:true})]}};
 const antes=JSON.stringify(c),r=alertaVencimentosF8(c);assert.equal(r.atual,12);assert.equal(r.vencimentos,9);assert.equal(r.retornos,1);assert.equal(r.restantes,2);assert.equal(r.incertos,1);assert.equal(r.risco,'critico');assert.equal(JSON.stringify(c),antes);
 assert.equal(alertaVencimentosF8({...c,tecnico:{...c.tecnico,modalidade:'express'}}),null);
});
test('fim de contrato e contratação livre na mesma janela não são confundidos com venda',()=>{
 const a={mundo:{jogadores:[j('x',{contrato:1})]}};
 const b={tecnico:{ano:2036},mundo:{temporada:10,jogadores:[j('x',{clubeNome:'B',contrato:3,movimentos:[{ano:2035,temporada:10,tipo:'fim-contrato',de:'CSA',para:null,valor:0},{ano:2035,temporada:10,tipo:'livre',de:null,para:'B',valor:0}]})]}};
 const [r]=detalharSaidasMercadoF8(fotografiaVinculosHistoria(a),b,new Set(['CSA']));assert.equal(r.causa,'fim-contrato');assert.equal(r.cadeia.length,2);assert.equal(r.para,'B');
});
