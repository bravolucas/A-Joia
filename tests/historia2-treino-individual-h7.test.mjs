import test from 'node:test';
import assert from 'node:assert/strict';
import {focosTreinoH7,escolherFocoTreinoH7,PESO_FOCO_H7} from '../src/jogador/historia2/preparacao.js';
import {projetarEvolucaoH4} from '../src/jogador/historia2/desenvolvimento.js';

const attrs=['velocidade','finalizacao','passe','drible','defesa','fisico'];
const base=Object.fromEntries(attrs.map(a=>[a,60]));
const livro=(idade,foco=null)=>({versao:1,posicao:'ATA',idade,perfil:'regular',base,tetos:Object.fromEntries(attrs.map(a=>[a,85])),foco,
 meses:Array.from({length:6},(_,i)=>({mes:i+1,minutosPossiveis:360,minutosObservados:360,minutosAtleta:300,treino:.6,indisponibilidade:0}))});

test('H7 focos por posição e escolha única por temporada',()=>{
 assert.deepEqual(focosTreinoH7('ATA'),['finalizacao','fisico','drible']);
 assert.deepEqual(focosTreinoH7('XYZ'),[]);
 const card={ano:2027};
 assert.equal(escolherFocoTreinoH7(card,'ATA','defesa'),card,'foco fora da posição é recusado');
 const k=escolherFocoTreinoH7(card,'ATA','finalizacao');
 assert.deepEqual(k.focoH7,{versao:1,ano:2027,atributo:'finalizacao'});
 assert.equal(escolherFocoTreinoH7(k,'ATA','fisico'),k,'não troca no meio da temporada');
 const proximo=escolherFocoTreinoH7({...k,ano:2028},'ATA','fisico');
 assert.equal(proximo.focoH7.atributo,'fisico','nova temporada, nova escolha');
 assert.equal(PESO_FOCO_H7.foco+5*PESO_FOCO_H7.demais,6,'soma neutra');
});

test('H7 foco acelera o atributo escolhido, desacelera os demais e soma perto de neutro',()=>{
 const sem=projetarEvolucaoH4(livro(19)),com=projetarEvolucaoH4(livro(19,'finalizacao'));
 assert.equal(com.foco,'finalizacao');assert.equal(sem.foco,null);
 assert.ok(com.saldo.finalizacao>sem.saldo.finalizacao*1.2);
 for(const a of attrs.filter(a=>a!=='finalizacao'))assert.ok(com.saldo[a]<sem.saldo[a]);
 const total=x=>attrs.reduce((s,a)=>s+x.saldo[a],0);
 assert.ok(Math.abs(total(com)-total(sem))<0.15*total(sem),'o foco redistribui, não cria evolução');
});

test('H7 foco reduz a perda do atributo na veterania',()=>{
 const sem=projetarEvolucaoH4(livro(34)),com=projetarEvolucaoH4(livro(34,'fisico'));
 assert.ok(com.saldo.fisico>sem.saldo.fisico,'perde menos físico');
 assert.equal(com.saldo.passe,sem.saldo.passe,'perda dos outros atributos não muda');
});
