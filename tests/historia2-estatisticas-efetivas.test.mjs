import test from 'node:test';
import assert from 'node:assert/strict';
import {conciliarEstatisticasClubeH6,aplicarEstatisticasH6} from '../src/jogador/historia2/estatisticasEfetivas.js';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
const c={ano:2030,museuId:'stats',historia2:{versao:1,ativo:true,motorLiga:1,motorEstatisticas:1}};
const j=(casa,fora,golsCasa,golsFora)=>({casa,fora,golsCasa,golsFora});
const r1={rodada:1,data:1,casa:true,adversario:'B'},r2={rodada:2,data:1.2,casa:false,adversario:'C'};
const l1=j('A','B',2,0),l2=j('C','A',1,1),cp=j('A','D',3,0);
function novo(posicao='ATA'){
 let a=iniciarLivroH6(c,{ano:2030,clube:'A',posicao,ligaNome:'Liga',jogos:50,gols:40,assist:30,nota:7,
 ligaPropria:{liga:'L',rodadas:[r1,r2],indice:2,concluida:true},classificacoesMundo:{L:{jogos:[{...l1,rodada:1},{...l2,rodada:2}]}},
 torneios:[{nome:'Copa',tipo:'copa',ano:2030,jogosUsuario:[cp]},{nome:'Copa do Mundo',tipo:'copaMundo',ano:2030,selecao:'Brasil',jogosUsuario:[j('Brasil','Argentina',4,0)]}]},{optIn:true});
 const incluir=(p,competicao,data,lances,origem)=>{a=registrarPartidaH6(a,{...p,ano:2030,competicao,data,lances},origem);};
 incluir(l1,'liga',1,{jogou:true,titular:true,minutos:90,gols:posicao==='GOL'?0:1,assist:0},'liga|L|1');
 incluir(l2,'liga',1.2,{jogou:false,minutos:0,gols:0,assist:0},'liga|L|2');
 incluir(cp,'Copa',1.3,{jogou:true,titular:true,minutos:90,gols:posicao==='GOL'?0:1,assist:1},'copa|1');
 return a;
}
test('H6 concilia liga e copa e exclui seleção dos totais do clube',()=>{
 const a=novo(),r=conciliarEstatisticasClubeH6(a);
 assert.equal(r.aplicavel,true,JSON.stringify(r.problemas));assert.deepEqual(r.totais,{jogos:2,gols:2,assist:1,minutos:180});assert.equal(r.linhas.length,2);
 const b=aplicarEstatisticasH6(c,a);assert.equal(b.jogos,2);assert.equal(b.gols,2);assert.equal(b.assist,1);assert.equal(b.minutos,180);
 assert.equal(b.nota,7);assert.equal(b.origemNota,'simulacao-temporada');assert.equal(b.conciliacaoEstatisticasH6.legado.jogos,50);
 assert.equal(a.jogos,50);assert.equal(aplicarEstatisticasH6(c,b),b);
 assert.deepEqual(aplicarEstatisticasH6(c,JSON.parse(JSON.stringify(a))),b);
});
test('H6 ficha incompleta, placar divergente ou playoffs preservam totais legados',()=>{
 const a=novo(),semFicha={...a,livroH6:{...a.livroH6,partidas:a.livroH6.partidas.map((p,i)=>i===2?{...p,ficha:null}:p)}};
 for(const x of [semFicha,{...a,playoffsSerieB:{}},{...a,classificacoesMundo:{L:{jogos:[{...l1,rodada:1,golsCasa:3},{...l2,rodada:2}]}}},{...a,torneios:a.torneios.slice(1)},{...a,calendarioCopas:{}}]){
  const b=aplicarEstatisticasH6(c,x);assert.equal(b.conciliacaoEstatisticasH6.aplicado,false);assert.equal(b.jogos,50);assert.equal(b.gols,40);assert.ok(b.conciliacaoEstatisticasH6.problemas.length);
 }
});
test('H6 não conta partidas duplicadas ou fichas de outra carreira',()=>{
 const a=novo(),x={...a,livroH6:{...a.livroH6,partidas:[...a.livroH6.partidas,a.livroH6.partidas[0]]}};
 assert.equal(conciliarEstatisticasClubeH6(x).aplicavel,false);
 assert.equal(aplicarEstatisticasH6({...c,museuId:'outro'},a),a);
 assert.equal(aplicarEstatisticasH6({...c,historia2:{versao:1,ativo:true,motorLiga:1}},a),a);
});
test('H6 clean sheets só são creditados em partidas integrais sem gol sofrido',()=>{
 const a=novo('GOL'),r=conciliarEstatisticasClubeH6(a);assert.equal(r.totais.cleanSheets,2);
 const b={...a,livroH6:{...a.livroH6,partidas:a.livroH6.partidas.map((p,i)=>i===0?{...p,ficha:{...p.ficha,minutos:65}}:p)}};
 assert.equal(conciliarEstatisticasClubeH6(b).totais.cleanSheets,1);
});
test('H6 duração oficial incompatível impede consolidação; prorrogação confirmada aceita',()=>{
 const a=novo(),b={...a,livroH6:{...a.livroH6,partidas:a.livroH6.partidas.map((p,i)=>i===2?{...p,duracao:120,ficha:{...p.ficha,minutos:120}}:p)}};
 assert.equal(conciliarEstatisticasClubeH6(b).aplicavel,false);
 const d={...b,torneios:b.torneios.map(t=>t.tipo==='copa'?{...t,jogosUsuario:t.jogosUsuario.map(j=>({...j,prorrogacao:{golsCasa:0,golsFora:0}}))}:t)};
 assert.equal(conciliarEstatisticasClubeH6(d).aplicavel,true);
 assert.equal(conciliarEstatisticasClubeH6(d).totais.minutos,210);
});
test('H6 preserva defesas decisivas comprovadas mesmo com distribuição por fichas',()=>{
 const a={...novo('GOL'),defesas:13,momentos:[{acertou:true,mini:'defesa'},{acertou:true,decisaoJogo:{acao:'defender'}},{acertou:false,mini:'defesa'},{acertou:true,mini:'passe'}]};
 const b=aplicarEstatisticasH6({...c,posicao:'GOL'},a);
 assert.equal(b.conciliacaoEstatisticasH6.aplicado,true);
 assert.equal(b.defesas,13);assert.equal(b.defesasDecisivas,2);
 assert.equal(a.defesasDecisivas,undefined);assert.equal(aplicarEstatisticasH6({...c,posicao:'GOL'},b),b);
 assert.ok(b.porCompeticao.every(p=>p.defesas===undefined));
});

test('H6 playoff de acesso concilia duas fichas e ignora confronto de terceiros',()=>{
 let a=novo();
 // Reidentifica apenas a liga do fixture para exercitar a conciliação de playoffs.
 a={...a,posLiga:3,ligaPropria:{...a.ligaPropria,liga:'serieB'},classificacoesMundo:{serieB:a.classificacoesMundo.L},livroH6:{...a.livroH6,perfilProducao:{modo:'ativo',playoffs:1,atletaId:'stats',ano:2030,clube:'A'},partidas:a.livroH6.partidas.map(p=>p.competicao==='liga'?{...p,id:p.id.replace('liga|L|','liga|serieB|')}:p)}};
 const ida={fase:'ida',casa:'E',fora:'A',golsCasa:1,golsFora:1},volta={fase:'volta',casa:'A',fora:'E',golsCasa:2,golsFora:0};
 a={...a,playoffsSerieB:{regulamento:'serie-b-2026',faseRegular:38,confrontos:[{melhorCampanha:'A',adversario:'E',jogos:[ida,volta]},{melhorCampanha:'F',adversario:'G',jogos:[]}]}};
 const registrar=(x,j,i)=>registrarPartidaH6(x,{...j,ano:2030,competicao:'Playoffs da Série B',data:12.12+i*.23,lances:{jogou:true,titular:true,minutos:90,gols:1,assist:0}},'playoff|seed|serieB|0|'+i);
 const incompleto=registrar(a,ida,0);
 assert.equal(conciliarEstatisticasClubeH6(incompleto).aplicavel,false);
 const completo=registrar(incompleto,volta,1),r=conciliarEstatisticasClubeH6(completo);
 assert.equal(r.aplicavel,true,JSON.stringify(r.problemas));
 assert.deepEqual(r.totais,{jogos:4,gols:4,assist:1,minutos:360});
 assert.equal(r.linhas.find(x=>x.nome==='Playoffs da Série B').jogos,2);
 assert.deepEqual(aplicarEstatisticasH6(c,JSON.parse(JSON.stringify(completo))),aplicarEstatisticasH6(c,completo));
 const terceiro={...a,posLiga:1,playoffsSerieB:{...a.playoffsSerieB,confrontos:[{melhorCampanha:'E',adversario:'H',jogos:[]},a.playoffsSerieB.confrontos[1]]}};
 assert.equal(conciliarEstatisticasClubeH6(terceiro).aplicavel,true);
});
