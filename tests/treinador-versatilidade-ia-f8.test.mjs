import test from 'node:test';
import assert from 'node:assert/strict';
import {MINIMOS_ELENCO,diagnosticarElenco} from '../src/simulacao/profundidadeElenco.js';
import {podeAtuarNaVaga} from '../src/simulacao/escalacaoApta.js';
import {adaptarPosicoesIAHistoria,escolherAdaptacaoIA} from '../src/treinador/versatilidadeIAHistoria.js';
const p=(id,clubeNome,posicao,extra={})=>({id,nome:id,clubeNome,posicao,idade:25,ovr:70,contrato:3,...extra});
const elenco=(nome,ajuste={},extra={})=>Object.entries(MINIMOS_ELENCO).flatMap(([pos,n])=>Array.from({length:n+(ajuste[pos]||0)},(_,i)=>p(nome+pos+i,nome,pos,extra)));
const falta=(js,clubeNome)=>diagnosticarElenco(js,{clubeNome,contarSecundarias:true}).totalFaltante;
const clubes=[{nome:'IA'},{nome:'Humano'}];
test('F8: ponta sobrando aprende a outra ponta e cobre a vaga',()=>{
 const js=elenco('IA',{PE:-1,PD:1}),novo=adaptarPosicoesIAHistoria({jogadores:js,clubes});
 assert.equal(falta(js,'IA'),1);assert.equal(falta(novo,'IA'),0);
 const mudou=novo.filter((x,i)=>x!==js[i]);
 assert.equal(mudou.length,1);assert.equal(mudou[0].posicao,'PD');assert.equal(mudou[0].ovr,70);
 assert.ok(podeAtuarNaVaga(mudou[0],'PE'));assert.equal(js.some(x=>x.posicoesSecundarias),false,'não altera a entrada');
});
test('F8: não descobre uma posição para cobrir outra, nem age em elenco completo',()=>{
 const justo=elenco('IA');assert.equal(adaptarPosicoesIAHistoria({jogadores:justo,clubes}),justo);
 // Falta PE e o excedente é de goleiro: ninguém compatível sobra.
 const semSobra=elenco('IA',{PE:-1,GOL:1});assert.equal(adaptarPosicoesIAHistoria({jogadores:semSobra,clubes}),semSobra);
});
test('F8: um aprendizado por clube por ano, começando pela posição sem ninguém',()=>{
 const js=elenco('IA',{LE:-1,LD:1,MEI:-1,MC:1}),novo=adaptarPosicoesIAHistoria({jogadores:js,clubes});
 assert.equal(novo.filter((x,i)=>x!==js[i]).length,1);
 assert.equal(novo.some(x=>x.posicao==='MC'&&podeAtuarNaVaga(x,'MEI')),true);
 assert.equal(falta(adaptarPosicoesIAHistoria({jogadores:novo,clubes}),'IA'),0,'o restante no ano seguinte');
});
test('F8: elenco do treinador humano nunca é adaptado e emprestado não é escolhido',()=>{
 const js=elenco('Humano',{PE:-1,PD:1});
 assert.equal(adaptarPosicoesIAHistoria({jogadores:js,clubes,clubeControlado:'Humano'}),js);
 assert.equal(escolherAdaptacaoIA(elenco('IA',{PE:-1,PD:1},{emprestimo:{dono:'X'}})),null);
 assert.equal(escolherAdaptacaoIA(elenco('IA',{PE:-1,PD:1},{idade:33})),null);
});
test('F8: escolha é estável, qualquer que seja a ordem do cadastro',()=>{
 const js=elenco('IA',{PE:-1,PD:2});
 assert.deepEqual(escolherAdaptacaoIA(js)?.id,escolherAdaptacaoIA([...js].reverse())?.id);
});
