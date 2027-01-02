import test from 'node:test';
import assert from 'node:assert/strict';
import {agruparTimesMercado,elencoDoTimeMercado,sugerirMercado,compararComTitular,titularDaPosicao} from '../src/treinador/mercadoPesquisa.js';
const j=(id,nome,clube,liga,posicao,valor)=>({id,nome,clube,liga,posicao,valor});
const lista=[j('1','Ana Gol','Santos','brasileirao','GOL',10),j('2','Beto Ponta','Santos','brasileirao','PD',90),j('3','Santos Silva','Chelsea','premier','MC',50),j('4','Livre','', '', 'MC',5)];
test('times são agrupados por liga, sem atletas livres e sem mudar a lista',()=>{
 const copia=structuredClone(lista),ligas=agruparTimesMercado(lista);
 assert.deepEqual(ligas.map(l=>l.clubes.map(c=>[c.nome,c.atletas.length,c.valor])).flat(),[['Santos',2,100],['Chelsea',1,50]]);
 assert.deepEqual(elencoDoTimeMercado(ligas[0].clubes[0]).map(x=>x.id),['1','2']);assert.deepEqual(lista,copia);
});
test('a busca sugere time e jogador, ignora acento e caixa e pede duas letras',()=>{
 const ligas=agruparTimesMercado(lista),s=sugerirMercado(ligas,lista,'SÁNT');
 assert.equal(s.times[0].nome,'Santos');assert.equal(s.jogadores[0].id,'3');assert.equal(s.atalho.clube,'Santos');
 assert.equal(sugerirMercado(ligas,lista,'s'),null);
});
test('comparação só usa o que o relatório mostrou e o titular de menor OVR',()=>{
 assert.deepEqual(compararComTitular(null,{passe:12},'MC'),[]);
 const r={atributosObservadosF7:{tecnicos:{passe:[10,14]}}};assert.deepEqual(compararComTitular(r,{passe:12},'MC').find(x=>x.chave==='passe'),{chave:'passe',faixa:[10,14],seu:12});
 assert.equal(titularDaPosicao([{id:'a',setor:'MC',ovr:80},{id:'b',setor:'MC',ovr:70},{id:null,setor:'MC',ovr:0}],'MC').id,'b');
});
