import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH,contextoEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4,nivelMensalH4,reconciliarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
const keys=['velocidade','finalizacao','passe','drible','defesa','fisico'];
const todos=n=>Object.fromEntries(keys.map(k=>[k,n]));
const atleta=(extra={})=>({museuId:'h4-efetivo',ano:2030,idade:18,clubeNome:'A',posicao:'ATA',nac:'BRA',attrs:todos(60),potencial:todos(90),historia2:{versao:1,ativo:true,motorLiga:1,motorEvolucao:1},mundo:{jogadores:[{id:1,nome:'Rival',clubeNome:'A',posicao:'ATA',ovr:70}]},...extra});
const rodadas=Array.from({length:24},(_,i)=>({rodada:i+1,data:Math.floor(i/2)+.1+(i%2)*.4,casa:true,adversario:'B'+i}));
const novo=c=>iniciarEvolucaoH4(c,prepararEscalacaoH(c,iniciarCicloH(c,iniciarLivroH6(c,{ano:c.ano,clube:'A',share:.7,ligaPropria:{liga:'L',rodadas,indice:0}},{optIn:true})),60));
function jogar(a,i,ficha=true){
 const r=rodadas[i];
 const b=registrarPartidaH6(a,{ano:a.ano,competicao:'liga',data:r.data,casa:'A',fora:r.adversario,golsCasa:1,golsFora:0,lances:ficha?{jogou:true,titular:true,minutos:90,gols:1,assist:0}:null},'liga|L|'+r.rodada);
 return {...b,ligaPropria:{...b.ligaPropria,indice:i+1,concluida:i===rodadas.length-1}};
}
function temporada(c,fichas=24){let a=novo(c);for(let i=0;i<24;i++)a=jogar(a,i,i<fichas);return a;}
test('H4 opt-in isolado: engine anterior e modo observação não aplicam evolução',()=>{
 const c=atleta(),antigo={...c,historia2:{versao:1,ativo:true,motorLiga:1}};
 const a=novo(antigo);assert.equal(a.evolucaoH4,undefined);assert.equal(nivelMensalH4(a),null);
 assert.equal(reconciliarEvolucaoH4(antigo,temporada(c),todos(66),todos(88)),null);
});
test('H4 nível mensal só muda após janela encerrada e permanece determinista',()=>{
 const c=atleta();let a=novo(c);assert.equal(nivelMensalH4(a),null);
 a=jogar(a,0);assert.equal(nivelMensalH4(a),null);a=jogar(a,1);
 const n=nivelMensalH4(a);assert.equal(n.meses,1);assert.ok(n.saldo.passe>0);
 assert.equal(c.attrs.passe,60);assert.deepEqual(nivelMensalH4(JSON.parse(JSON.stringify(a))),n);
 assert.equal(contextoEscalacaoH(a,rodadas[2]).ovrEfetivo,60+n.deltaOvr);
});
test('H4 doze meses substituem curva anual inteira, sem adicionar ganho legado',()=>{
 const c=atleta(),a=temporada(c),n=nivelMensalH4(a),r=reconciliarEvolucaoH4(c,a,todos(68),todos(88));
 assert.equal(r.meses,12);assert.equal(r.fracaoAnualSubstituida,1);
 assert.ok(keys.every(k=>r.deltaAnualRestante[k]===0));assert.deepEqual(r.atributos,n.atributos);
 assert.equal(reconciliarEvolucaoH4(c,{...a,conciliacaoH4:r},todos(68),todos(88)),null);
 assert.equal(c.attrs.passe,60);
});
test('H4 cobertura parcial mantém somente a fração anual não substituída',()=>{
 const c=atleta(),a=temporada(c,12),r=reconciliarEvolucaoH4(c,a,todos(68),todos(88));
 assert.equal(r.meses,6);assert.equal(r.fracaoAnualSubstituida,.5);
 for(const k of keys){assert.equal(r.deltaAnualRestante[k],4);assert.equal(r.atributos[k],Math.round(60+r.deltaMensal[k]+4));}
 assert.equal(reconciliarEvolucaoH4(c,temporada(c,0),todos(68),todos(88)),null);
 assert.equal(reconciliarEvolucaoH4(c,jogar(jogar(novo(c),0),1),todos(68),todos(88)),null);
});
test('H4 respeita teto suave, idade, identidade e não modifica save legado',()=>{
 const c=atleta({idade:35,attrs:todos(90),potencial:todos(95)}),a=temporada(c),r=reconciliarEvolucaoH4(c,a,todos(86),todos(91));
 assert.ok(r.deltaMensal.velocidade<0);assert.ok(r.atributos.velocidade<90);assert.ok(r.atributos.velocidade>=40);
 assert.equal(reconciliarEvolucaoH4({...c,museuId:'outra'},a,todos(86),todos(91)),null);
 const j=atleta({attrs:todos(87),potencial:todos(99)}),b=temporada(j),t=reconciliarEvolucaoH4(j,b,todos(99),todos(93));
 assert.ok(keys.every(k=>t.atributos[k]<=93));
 assert.equal(nivelMensalH4({...b,livroH6:{...b.livroH6,conflito:true}}),null);
});
