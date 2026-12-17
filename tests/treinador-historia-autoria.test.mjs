import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarPartidaHistoria} from '../src/treinador/registroPartidaHistoria.js';
import {jogosLigaComRegistrosHistoria} from '../src/treinador/autoriaPartidaHistoria.js';
import {estatisticasDasPartidas} from '../src/simulacao/estatisticasMundo.js';
import {compactarJogos,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
const jogadores=['GOL','ZAG','MC','ATA','ATA'].map((posicao,i)=>({id:String(i),nome:`Atleta ${i}`,posicao,ovr:70,clubeNome:'Santos',carreira:{}}));
const escalacao={clube:'Santos',titulares:jogadores.slice(0,4).map(jogador=>({vaga:jogador.posicao,jogador})),banco:[jogadores[4]]};
const partida=(fora=false)=>registrarPartidaHistoria({casa:fora?'Rival':'Santos',fora:fora?'Santos':'Rival',golsCasa:3,golsFora:3,escalacao},['teste',fora]);
test('autores persistem no save; titulares, IDs e assistência coerentes em ambos os mandos',()=>{
 for(const fora of [false,true]){
  const j=partida(fora),gols=j.cronologia.filter(e=>e.time==='Santos');
  assert.equal(gols.length,3);
  assert.ok(gols.every(e=>['1','2','3'].includes(e.autor.id)&&(!e.assistencia||e.assistencia.id!==e.autor.id)));
  assert.ok(j.cronologia.filter(e=>e.time==='Rival').every(e=>!e.autor));
  assert.deepEqual(j,partida(fora));
  const salvo=JSON.parse(JSON.stringify(j));assert.deepEqual(registrarPartidaHistoria(salvo,['outra']),j);
  assert.deepEqual(j.lancesAtletas[fora?1:0].gols,gols.map(e=>[e.autor.id,e.assistencia?.id??null,e.minuto]));
 }
});
test('prorrogação conta uma vez; pênaltis e agregado não produzem autores extras',()=>{
 const j=registrarPartidaHistoria({casa:'Santos',fora:'Rival',golsCasa:3,golsFora:2,escalacao,prorrogacao:{golsCasa:1,golsFora:1},penaltis:true},['extra']);
 assert.equal(j.cronologia.length,5);assert.equal(j.cronologia.filter(e=>e.minuto>90).length,2);assert.equal(j.lancesAtletas[0].gols.length,3);
 const agregado={...j,agregado:true};delete agregado.partidaId;assert.equal(registrarPartidaHistoria(agregado,[]),agregado);
});
test('sem folha ou só goleiro mantém gols sem nomes; partidas antigas não são reescritas',()=>{
 for(const folha of [null,{clube:'Santos',titulares:[escalacao.titulares[0]]}]){
 const j=registrarPartidaHistoria({casa:'Santos',fora:'Rival',golsCasa:2,golsFora:0,escalacao:folha},['sem']);assert.ok(j.cronologia.every(e=>!e.autor));assert.equal(j.lancesAtletas,undefined);
 }
 const antigo={partidaId:'antiga',cronologia:[],escalacao};assert.equal(registrarPartidaHistoria(antigo,[]),antigo);
});
test('liga e copa contabilizam exatamente os autores salvos, inclusive com posição numérica do treinador',()=>{
 const j=partida(),confrontos=[{rodada:1,registroPartida:j}];
 const placar={rodada:1,casa:j.casa,fora:j.fora,golsCasa:3,golsFora:3};
 const unidos=jogosLigaComRegistrosHistoria([placar],confrontos);assert.equal(unidos.length,1);
 assert.equal(jogosLigaComRegistrosHistoria([],confrontos).length,1);
 assert.equal(jogosLigaComRegistrosHistoria([{...placar,golsCasa:9}],confrontos)[0].golsCasa,9);
 for(const copa of [false,true]){
 const antes={jogadores};
 const card={ano:2030,clube:'Santos',posicao:1,liga:'brasileirao',confrontos:copa?[]:confrontos,classificacoesMundo:copa?{}:{brasileirao:{jogos:[placar]}},torneios:copa?[{nome:'Copa teste',fases:[{fase:'Final',jogos:[j]}]}]:[]};
 const r=estatisticasDasPartidas(structuredClone(antes),antes,card,'seed',{arquivarLances:true,zerarSemPartidas:true});
 for(const p of r.jogadores){assert.equal(p.gols,j.lancesAtletas[0].gols.filter(g=>g[0]===p.id).length);assert.equal(p.assist,j.lancesAtletas[0].gols.filter(g=>g[1]===p.id).length);assert.equal(p.jogos,p.id==='4'?0:1);}
 }
 const recuperado=jogosDaEdicao({jogos:compactarJogos(unidos,{arquivarSumulas:true})});
 assert.deepEqual(recuperado[0].lancesAtletas[0].gols,j.lancesAtletas[0].gols);
});
