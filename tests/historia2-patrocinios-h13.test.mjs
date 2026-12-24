import test from 'node:test';
import assert from 'node:assert/strict';
import {ofertasPatrocinioH13,assinarPatrocinioH13,patrocinioVigenteH13,receitaPatrocinioH13,fatorImprensaH13} from '../src/jogador/historia2/patrociniosH13.js';
import {projetarFinancasH13} from '../src/jogador/historia2/formacaoSelecaoFinancas.js';
const atleta=(fama,extra={})=>({ano:2030,idade:24,fama,temporadas:[],...extra});
test('H13 ofertas crescem com a fama e somem com patrocínio vigente',()=>{
 assert.deepEqual(ofertasPatrocinioH13(atleta(10)),[],'abaixo de fama 20 as marcas não procuram');
 const a=ofertasPatrocinioH13(atleta(20)),b=ofertasPatrocinioH13(atleta(80));
 assert.equal(a.length,3);assert.ok(b[0].anual>a[0].anual*30);assert.ok(a[0].anual>=30&&a[0].anual<=60);
 assert.deepEqual(ofertasPatrocinioH13(atleta(50,{idade:16})),[]);
 assert.deepEqual(ofertasPatrocinioH13(atleta(50,{tecnico:{}})),[]);
 const c=assinarPatrocinioH13(atleta(60),'estavel');
 assert.equal(c.patrocinioH13.anos,3);assert.deepEqual(ofertasPatrocinioH13(c),[]);
 assert.ok(patrocinioVigenteH13(c,2032));assert.equal(patrocinioVigenteH13(c,2033),null);
 assert.equal(assinarPatrocinioH13(c,'imagem'),c,'não assina dois ao mesmo tempo');
 assert.equal(assinarPatrocinioH13(atleta(60),'inexistente').patrocinioH13,undefined);
});
test('H13 receita com bônus por gol e fama da marca de imagem',()=>{
 const d=assinarPatrocinioH13(atleta(60),'desempenho');
 const r=receitaPatrocinioH13(d,2030,10);assert.equal(r.bonus,Math.round(d.patrocinioH13.anual*0.02*10));assert.equal(r.valor,d.patrocinioH13.anual+r.bonus);
 assert.equal(receitaPatrocinioH13(d,2035,10),null);
 const i=assinarPatrocinioH13(atleta(60),'imagem');assert.equal(receitaPatrocinioH13(i,2030,0).fama,3);
 assert.equal(fatorImprensaH13(atleta(10)),1,'sem partidas, imprensa neutra');
});
test('H13 extrato concilia com patrocínio',()=>{
 const c={ano:2031,temporadas:[{ano:2030,clube:'X',patrimonio:500,ganhos:{salario:100,bonus:10,patrocinio:50,marcaPatrocinio:'Banco Alicerce',comissao:11,manutencao:0,total:149}}]};
 const f=projetarFinancasH13(c);assert.equal(f.extrato[0].conciliado,true);assert.equal(f.extrato[0].patrocinio,50);
});
