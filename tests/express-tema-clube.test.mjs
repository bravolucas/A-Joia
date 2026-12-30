import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {NACIONALIDADES} from '../src/dados/data.js';
import {contraste,paletaDe,temaDoClube,timeAtual} from '../src/jogador/express/temaClube.js';
const canais=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),croma=h=>Math.max(...canais(h))-Math.min(...canais(h));
test('todo clube e seleção tem tema legível',()=>{
 for(const time of [...CLUBES_EXPRESS.map(c=>({clube:c.nome})),...NACIONALIDADES.map(n=>({nac:n.id}))]){
  const t=temaDoClube(time),nome=time.clube||time.nac;
  for(const v of Object.values(t))assert.match(v,/^#[0-9a-f]{6}$/i,nome);
  for(const fundo of ['--pa-chao','--pa-painel','--pa-poco','--pa-caixa','--pa-item']){
   assert.ok(contraste('#f4f5f7',t[fundo])>=10,nome+' texto em '+fundo);
   for(const texto of ['--pa-texto','--pa-rotulo','--pa-cristal'])assert.ok(contraste(t[texto],t[fundo])>=4.5,nome+' '+texto+' em '+fundo);
  }
 }
});
test('as cores são as do clube',()=>{
 for(const nome of ['Corinthians','Santos','Botafogo','Juventus']){const t=temaDoClube({clube:nome});assert.ok(croma(t['--pa-painel'])<8&&croma(t['--pa-cristal'])<8,nome+' fica em preto e branco');}
 const lider=nome=>{const [r,g,b]=canais(paletaDe({clube:nome}).principal);return r>g&&r>b?'r':g>b?'g':'b';};
 assert.equal(lider('Flamengo'),'r');assert.equal(lider('Palmeiras'),'g');assert.equal(lider('Cruzeiro'),'b');
});
test('a tela veste o time atual e volta ao azul sem clube ou no fim',()=>{
 assert.deepEqual(temaDoClube(null),{});assert.equal(timeAtual(null),null);
 assert.deepEqual(timeAtual({etapa:'resumo',clube:'Santos'}),{clube:'Santos'});assert.equal(timeAtual({etapa:'fim',clube:'Santos'}),null);
 const tec=(t,ano=2050)=>timeAtual({etapa:'tecnico',ano,clube:'Santos',tecnicoExpress:{temporadas:[],...t}});
 assert.equal(tec({}),null);assert.deepEqual(tec({clube:'Bahia'}),{clube:'Bahia'});assert.deepEqual(tec({selecao:'BRA'}),{nac:'BRA'});
 assert.deepEqual(tec({temporadas:[{ano:2049,clube:'Bahia'}]}),{clube:'Bahia'});assert.equal(tec({temporadas:[{ano:2048,clube:'Bahia'}]}),null);assert.equal(tec({fase:'fim',clube:'Bahia'}),null);
});
