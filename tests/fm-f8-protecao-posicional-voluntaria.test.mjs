import test from 'node:test';
import assert from 'node:assert/strict';
import {podeVenderPosicionalmenteF8} from '../src/treinador/protecoesMercadoF8.js';
test('F8: limites de venda voluntária preservam clube humano e posições carentes',()=>{
 const ocupacao=new Map([['A',21],['B',22],['C',11],['D',12],['H',30]]);
 assert.equal(podeVenderPosicionalmenteF8('A',ocupacao,'H',false),false);
 assert.equal(podeVenderPosicionalmenteF8('A',ocupacao,'H',true),true);
 assert.equal(podeVenderPosicionalmenteF8('B',ocupacao,'H',false),true);
 assert.equal(podeVenderPosicionalmenteF8('C',ocupacao,'H',true),false);
 assert.equal(podeVenderPosicionalmenteF8('D',ocupacao,'H',false),false);
 assert.equal(podeVenderPosicionalmenteF8('D',ocupacao,'H',true),true);
 assert.equal(podeVenderPosicionalmenteF8('H',ocupacao,'H',true),false);
 assert.equal(podeVenderPosicionalmenteF8('ausente',ocupacao,'H',true),false);
 assert.equal(podeVenderPosicionalmenteF8(null,ocupacao,'H',false),true);
 assert.equal(ocupacao.get('A'),21);
});

import {planejarReforcosTreinadorIA} from '../src/treinador/planejamentoElencosIA.js';
test('F8: empréstimo emergencial não desloca carência para outro elenco vulnerável',()=>{
 function executar(excedente){
  const clubes=['A','B'].map(nome=>({nome,forca:70,liga:'brasileirao'}));
  const posA=['GOL','LD','LE','ZAG','ZAG','VOL','MC','MEI','PD','ATA'];
  const posB=['GOL','GOL','GOL','LD','LD','LE','LE','ZAG','ZAG','ZAG','ZAG','VOL','VOL','MC','MC'];
  if(excedente)posB.push('MC');
  const jogadores=[...posA.map((posicao,i)=>({id:'a'+i,clubeNome:'A',posicao})),...posB.map((posicao,i)=>({id:'b'+i,clubeNome:'B',posicao}))].map(p=>({...p,idade:24,ovr:70,contrato:3,salario:100,liga:'brasileirao'}));
  const negocios=planejarReforcosTreinadorIA({jogadores,clubes,caixa:{A:0,B:0},projetos:{A:{teto:100000},B:{teto:100000}},ano:2030,temporada:1,historia:true,maxCompras:1,mover:()=>{throw Error('Compra inesperada');},ceder:(p,c)=>{p.clubeNome=c.nome;p.emprestimo={origem:'B'};}});
  return {negocios,jogadores};
 }
 const sem=executar(false);assert.equal(sem.negocios.length,0);assert.equal(sem.jogadores.filter(p=>p.clubeNome==='A').length,10);
 const com=executar(true);assert.equal(com.negocios.length,1);assert.equal(com.negocios[0].tipo,'emprestimo');assert.equal(com.negocios[0].posicao,'MC');
 assert.equal(com.jogadores.filter(p=>p.clubeNome==='A').length,11);assert.equal(com.jogadores.filter(p=>p.clubeNome==='B'&&p.posicao==='MC').length,2);
});
