import test from 'node:test';
import assert from 'node:assert/strict';
import {podeVenderAutomaticamenteF8} from '../src/treinador/protecoesMercadoF8.js';
import {fotografiaVinculosHistoria,detalharSaidasMercadoF8} from '../src/simulacao/auditoriaMercadoElencosHistoria.js';
test('IA não pode vender voluntariamente abaixo de onze profissionais nem negociar pelo usuário',()=>{
 const m=new Map([['A',12],['B',11],['C',5],['Humano',30]]);
 assert.equal(podeVenderAutomaticamenteF8('A',m,'Humano'),true);
 m.set('A',11);assert.equal(podeVenderAutomaticamenteF8('A',m,'Humano'),false);
 for(const n of ['B','C','Humano','inexistente'])assert.equal(podeVenderAutomaticamenteF8(n,m,'Humano'),false);
 assert.equal(podeVenderAutomaticamenteF8(null,m,'Humano'),true);
});
test('rastreio diferencia evento confirmado de alteração de vínculo sem registro',()=>{
 const j=(id,extra={})=>({id,nome:id,clubeNome:'CSA',contrato:2,...extra});
 const a={mundo:{jogadores:[j('venda'),j('livre',{contrato:1}),j('sem'),j('apos'),j('fica'),j('ausente')]}};
 const b={tecnico:{ano:2036},mundo:{temporada:10,jogadores:[j('venda',{clubeNome:'B',movimentos:[{ano:2035,temporada:10,tipo:'transferencia',de:'CSA',para:'B'}]}),j('livre',{clubeNome:null,contrato:0,movimentos:[{ano:2035,tipo:'fim-contrato',de:'CSA',para:null}]}),j('sem',{clubeNome:'B'}),j('apos',{aposentado:true}),j('fica')]}};
 const r=detalharSaidasMercadoF8(fotografiaVinculosHistoria(a),b,new Set(['CSA']));
 assert.deepEqual(r.map(x=>x.causa),['transferencia','fim-contrato','sem-movimento-confirmado','aposentadoria','registro-ausente']);assert.equal(r[1].contratoAntes,1);assert.equal(r[1].contratoDepois,0);
});
