import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {registrarSelecaoCompartilhadaH12,registrarAmistososH12,resumirSelecaoH12,reconciliarSelecaoEncerradaH12} from '../src/jogador/historia2/participacaoSelecao.js';
const c={museuId:'selecao-audit',ano:2030};
const novo=()=>iniciarLivroH6(c,{ano:2030,clube:'Flamengo',copa:{convocado:true,nac:'BRA',label:'Brasil',tipo:'copaMundo'}},{optIn:true});
const campanha=()=>({ano:2030,tipo:'copaMundo',nome:'Copa do Mundo',seed:'copa-audit',usuario:'Brasil',resultado:{jogo:{casa:'Brasil',fora:'Argentina',golsCasa:2,golsFora:1},penaltisPendentes:false}});
const ficha={jogou:true,titular:true,minutos:90,gols:1,assist:1};
test('H12 livro da seleção não modifica registro de clube nem resultado',()=>{
 const a=novo(),cp=campanha();
 const b=registrarSelecaoCompartilhadaH12(a,cp,'jogo1',ficha);
 assert.equal(b.livroH6,a.livroH6);assert.equal(a.livroSelecaoH12,undefined);
 assert.equal(resumirSelecaoH12(b,'BRA').escopos.copaMundo.minutos,90);
 assert.equal(resumirSelecaoH12(b,'POR'),null);
 assert.equal(registrarSelecaoCompartilhadaH12(JSON.parse(JSON.stringify(b)),cp,'jogo1',ficha).livroSelecaoH12.partidas.length,1);
});
test('H12 disputa pendente e agregado não contam como partida; conflito não sobrescreve',()=>{
 const a=novo(),cp=campanha();
 assert.equal(registrarSelecaoCompartilhadaH12(a,{...cp,resultado:{...cp.resultado,penaltisPendentes:true}},'jogo1',ficha),a);
 assert.equal(registrarSelecaoCompartilhadaH12(a,{...cp,resultado:{jogo:{...cp.resultado.jogo,agregado:true}}},'jogo1',ficha),a);
 const b=registrarSelecaoCompartilhadaH12(a,cp,'jogo1',ficha),n=registrarSelecaoCompartilhadaH12(b,cp,'jogo1',{...ficha,gols:0});
 assert.equal(n.livroSelecaoH12.conflito,true);assert.equal(n.livroSelecaoH12.partidas[0].ficha.gols,1);
});
test('H12 amistosos usam súmula real, falta de ficha permanece desconhecida',()=>{
 const a={...novo(),amistososSelecao:{ano:2030,convocado:true,nome:'Amistosos',elenco:{nac:'BRA'},partidas:[{adv:{id:'ARG'},gp:1,gc:0,elenco:{jogadores:[{id:'usuario',minutos:30,titular:false,gols:0,assist:1,nota:7}]}},{adv:{id:'POR'},gp:0,gc:0}]}};
 const b=registrarAmistososH12(a,'BRA'),s=resumirSelecaoH12(b,'BRA').escopos.amistosos;
 assert.deepEqual(s,{partidas:2,fichas:1,jogos:1,minutos:30,gols:0,assistencias:1});
 assert.equal(registrarAmistososH12(b,'BRA'),b);
 assert.equal(registrarAmistososH12(a,'POR'),a);
});
test('H12 sem piloto não registra nada; escopos internacionais são independentes',()=>{
 const a=novo();const {livroH6,...legado}=a;
 assert.equal(registrarSelecaoCompartilhadaH12(legado,campanha(),'jogo1',ficha),legado);
 let b=registrarSelecaoCompartilhadaH12(a,campanha(),'jogo1',ficha);
 b={...b,copa:{...b.copa,tipo:'continentalSelecao'}};
 b=registrarSelecaoCompartilhadaH12(b,{...campanha(),tipo:'continentalSelecao',nome:'Copa continental'},'jogo1',{jogou:false,minutos:0,gols:0,assist:0});
 const s=resumirSelecaoH12(b,'BRA').escopos;
 assert.equal(s.copaMundo.jogos,1);assert.equal(s.continentalSelecao.jogos,0);
 assert.equal(s.continentalSelecao.minutos,0);
});

test('H12 Copa de 48 seleções: mesma campanha com e sem livro piloto',async()=>{
 const {criarJogador}=await import('../src/jogador/rapido.js');
 const {iniciarCopaCompartilhada,escolherCopaCompartilhada,chaveCopaCompartilhada}=await import('../src/jogador/copaSelecaoCompartilhada.js');
 const {decisaoCopa}=await import('../src/treinador/copasEscolha.js');
 const atleta=criarJogador({nome:'Auditoria Copa H12',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'COPA-48-H12-2030'});
 atleta.ano=2030;atleta.idade=24;atleta.museuId='h12-copa-real';
 const card={ano:2030,jogos:35,gols:11,assist:6,share:.8,clube:'Flamengo',posicao:'ATA',
  selecao:{convocado:true,resultado:'Convocado',gols:0,assist:0},titulos:[],destaques:[],
  copa:{ano:2030,nome:'Copa do Mundo',tipo:'copaMundo',nac:'BRA',label:'Brasil',fs:83,ovr:89,corte:77,titular:true,convocado:true,etapa:'grupos',fase:0,elenco:{jogadores:[]},efeitos:{moral:0,fama:0,fria:0},jogos:[],gols:0,assist:0,fim:false}};
 let legado=iniciarCopaCompartilhada(atleta,card),piloto=iniciarLivroH6(atleta,JSON.parse(JSON.stringify(legado)),{optIn:true});
 for(let i=0;i<90&&!legado.copa.fim;i++){
  const d=decisaoCopa(legado.copaCompartilhada),chave=chaveCopaCompartilhada(legado);
  const op=d?.penaltis?'canto':d?'controlar':'continuar';
  const prox=escolherCopaCompartilhada(legado,chave,op);assert.notEqual(prox,legado);
  legado=JSON.parse(JSON.stringify(prox));piloto=JSON.parse(JSON.stringify(escolherCopaCompartilhada(piloto,chave,op)));
  const {livroH6,livroSelecaoH12,...resto}=piloto;assert.deepEqual(resto,legado);
 }
 assert.equal(legado.copa.fim,true);assert.equal(piloto.copa.fim,true);
 const livro=piloto.livroSelecaoH12,s=resumirSelecaoH12(piloto,'BRA').escopos.copaMundo;
 assert.equal(s.partidas,legado.copa.jogos.length);
 const automaticas=legado.copa.jogos.filter(j=>j.fase==='Disputa do terceiro lugar').length;
 assert.equal(s.fichas,s.partidas-automaticas);
 assert.equal(livro.partidas.filter(p=>p.origem==='arquivo-oficial'&&p.ficha===null).length,automaticas);
 assert.equal(s.gols,legado.copaEstatisticas.gols);assert.equal(s.assistencias,legado.copaEstatisticas.assist);
 assert.equal(new Set(livro.partidas.map(p=>p.id)).size,s.partidas);assert.equal(livro.conflito??false,false);
});

test('H12 bronze automático mantém placar oficial e ficha desconhecida',()=>{
 const cp=campanha(),a=registrarSelecaoCompartilhadaH12(novo(),cp,'jogo1',ficha);
 const fim={...cp,fase:'fim',resultado:null,jogosUsuario:[cp.resultado.jogo,{casa:'França',fora:'Brasil',golsCasa:1,golsFora:2,fase:'Disputa do terceiro lugar'}]};
 const b=reconciliarSelecaoEncerradaH12(a,fim),s=resumirSelecaoH12(b,'BRA').escopos.copaMundo;
 assert.deepEqual(s,{partidas:2,fichas:1,jogos:1,minutos:90,gols:1,assistencias:1});
 assert.equal(b.livroSelecaoH12.partidas[1].ficha,null);
 assert.equal(b.livroSelecaoH12.partidas[1].adversario,'França');
 assert.equal(b.livroH6,a.livroH6);
 assert.equal(reconciliarSelecaoEncerradaH12(b,fim),b);
 assert.deepEqual(reconciliarSelecaoEncerradaH12(JSON.parse(JSON.stringify(b)),fim),b);
});
test('H12 arquivo oficial divergente marca conflito e não recupera estatísticas',()=>{
 const cp=campanha(),a=registrarSelecaoCompartilhadaH12(novo(),cp,'jogo1',ficha);
 const fim={...cp,fase:'fim',resultado:null,jogosUsuario:[{...cp.resultado.jogo,golsCasa:3}]};
 const b=reconciliarSelecaoEncerradaH12(a,fim);
 assert.equal(b.livroSelecaoH12.conflito,true);
 assert.equal(b.livroSelecaoH12.partidas,a.livroSelecaoH12.partidas);
 assert.equal(reconciliarSelecaoEncerradaH12(a,{...fim,fase:'mata'}),a);
});
