import test from 'node:test';
import assert from 'node:assert/strict';
import {anosNoClubeExpress,interesseRenovacaoExpress} from '../src/jogador/express/mercado.js';
import {avaliarDiretoriaExpress} from '../src/jogador/express/universoTecnico.js';
const taxa=(perfil,extra={})=>{let n=0;for(let i=0;i<1000;i++)if(interesseRenovacaoExpress({perfil:{codigo:'fica-'+i,...perfil},atual:{nome:'A',forca:75},ultima:{nota:6.6,jogos:30},ano:2030,...extra}))n++;return n/1000;};
test('contrato: o clube não dispensa o jogador nas primeiras temporadas',()=>{
 assert.equal(taxa({idade:25,ovr:60},{anosNoClube:1}),1);assert.equal(taxa({idade:25,ovr:60},{anosNoClube:2}),1);
 assert.equal(taxa({idade:34,ovr:60},{anosNoClube:1}),1);assert.ok(taxa({idade:34,ovr:60},{anosNoClube:2})<.8);
});
test('depois do contrato, quem rende quase sempre pode ficar e quem ficou para trás pode sair',()=>{
 assert.ok(taxa({idade:27,ovr:75},{anosNoClube:3})>=.88);assert.ok(taxa({idade:36,ovr:62},{anosNoClube:6})<=.6);
});
test('anos no clube contam só a passagem atual, sem o empréstimo',()=>{
 const t=(clube,emprestimo)=>({clube,emprestimo});
 assert.equal(anosNoClubeExpress([t('A'),t('B'),t('A'),t('A')],'A'),2);assert.equal(anosNoClubeExpress([t('A','B'),t('A')],'A'),1);assert.equal(anosNoClubeExpress([],'A'),0);
});
test('treinador: cair com time candidato à queda não demite na estreia; derrubar time forte demite',()=>{
 const clube={nome:'Clube Teste'},linha={jogos:38,posicao:20};
 assert.equal(avaliarDiretoriaExpress({clube,linha,esperado:18,acesso:'Rebaixamento',titulos:[],estreia:true}).demitido,false);
 assert.equal(avaliarDiretoriaExpress({clube,linha,esperado:5,acesso:'Rebaixamento',titulos:[],estreia:true}).demitido,true);
 assert.equal(avaliarDiretoriaExpress({clube,linha,esperado:18,acesso:'Rebaixamento',titulos:[],dirAnterior:20}).demitido,true);
});
