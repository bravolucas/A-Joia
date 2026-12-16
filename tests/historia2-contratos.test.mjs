import test from 'node:test';
import assert from 'node:assert/strict';
import {SAVE_HISTORIA,SAVE_TREINADOR,SAVE_EXPRESS,SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {elegivelHistoria2,projetarAtletaHistoria2,criarRegistroHistoria2,habilitarHistoria2,historia2Ativa,registrarHistoria2} from '../src/jogador/historia2/contratos.js';

const legado=()=>({v:1,etapa:'calendario',c:{museuId:'carreira-a',codigo:'SEED',nome:'Atleta teste',nac:'BRA',posicao:'ATA',idade:19,ano:2029,attrs:{finalizacao:70},clubeNome:'A',temporadas:[{ano:2028,gols:5}],totais:{gols:5}},card:{ano:2029}});
const entrada=(dados={minutos:0,gols:0})=>({tipo:'participacao',atletaId:'carreira-a',idOrigem:'partida-2029-001',ano:2029,dados});
test('legado intacto sem opt-in; ativação aditiva sem modificar a entrada',()=>{
 const s=legado(),antes=JSON.stringify(s);
 assert.equal(habilitarHistoria2(s,SAVE_HISTORIA),s);
 const novo=habilitarHistoria2(s,SAVE_HISTORIA,{optIn:true});
 assert.equal(JSON.stringify(s),antes);
 assert.equal(novo.card,s.card); assert.equal(novo.c.temporadas,s.c.temporadas);
 assert.equal(historia2Ativa(novo,SAVE_HISTORIA),true);
 assert.equal(habilitarHistoria2(novo,SAVE_HISTORIA,{optIn:true}),novo);
});
test('isolamento de modos, aposentadoria e saves incompatíveis',()=>{
 const s=legado();
 for(const chave of [SAVE_TREINADOR,SAVE_EXPRESS,SAVE_EXPRESS_ANUAL,undefined]){
  assert.equal(elegivelHistoria2(s,chave),false);
  assert.equal(habilitarHistoria2(s,chave,{optIn:true}),s);
 }
 for(const x of [null,{...s,v:2},{...s,etapa:'fim'},{...s,etapa:'tecnico'},{...s,c:{...s.c,tecnico:{}}},{...s,c:{...s.c,aposentado:true}},{...s,c:{...s.c,attrs:null}}]){
  assert.equal(habilitarHistoria2(x,SAVE_HISTORIA,{optIn:true}),x);
 }
});
test('extensão desconhecida ou desligada preservada',()=>{
 for(const h of [null,{versao:2,ativo:true,registros:[]},{versao:1,ativo:false,registros:[]}]){
  const s=legado();s.c.historia2=h;
  assert.equal(habilitarHistoria2(s,SAVE_HISTORIA,{optIn:true}),s);
  assert.equal(registrarHistoria2(s,SAVE_HISTORIA,entrada()),s);
 }
});
test('projeção não inventa ID nem atributos; empréstimo usa destino',()=>{
 const p=projetarAtletaHistoria2({codigo:'SEED',clubeNome:'A',emprestimo:{destino:'B'}});
 assert.equal(p.id,null);assert.equal(p.clube,'B');assert.equal(p.atributos,null);
 const s=legado(),p2=projetarAtletaHistoria2(s.c);
 assert.equal(p2.id,'carreira-a');assert.deepEqual(p2.atributos,{finalizacao:70});
 p2.atributos.finalizacao=99;assert.equal(s.c.attrs.finalizacao,70);
});
test('chaves canônicas obrigatórias, zero distinto de ausência',()=>{
 const x=criarRegistroHistoria2(entrada());
 assert.deepEqual(x.dados,{minutos:0,gols:0,assistencias:null,nota:null});
 assert.throws(()=>criarRegistroHistoria2({...entrada(),idOrigem:''}));
 assert.throws(()=>criarRegistroHistoria2({...entrada(),atletaId:null}));
 assert.notEqual(x.chave,criarRegistroHistoria2({...entrada(),ano:2030}).chave);
});
test('registro idempotente após serialização, conflito e outra carreira rejeitados',()=>{
 const s=habilitarHistoria2(legado(),SAVE_HISTORIA,{optIn:true});
 const n=registrarHistoria2(s,SAVE_HISTORIA,entrada());
 assert.equal(s.c.historia2.registros.length,0);
 assert.equal(n.c.totais,s.c.totais);
 const carregado=JSON.parse(JSON.stringify(n));
 assert.equal(registrarHistoria2(carregado,SAVE_HISTORIA,entrada()),carregado);
 assert.throws(()=>registrarHistoria2(carregado,SAVE_HISTORIA,entrada({minutos:90})),/Conflito/);
 assert.throws(()=>registrarHistoria2(n,SAVE_HISTORIA,{...entrada(),atletaId:'outra'}),/outra carreira/);
 assert.equal(n.c.historia2.registros.length,1);
});
test('contratos de evento, oferta e progresso não fabricam dados',()=>{
 const base={atletaId:'a',idOrigem:'origem',ano:2029};
 for(const [tipo,dados,esperado] of [
  ['evento',{categoria:'lesao'},{categoria:'lesao',escolha:null}],
  ['oferta',{clube:'B',salarioAnual:0},{clube:'B',estado:null,salarioAnual:0,moeda:null}],
  ['progresso',{atributo:'passe',antes:65,depois:66},{atributo:'passe',antes:65,depois:66}]
 ]) assert.deepEqual(criarRegistroHistoria2({...base,tipo,dados}).dados,esperado);
});
