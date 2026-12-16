import test from 'node:test';
import assert from 'node:assert/strict';
import {criarLivroH4,registrarMesH4,projetarEvolucaoH4,perfilCrescimentoH4} from '../src/jogador/historia2/desenvolvimento.js';
import {diagnosticarTitularidadeH5,compararTecnicoH5} from '../src/jogador/historia2/titularidade.js';
import {planejarPreparacaoH7} from '../src/jogador/historia2/preparacao.js';
const campos=['velocidade','drible','finalizacao','passe','defesa','fisico'];
const c=()=>({museuId:'carreira',ano:2030,idade:20,posicao:'ATA',clubeNome:'A',attrs:Object.fromEntries(campos.map(a=>[a,60])),potencial:Object.fromEntries(campos.map(a=>[a,90]))});
const mes=(n=1,extra={})=>({atletaId:'carreira',ano:2030,mes:n,encerrada:true,partidas:4,fichas:4,minutosPossiveis:360,minutosObservados:360,minutosAtleta:270,treino:.7,indisponibilidade:0,...extra});
test('H4 não imputa mês incompleto ou ausência de evidência',()=>{
 const s=c(),l=criarLivroH4(s);assert.ok(l);
 for(const x of [mes(1,{encerrada:false}),mes(1,{fichas:1}),mes(1,{minutosAtleta:400}),mes(1,{atletaId:'outra'}),mes(1,{ano:2031}),mes(1,{treino:undefined})])assert.equal(registrarMesH4(l,x),l);
 assert.deepEqual(projetarEvolucaoH4(l).atributos,s.attrs);
 assert.equal(criarLivroH4({...s,museuId:null}),null);
});
test('H4 repetição idempotente, conflito rejeitado e resultado determinístico',()=>{
 const l=criarLivroH4(c()),a=registrarMesH4(l,mes()),b=JSON.parse(JSON.stringify(a));
 assert.equal(registrarMesH4(b,mes()),b);assert.throws(()=>registrarMesH4(b,mes(1,{minutosAtleta:180})),/Conflito/);
 assert.equal(l.meses.length,0);assert.deepEqual(projetarEvolucaoH4(a),projetarEvolucaoH4(b));
 assert.equal(perfilCrescimentoH4('carreira'),perfilCrescimentoH4('carreira'));
});
test('H4 teto, limite anual, uso e indisponibilidade',()=>{
 const s=c();s.potencial.finalizacao=61;
 let forte=criarLivroH4(s),fraco=forte;
 for(let i=1;i<=12;i++){forte=registrarMesH4(forte,mes(i));fraco=registrarMesH4(fraco,mes(i,{minutosAtleta:0,indisponibilidade:1,treino:.1}));}
 const f=projetarEvolucaoH4(forte),b=projetarEvolucaoH4(fraco);
 assert.equal(f.mesesObservados,12);assert.ok(f.saldo.passe>b.saldo.passe);
 assert.ok(f.atributos.finalizacao<=61);assert.ok(f.atributos.passe<=66);assert.equal(s.attrs.passe,60);
});
test('H4 veterano perde mais atributos físicos; goleiro tem declínio menor',()=>{
 const velho=pos=>projetarEvolucaoH4(registrarMesH4(criarLivroH4({...c(),idade:36,posicao:pos}),mes())).saldo;
 const a=velho('ATA'),g=velho('GOL');assert.ok(a.velocidade<a.passe);assert.ok(g.velocidade>a.velocidade);assert.ok(a.passe<0);
});
test('H5 só considera concorrentes do clube, secundária apta e disponibilidade',()=>{
 const s=c();s.universo={tecnicos:{A:{id:'t1',nome:'Técnico A',clube:'A',desde:2029}}};
 s.mundo={jogadores:[{id:1,nome:'Mais forte',clubeNome:'A',posicao:'ATA',ovr:82},{id:2,nome:'Lesionado',clubeNome:'A',posicao:'ATA',ovr:95,lesao:{jogosRestantes:3}},{id:3,clubeNome:'B',posicao:'ATA',ovr:99},{id:4,clubeNome:'A',posicao:'MC',ovr:90,posicoesSecundarias:[{posicao:'ATA',apto:false}]},{id:5,clubeNome:'A',posicao:'SA',ovr:73,posicoesSecundarias:[{posicao:'ATA',apto:true}]},{id:6,clubeNome:'A',posicao:'ATA',ovr:99,voce:true}]};
 const m=diagnosticarTitularidadeH5(s,75);assert.equal(m.treinador.id,'t1');assert.equal(m.candidatosAptos,2);assert.equal(m.acima,1);assert.equal(m.concorrencia,'alta');assert.equal(m.concorrentes.length,3);
 const novo=diagnosticarTitularidadeH5({...s,universo:{tecnicos:{A:{id:'t2',nome:'Técnico B',clube:'A'}}}},75);assert.equal(compararTecnicoH5(m,novo).mudou,true);
});
test('H5 não inventa técnico, vaga ou papel em empréstimo',()=>{
 const s={...c(),emprestimo:{destino:'B'},contrato:{clube:'A',papel:'titular'}};
 const m=diagnosticarTitularidadeH5(s,75);assert.equal(m.clube,'B');assert.equal(m.treinador,null);assert.equal(m.contrato,null);assert.equal(m.concorrencia,'desconhecida');assert.equal(m.acima,null);
 assert.equal(compararTecnicoH5(m,m),null);
});
test('H7 agenda com recuperação, foco posicional e sem execução presumida',()=>{
 const base={posicao:'GOL',inicio:10,jogos:[10,14],foco:'defesa',situacao:'apto'};
 const p=planejarPreparacaoH7(base);assert.equal(p.dias.length,7);assert.equal(p.carga.partidas,2);assert.equal(p.dias[1].tipo,'recuperacao');assert.equal(p.tipo,'planejamento');
 assert.equal(planejarPreparacaoH7({...base,foco:'finalizacao'}),null);
});
test('H7 protege atleta em retorno, afastado ou sem dados de liberação',()=>{
 for(const situacao of ['retorno','afastado','desconhecida']){
  const p=planejarPreparacaoH7({posicao:'ATA',inicio:10,jogos:[11,14],intensidade:'alta',situacao});
  assert.equal(p.dias.filter(d=>d.compromisso).length,2);assert.equal(p.carga.partidas,0);assert.ok(p.dias.every(d=>!['fisico','jogo'].includes(d.tipo)));
 }
});
