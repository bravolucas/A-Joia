import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarNotaH6,resumirNotasH6,ORIGEM_NOTA_H6} from '../src/jogador/historia2/notaPartida.js';
import {iniciarLivroH6,registrarPartidaH6,resumirLivroH6} from '../src/jogador/historia2/participacao.js';
import {aplicarEstatisticasH6} from '../src/jogador/historia2/estatisticasEfetivas.js';
const c={museuId:'notas',ano:2030,posicao:'ATA',attrs:{finalizacao:80,passe:75,drible:75},historia2:{versao:1,ativo:true,motorLiga:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1}};
const rodadas=[{rodada:1,data:1,casa:true,adversario:'B'},{rodada:2,data:1.2,casa:false,adversario:'C'}];
const jogos=[{casa:'A',fora:'B',golsCasa:3,golsFora:0,rodada:1},{casa:'C',fora:'A',golsCasa:0,golsFora:1,rodada:2}];
const novo=(atleta=c)=>iniciarLivroH6(atleta,{ano:2030,clube:'A',posicao:atleta.posicao,nota:7.1,jogos:40,gols:20,assist:10,ligaNome:'Liga',ligaPropria:{liga:'L',rodadas,indice:2,concluida:true},classificacoesMundo:{L:{jogos}},torneios:[]},{optIn:true});
const l=(minutos=90,gols=0,assist=0)=>({jogou:minutos>0,titular:minutos===90,minutos,gols,assist});
const nota=(a,j=jogos[0],f=l())=>avaliarNotaH6(a,j,'A',f);
function registrar(a,i,f,avaliar=true){
 const j=jogos[i],n=avaliar?nota(a,j,f):null;
 return registrarPartidaH6(a,{...j,ano:2030,competicao:'liga',data:rodadas[i].data,lances:{...f,...n}},'liga|L|'+rodadas[i].rodada);
}
test('H6 nota individual respeita opt-in, minutos e limites do placar',()=>{
 const a=novo();
 assert.equal(nota(novo({...c,historia2:{...c.historia2,motorNotas:0}})),null);
 for(const m of [0,14,91])assert.equal(nota(a,jogos[0],l(m)),null);
 assert.equal(nota(a,jogos[0],l(90,4)),null);
 assert.equal(nota(a,jogos[0],l(90,3,1)),null);
 assert.equal(nota(a).origemNota,ORIGEM_NOTA_H6);
 assert.ok(nota(a,jogos[0],l(90,2)).nota>nota(a,jogos[0],l(90,1)).nota);
 assert.ok(nota(a,jogos[0],l(90,0,1)).nota>nota(a).nota);
});
test('H6 defensor e goleiro recebem contexto coletivo somente em partida integral',()=>{
 for(const posicao of ['GOL','ZAG']){
  const a=novo({...c,posicao}),derrota={...jogos[0],golsCasa:0,golsFora:3};
  assert.ok(nota(a).nota>nota(a,derrota).nota);
  assert.deepEqual(nota(a,jogos[0],l(30)),nota(a,derrota,l(30)));
 }
});
test('H6 média anual só substitui nota legada quando fichas e avaliações estão completas',()=>{
 const a=registrar(registrar(novo(),0,l(90,1)),1,l(30,0,1));
 const s=resumirNotasH6(a.livroH6.partidas),b=aplicarEstatisticasH6(c,a);
 assert.equal(s.avaliadas,2);assert.equal(s.completa,true);
 assert.equal(b.nota,s.media);assert.equal(b.origemNota,ORIGEM_NOTA_H6);assert.equal(b.conciliacaoEstatisticasH6.notaAplicada,true);
 assert.deepEqual(resumirLivroH6(a.livroH6).avaliacoes,s);
 assert.deepEqual(aplicarEstatisticasH6(c,JSON.parse(JSON.stringify(a))),b);
 const parcial=registrar(registrar(novo(),0,l(90,1)),1,l(30),false),p=aplicarEstatisticasH6(c,parcial);
 assert.equal(p.nota,7.1);assert.equal(p.conciliacaoEstatisticasH6.notaAplicada,false);
 assert.equal(aplicarEstatisticasH6(c,registrar(novo(),0,l(90,1))).nota,7.1);
});
test('H6 não classifica ausências ou participações curtas como nota zero',()=>{
 const a=registrar(registrar(novo(),0,l(90,1)),1,l(10));
 const s=resumirNotasH6(a.livroH6.partidas);
 assert.equal(s.elegiveis,1);assert.equal(s.avaliadas,1);assert.equal(s.completa,true);
 assert.equal(a.livroH6.partidas[1].ficha.nota,null);
 assert.equal(aplicarEstatisticasH6(c,a).nota,s.media);
 assert.equal(resumirNotasH6([...a.livroH6.partidas,a.livroH6.partidas[0]]),null);
});
