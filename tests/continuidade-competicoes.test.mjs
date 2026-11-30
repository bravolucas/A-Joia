import test from 'node:test';import assert from 'node:assert/strict';
import {criarCampanhaCopa,decisaoCopa,escolherCopa,continuarCopa,rodadaAutomaticaCopa,avancarCopaAutomatica,resumoCampanhaCopa} from '../src/treinador/copasEscolha.js';
import {jogosDaCampanha} from '../src/competicoes/jogosCampanha.js';
import {simularMundo,eventosConhecidos} from '../src/historia/historiaFutebol.js';
const clubes=[{nome:'Corinthians',forca:1,pais:'Brasil'},...Array.from({length:39},(_,i)=>({nome:'Rival '+i,forca:80,pais:'País '+(i%10)}))];
for(const agendaIA of [false,true])test('Corinthians eliminado na pré, restante da Libertadores segue sem ele; agendaIA='+agendaIA,()=>{
 let c;for(let i=0;i<30;i++){
  let x=criarCampanhaCopa({nome:'Libertadores',tipo:'continental',usuario:'Corinthians',forcaUsuario:1,clubes,ano:2026,formato:'grupos',entrada:'pre',agendaIA,seed:'corinthians-'+i});
  for(let k=0;k<4&&!x.eliminadoPre&&x.preContinental;k++){const d=decisaoCopa(x);x=d?escolherCopa(x,d.chave,d.penaltis?'canto':'controlar'):continuarCopa(x);}
  if(x.eliminadoPre){c=x;break;}
 }
 assert.ok(c);const pre=structuredClone(c.fases[0]);assert.equal(pre.fase,'Pré-classificação continental');assert.equal(c.jogosUsuario.length,1);
 c=JSON.parse(JSON.stringify(c));
 for(let k=0;k<120&&(c.fase!=='fim'||c.resultado);k++){assert.equal(decisaoCopa(c),null);c=rodadaAutomaticaCopa(c)?avancarCopaAutomatica(c):continuarCopa(c);}
 assert.equal(c.fase,'fim');assert.ok(c.campeao);assert.notEqual(c.campeao,'Corinthians');assert.notEqual(c.vice,'Corinthians');
 assert.equal(c.faseUsuario,'Eliminado na pré-classificação');assert.deepEqual(c.fases[0],pre);assert.equal(c.grupos.length,8);assert.equal(c.grupos.flatMap(g=>g.classificacao).length,32);
 assert.ok(c.grupos.every(g=>g.jogos.length===12&&g.classificacao.every(t=>t.jogos===6)));
 assert.ok([...c.grupos.flatMap(g=>g.jogos),...c.fases.slice(1).flatMap(f=>f.jogos)].every(j=>![j.casa,j.fora].includes('Corinthians')));
 assert.equal(c.fases.at(-1).fase,'Final');assert.equal(jogosDaCampanha(resumoCampanhaCopa(c)).filter(j=>[j.casa,j.fora].includes('Corinthians')).length,2);
});
test('histórico não aceita título contraditório de clube eliminado',()=>{
 const a={ano:2026,clube:'Corinthians',torneios:[{nome:'Libertadores',tipo:'continental',faseUsuario:'Eliminado na pré-classificação',campeao:'Palmeiras'}],titulos:[{nome:'Libertadores',tipo:'continental'}]};
 const c={temporadas:[a],lista:[{ano:2026,nome:'Copa Libertadores',clube:'Corinthians',tipo:'continental'}],historiaFutebol:{titulos:[{ano:2026,nome:'Libertadores',clube:'Corinthians',tipo:'continental'}]}};
 const e=eventosConhecidos(c).filter(t=>t.nome==='Libertadores');assert.equal(e.length,1);assert.equal(e[0].clube,'Palmeiras');
});

import {torneiosDaEdicao} from '../src/competicoes/jogosCampanha.js';
import {normalizarTitulosCopas} from '../src/historia/historiaFutebol.js';
test('uma edição não entra duas vezes nas estatísticas e uma eliminação não dá título',()=>{
 const oficial={nome:'Libertadores',tipo:'continental',faseUsuario:'Eliminado na pré-classificação',campeao:'Palmeiras'},falso={nome:'Copa Libertadores',tipo:'continental',campeao:'Corinthians'};
 const card={clube:'Corinthians',ano:2026,torneios:[oficial],torneiosMundo:[falso],titulos:[{nome:'Libertadores',tipo:'continental'},{nome:'Brasileirão',tipo:'liga'}]};
 assert.deepEqual(torneiosDaEdicao(card),[oficial]);assert.deepEqual(normalizarTitulosCopas(card).titulos,[card.titulos[1]]);
});
test('fechamento do mundo preserva competição já registrada, mesmo na API padrão do rápido',()=>{
 const oficial={nome:'Libertadores',tipo:'continental',faseUsuario:'Eliminado na pré-classificação',campeao:'Palmeiras',fases:[{fase:'Pré-classificação continental',jogos:[{casa:'Corinthians',fora:'Palmeiras',golsCasa:0,golsFora:1,vencedor:'Palmeiras'}]}]};
 const card={ano:2026,clube:'Corinthians',torneios:[oficial],torneiosMundo:[],classificacoesMundo:{}};
 const c={codigo:'preservar',vagasInternacionaisAno:2026,vagasInternacionaisClubes:{Corinthians:{competicao:'libertadores'}}};
 const antes=JSON.stringify(oficial);simularMundo(c,card);assert.equal(JSON.stringify(card.torneios[0]),antes);assert.ok(!card.torneiosMundo.some(t=>t.nome==='Libertadores'));
 const quant=card.torneiosMundo.length;simularMundo(c,card);assert.equal(card.torneiosMundo.length,quant);
});

import {corrigirEliminacoesPreLegadas} from '../src/historia/historiaFutebol.js';
import {compactarJogos,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
test('save já encerrado: remove campeão contraditório sem inventar vencedor nem apagar a pré',()=>{
 const pre={casa:'Corinthians',fora:'Cerro Porteño',golsCasa:0,golsFora:2,vencedor:'Cerro Porteño',fase:'Pré-classificação continental'};
 const a={ano:2026,clube:'Corinthians',torneios:[{nome:'Libertadores',tipo:'continental',campeao:null,faseUsuario:'Eliminado na pré-classificação',fases:[{fase:pre.fase,jogos:[pre]}]}],titulos:[{nome:'Libertadores',tipo:'continental'}]};
 const e={ano:2026,nome:'Libertadores',tipo:'continental',campeao:'Corinthians',jogos:compactarJogos([{casa:'Corinthians',fora:'Palmeiras',golsCasa:3,golsFora:0,fase:'Final'}])};
 const certo={ano:2027,nome:'Libertadores',tipo:'continental',campeao:'Corinthians'};
 const c={temporadas:[a],titulos:{continental:2},lista:[{ano:2026,nome:'Libertadores',clube:'Corinthians',tipo:'continental'},{...certo,clube:'Corinthians'}],historiaFutebol:{titulos:[{ano:2026,nome:'Libertadores',clube:'Corinthians'}, {...certo,clube:'Corinthians'}]},universo:{edicoes:[e,certo]}};
 const antes=JSON.stringify(c),r=corrigirEliminacoesPreLegadas(c);
 assert.equal(JSON.stringify(c),antes);assert.equal(r.titulos.continental,1);assert.equal(r.lista.length,1);assert.equal(r.historiaFutebol.titulos.length,1);assert.equal(r.temporadas[0].titulos.length,0);
 assert.equal(r.universo.edicoes[0].campeao,null);assert.equal(r.universo.edicoes[0].historicoIncompleto,true);assert.equal(jogosDaEdicao(r.universo.edicoes[0])[0].golsFora,2);assert.equal(r.universo.edicoes[1],certo);assert.equal(corrigirEliminacoesPreLegadas(r),r);
});

test('resumo legado de copa nacional preserva campeão e vice no fechamento mundial',()=>{
 const card={ano:2026,clube:'Confiança',copaNac:{nome:'Copa do Brasil',fase:'Vice-campeão',campeao:'Flamengo',vice:'Confiança'},torneiosMundo:[{nome:'Copa do Brasil',campeao:'Palmeiras',vice:'Santos'}],classificacoesMundo:{}};
 const c={codigo:'vice-legado',vagasInternacionaisAno:2026,vagasInternacionaisClubes:{}};
 simularMundo(c,card);const copa=torneiosDaEdicao(card).filter(x=>x.nome==='Copa do Brasil');assert.equal(copa.length,1);assert.equal(copa[0].campeao,'Flamengo');assert.equal(copa[0].vice,'Confiança');assert.equal(copa[0].historicoIncompleto,true);
 const antes=JSON.stringify(copa[0]);simularMundo(c,card);assert.equal(JSON.stringify(torneiosDaEdicao(card).find(x=>x.nome==='Copa do Brasil')),antes);
});
