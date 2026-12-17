import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarFluxoF11,relatorioFluxoF11} from '../src/treinador/fluxoMercadoF11.js';
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'A'};
test('F11 separa custo inicial, salários futuros e valores ausentes',()=>{
 const novos=[{tipo:'compra',moeda:'EUR',valor:100,custoInicial:115,custoTotal:300},{tipo:'compra',moeda:'EUR',valor:20,opcaoCompra:true},{tipo:'venda',moeda:'EUR',valor:200},{tipo:'renovacao',moeda:'EUR',valor:12},{tipo:'dispensa',moeda:'EUR',valor:5},{tipo:'investimento-base',moeda:'EUR',valor:8},{tipo:'compra',moeda:'EUR',valor:50},{tipo:'venda',moeda:'BRL',valor:500},{tipo:'emprestimo-entrada',moeda:'EUR',valor:0}];
 const x={...t,financasAtividadesF11:registrarFluxoF11(t,novos)};
 const r=relatorioFluxoF11(x),p=r.porCampanha[0];
 assert.equal(p.compras,135);assert.equal(p.vendas,200);assert.equal(p.outros,25);assert.equal(p.saldoDocumentado,40);assert.equal(r.documentadas,6);assert.equal(r.total,8);assert.equal(t.financasAtividadesF11,undefined);
 const y={...x,ano:2031,clube:'B',financasAtividadesF11:registrarFluxoF11({...x,ano:2031,clube:'B'},[{tipo:'venda',moeda:'EUR',valor:10}])};
 assert.equal(relatorioFluxoF11(JSON.parse(JSON.stringify(y))).porCampanha.length,2);
 assert.equal(relatorioFluxoF11({...t,modalidade:'express'}),null);
});
