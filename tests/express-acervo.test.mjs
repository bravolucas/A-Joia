import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAVE_ACERVO_EXPRESS,lerAcervoExpress,registrarAcervoExpress} from '../src/jogador/express/acervo.js';
const criarStorage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const carreira=(codigo,etapa='resumo')=>({etapa,ano:2028,clube:'Flamengo',perfil:{codigo,nome:'Mesmo nome',nac:'BRA',posicao:'ATA',idade:18,ovr:82,pico:82},temporadas:[
{ano:2026,idade:16,clube:'Flamengo',ovrAntes:60,ovrDepois:72,jogos:30,gols:15},
{ano:2027,idade:17,clube:'Flamengo',ovrAntes:72,ovrDepois:82,jogos:40,gols:25,titulos:[{tipo:'continental',nome:'Libertadores'}]}]});
test('acervo mantém várias carreiras de mesmo nome, sem duplicação ao salvar novamente',()=>{
 const storage=criarStorage(),a=carreira('a'),b=carreira('b','fim');
 registrarAcervoExpress(a,storage);registrarAcervoExpress(b,storage);registrarAcervoExpress(a,storage);
 const acervo=lerAcervoExpress(storage);assert.equal(acervo.carreiras.length,2);
 assert.ok(acervo.carreiras.find(x=>x.id==='b').cartas.some(c=>c.edicao==='hall'));
 assert.equal(acervo.carreiras.find(x=>x.id==='a').totais.gols,40);
 assert.equal(acervo.carreiras.find(x=>x.id==='a').titulos,1);
 assert.ok(!acervo.carreiras.find(x=>x.id==='a').encerrada);
});
test('snapshot antigo não apaga cartas nem retira aposentadoria',()=>{
 const storage=criarStorage(),a=carreira('a','fim');
 registrarAcervoExpress(a,storage);const antes=storage.getItem(CHAVE_ACERVO_EXPRESS);
 registrarAcervoExpress({...a,etapa:'resumo'},storage);
 registrarAcervoExpress({...a,temporadas:a.temporadas.slice(0,1)},storage);
 assert.equal(storage.getItem(CHAVE_ACERVO_EXPRESS),antes);
});
test('acervo corrompido nunca é substituído silenciosamente',()=>{
 const storage=criarStorage();storage.setItem(CHAVE_ACERVO_EXPRESS,'{');
 assert.throws(()=>registrarAcervoExpress(carreira('a'),storage));
 assert.equal(storage.getItem(CHAVE_ACERVO_EXPRESS),'{');
});
