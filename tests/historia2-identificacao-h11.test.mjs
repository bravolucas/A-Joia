import test from 'node:test';
import assert from 'node:assert/strict';
import {identificacaoClubesH11,nivelIdentificacaoH11,efeitoJanelaIdentificacaoH11} from '../src/jogador/historia2/identificacaoH11.js';

const temporada=(clube,{jogos=30,gols=10,titulos=0}={})=>({clube,jogos,gols,titulos:Array.from({length:titulos},()=>({tipo:'liga'}))});
const lenda={clubeNome:'Santos',torcida:{Santos:95,Bahia:40},jornada:{capitao:{clube:'Santos',desde:2030}},
 temporadas:[...Array(6).fill(temporada('Santos',{titulos:1})),temporada('Bahia',{jogos:10,gols:1})]};

test('H11 níveis e ordem (atual primeiro)',()=>{
 assert.equal(nivelIdentificacaoH11(90).id,'lenda');assert.equal(nivelIdentificacaoH11(60).id,'idolo');
 assert.equal(nivelIdentificacaoH11(35).id,'querido');assert.equal(nivelIdentificacaoH11(5).id,'visitante');
 const l=identificacaoClubesH11(lenda);
 assert.equal(l[0].clube,'Santos');assert.equal(l[0].atual,true);assert.equal(l[0].nivel,'lenda');assert.ok(l[0].capitao);
 assert.equal(l[1].nivel,'visitante');
 assert.ok(l.every(x=>x.pontos>=0&&x.pontos<=100));
 const novo=identificacaoClubesH11({clubeNome:'Grêmio',torcida:{},temporadas:[]});
 assert.equal(novo.length,1);assert.equal(novo[0].nivel,'visitante');
 assert.deepEqual(identificacaoClubesH11(null),[]);
});

test('H11 efeito na janela só para ídolo ou lenda',()=>{
 assert.equal(efeitoJanelaIdentificacaoH11(lenda,'sair').torcida,-12);
 assert.equal(efeitoJanelaIdentificacaoH11(lenda,'recusar').torcida,4);
 assert.equal(efeitoJanelaIdentificacaoH11({...lenda,clubeNome:'Bahia'},'sair'),null);
 assert.equal(efeitoJanelaIdentificacaoH11(lenda,'outra'),null);
});
