import test from 'node:test';
import assert from 'node:assert/strict';
import {perfilProducaoH6,simularProducaoH6,resumirProducaoH6,producaoAtivaH6} from '../src/jogador/historia2/producaoPartida.js';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
const c={museuId:'atleta',ano:2030,posicao:'ATA',attrs:{finalizacao:80,passe:75,drible:75},historia2:{versao:1,ativo:true,motorLiga:1,motorEstatisticas:1,motorProducao:1}};
const card={ano:2030,clube:'A',jogos:0,gols:0,assist:0};
const p=(id='x',minutos=90)=>({id,casa:'A',fora:'B',golsCasa:3,golsFora:0,duracao:90,ficha:{jogou:minutos>0,minutos,gols:0,assistencias:0}});
test('H6 producao independente de orcamento anual e opt-in explicito',()=>{
 const a=perfilProducaoH6(c,card),b=perfilProducaoH6(c,{...card,jogos:50,gols:100,assist:40});assert.deepEqual(a,b);
 assert.equal(perfilProducaoH6({...c,historia2:{...c.historia2,motorProducao:0}},card),null);
 assert.equal(iniciarLivroH6({...c,historia2:{...c.historia2,motorProducao:0}},card,{optIn:true}).livroH6.perfilProducao,undefined);
});
test('H6 producao deterministica, limites de placar e minutos',()=>{
 const a=perfilProducaoH6(c,card);let soma=0,curtos=0;
 for(let i=0;i<1000;i++){const j=p('jogo-'+i),r=simularProducaoH6(a,j);assert.deepEqual(r,simularProducaoH6(JSON.parse(JSON.stringify(a)),j));assert.ok(r.gols+r.assistencias<=3);soma+=r.gols+r.assistencias;const s=simularProducaoH6(a,p(j.id,15));curtos+=s.gols+s.assistencias;assert.deepEqual(simularProducaoH6(a,p(j.id,0)),{gols:0,assistencias:0,versao:1});}
 assert.ok(soma>curtos*3);assert.ok(soma>0);
});
test('H6 producao diferencia funcao e finalizacao com mesmas sementes',()=>{
 const forte=perfilProducaoH6(c,card),fraco=perfilProducaoH6({...c,attrs:{...c.attrs,finalizacao:30}},card),gol=perfilProducaoH6({...c,posicao:'GOL'},card);
 let f=0,b=0;for(let i=0;i<1000;i++){const j=p(String(i));f+=simularProducaoH6(forte,j).gols;b+=simularProducaoH6(fraco,j).gols;assert.equal(simularProducaoH6(gol,j).gols,0);}
 assert.ok(f>b);
});
test('H6 producao compara fichas conhecidas sem substituir estatisticas',()=>{
 let a=iniciarLivroH6(c,card,{optIn:true});
 a=registrarPartidaH6(a,{ano:2030,competicao:'liga',casa:'A',fora:'B',golsCasa:3,golsFora:0,data:1,lances:{jogou:true,minutos:90,gols:1,assist:1}},'j1');
 a=registrarPartidaH6(a,{ano:2030,competicao:'Copa',casa:'A',fora:'C',golsCasa:2,golsFora:0,data:2},'j2');
 const antes=JSON.stringify(a),r=resumirProducaoH6(a.livroH6);assert.equal(r.partidas,2);assert.equal(r.fichas,1);assert.equal(r.golsObservados,1);assert.equal(r.assistenciasObservadas,1);assert.equal(JSON.stringify(a),antes);assert.deepEqual(resumirProducaoH6(JSON.parse(antes).livroH6),r);assert.equal(a.gols,0);
 assert.equal(resumirProducaoH6({...a.livroH6,conflito:true}),null);
});

const ativo=()=>iniciarLivroH6({...c,historia2:{...c.historia2,motorProducaoAtiva:1}},{...card,posicao:'ATA'},{optIn:true});
const jogo={casa:'A',fora:'B',golsCasa:3,golsFora:0};
test('H6 ativa producao sem teto anual e preserva saves comparativos',()=>{
 const a=ativo(),legado=iniciarLivroH6(c,{...card,posicao:'ATA'},{optIn:true});
 assert.equal(producaoAtivaH6(legado,jogo,'A','j1',90),null);
 let total=0;
 for(let i=0;i<500;i++){
  const k='rodada-'+i,x=producaoAtivaH6(a,jogo,'A',k,90),y=producaoAtivaH6({...a,jogos:99,gols:100,assist:100,copaLances:{a:{gols:100,assist:100}}},jogo,'A',k,90);
  assert.deepEqual(x,y);assert.ok(x.gols+x.assistencias<=3);total+=x.gols+x.assistencias;
 }
 assert.ok(total>0);assert.deepEqual(producaoAtivaH6(a,jogo,'A','ausencia',0),{gols:0,assistencias:0,versao:1});
 assert.equal(producaoAtivaH6(a,jogo,'B','j1',90),null);
 assert.equal(producaoAtivaH6({...a,livroH6:{...a.livroH6,conflito:true}},jogo,'A','j1',90),null);
});
test('H6 ativa atributos mensais e forma sem modificar o perfil original',()=>{
 const a=ativo(),antes=JSON.stringify(a);
 let forte=0,fraco=0;
 for(let i=0;i<500;i++){
  const k='mensal-'+i,ctx=finalizacao=>({evolucao:{atributos:{finalizacao,passe:75,drible:75}},producao:.5});
  forte+=producaoAtivaH6(a,jogo,'A',k,90,ctx(95)).gols;
  fraco+=producaoAtivaH6(a,jogo,'A',k,90,ctx(20)).gols;
 }
 assert.ok(forte>fraco);assert.equal(JSON.stringify(a),antes);
 assert.deepEqual(producaoAtivaH6(a,jogo,'A','salvo',45),producaoAtivaH6(JSON.parse(antes),jogo,'A','salvo',45));
 assert.equal(producaoAtivaH6(a,jogo,'A','fora',120),null);
 assert.ok(producaoAtivaH6(a,{...jogo,prorrogacao:true},'A','prorrogacao',120));
});
