import test from 'node:test';
import assert from 'node:assert/strict';
import {simularSelecoesTecnicoExpress,ofertasSelecaoTecnicoExpress} from '../src/jogador/express/selecoesTecnicoExpress.js';
const catalogo=Array.from({length:52},(_,i)=>({nac:'N'+i,nome:'Seleção '+i,forca:65+i%20,confederacao:'UEFA'}));
const classificar=lista=>lista.slice(0,48);
test('vagas da Copa são fixadas no ano anterior e edição não se duplica',()=>{
 const a=simularSelecoesTecnicoExpress({catalogo,ano:2029,seed:'teste',classificar});
 assert.equal(a.mundo.vagas.ids.length,48);
 const b=simularSelecoesTecnicoExpress({catalogo:[...catalogo].reverse(),anterior:a.mundo,ano:2030,seed:'teste',classificar,usuario:'N0'});
 assert.deepEqual(b.mundo.edicoes[0].participantes,a.mundo.vagas.ids);assert.ok(b.card.jogos>=3);assert.equal(b.card.jogos,b.card.vitorias+b.card.empates+b.card.derrotas);
 assert.equal(simularSelecoesTecnicoExpress({catalogo,anterior:b.mundo,ano:2030,seed:'teste',classificar}).mundo,b.mundo);
});
test('anos sem Copa geram amistosos sem inventar troféus',()=>{
 const a=simularSelecoesTecnicoExpress({catalogo,ano:2031,seed:'teste',classificar,usuario:'N0'});
 assert.equal(a.card.jogos,4);assert.equal(a.card.titulo,false);assert.equal(a.mundo.edicoes.length,0);
 assert.deepEqual(ofertasSelecaoTecnicoExpress({tecnico:{temporadas:[],reputacao:99},selecoes:catalogo,ano:2031,seed:'teste'}),[]);
});
