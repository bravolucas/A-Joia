import test from 'node:test';
import assert from 'node:assert/strict';
import {periodosPlacar} from '../src/comum/periodosPartida.js';
import {producaoAtivaH6} from '../src/jogador/historia2/producaoPartida.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {adaptarParticipacaoCopaH6} from '../src/jogador/historia2/prorrogacaoH6.js';
const c={museuId:'periodos',ano:2030,posicao:'ATA',attrs:{finalizacao:85,passe:75,drible:80},historia2:{versao:1,ativo:true,motorLiga:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorProrrogacao:1}};
const card=iniciarLivroH6(c,{ano:2030,clube:'A',posicao:'ATA'},{optIn:true});
const j={casa:'A',fora:'B',golsCasa:2,golsFora:2,prorrogacao:{golsCasa:2,golsFora:2}};
const titular={jogou:true,titular:true,minutos:90,entrada:null,saida:null};
const calc=(j,p,k)=>producaoAtivaH6(card,j,'A',String(k),p.minutos,null,p);
test('H6 períodos exigem placar de prorrogação válido, sem agregado',()=>{
 assert.deepEqual(periodosPlacar(j),[{inicio:1,fim:90,golsCasa:0,golsFora:0},{inicio:91,fim:120,golsCasa:2,golsFora:2}]);
 for(const x of [{...j,agregado:true},{...j,prorrogacao:true},{...j,prorrogacao:{golsCasa:3,golsFora:2}},{...j,prorrogacao:{golsCasa:-1,golsFora:0}}])assert.equal(periodosPlacar(x),null);
});
test('H6 períodos nunca atribuem gol da prorrogação a atleta substituído',()=>{
 const p=adaptarParticipacaoCopaH6({...titular,minutos:65,saida:65},120),t=adaptarParticipacaoCopaH6(titular,120);
 let soma=0;for(let i=0;i<200;i++){
  const a=calc(j,p,i),b=calc(j,t,i);assert.equal(a.gols+a.assistencias,0);assert.deepEqual(a.eventos,[]);
  assert.ok(b.eventos.every(e=>e.minuto>=91&&e.minuto<=120));assert.ok(b.eventos.length<=2);soma+=b.eventos.length;
 }
 assert.ok(soma>0);
});
test('H6 períodos respeitam entrada tardia e limites independentes em cada fase',()=>{
 const jogo={...j,golsCasa:4,golsFora:3,prorrogacao:{golsCasa:1,golsFora:0}},p=adaptarParticipacaoCopaH6({jogou:true,titular:false,minutos:20,entrada:71,saida:null},120,{situacao:'retorno',limite:45});
 let soma=0;for(let i=0;i<200;i++){
  const r=calc(jogo,p,i);assert.equal(r.periodosH6,true);assert.equal(r.gols+r.assistencias,r.eventos.length);assert.ok(r.eventos.length<=1);assert.ok(r.eventos.every(e=>e.minuto>=101&&e.minuto<=120));assert.deepEqual(r,calc(jogo,JSON.parse(JSON.stringify(p)),i));soma+=r.eventos.length;
 }
 assert.ok(soma>0);
 const t=adaptarParticipacaoCopaH6(titular,120);for(let i=0;i<200;i++){const r=calc(jogo,t,i);assert.ok(r.eventos.filter(e=>e.minuto<=90).length<=3);assert.ok(r.eventos.filter(e=>e.minuto>90).length<=1);}
});
