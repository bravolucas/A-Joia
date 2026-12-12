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

test('rastreio não confunde saída antiga com novo movimento, mesmo se o registro não era o último',()=>{
 const antiga={ano:2035,tipo:'transferencia',de:'CSA',para:'B'};
 const volta={ano:2035,tipo:'transferencia',de:'B',para:'CSA'};
 const jogador={id:'p',nome:'P',clubeNome:'CSA',contrato:2,movimentos:[antiga,volta]};
 const antes=fotografiaVinculosHistoria({mundo:{jogadores:[jogador]}});
 const depois={tecnico:{ano:2036},mundo:{temporada:10,jogadores:[{...jogador,clubeNome:'B',movimentos:[{para:'B',de:'CSA',tipo:'transferencia',ano:2035},volta]}]}};
 const [saida]=detalharSaidasMercadoF8(antes,depois,new Set(['CSA']));
 assert.equal(saida.causa,'sem-movimento-confirmado');
 assert.equal(saida.movimento,null);
 depois.mundo.jogadores[0].movimentos.push({ano:2036,temporada:10,tipo:'transferencia',de:'CSA',para:'B'});
 const [confirmada]=detalharSaidasMercadoF8(antes,depois,new Set(['CSA']));
 assert.equal(confirmada.causa,'transferencia');
 assert.equal(confirmada.movimento.ano,2036);
});

test('fim de contrato seguido de assinatura livre comprova a cadeia sem inventar venda',()=>{
 const p={id:'p',nome:'P',clubeNome:'A',contrato:1,movimentos:[]};
 const antes=fotografiaVinculosHistoria({mundo:{jogadores:[p]}});
 const fim={ano:2035,tipo:'fim-contrato',de:'A',para:null};
 const livre={ano:2035,temporada:10,tipo:'livre',de:null,para:'B'};
 const c={tecnico:{ano:2036},mundo:{temporada:10,jogadores:[{...p,clubeNome:'B',contrato:3,movimentos:[fim,livre]}]}};
 const [s]=detalharSaidasMercadoF8(antes,c,new Set(['A']));
 assert.equal(s.causa,'fim-contrato-recontratacao-livre');assert.deepEqual(s.cadeia,[fim,livre]);
 c.mundo.jogadores[0].movimentos=[livre];
 assert.equal(detalharSaidasMercadoF8(antes,c,new Set(['A']))[0].causa,'sem-movimento-confirmado');
 c.mundo.jogadores[0].movimentos=[livre,fim];
 assert.equal(detalharSaidasMercadoF8(antes,c,new Set(['A']))[0].causa,'sem-movimento-confirmado');
});
