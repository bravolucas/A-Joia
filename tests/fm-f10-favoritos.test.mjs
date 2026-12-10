import test from 'node:test';
import assert from 'node:assert/strict';
import {lerFavoritosF10,alternarFavoritoF10,LIMITE_FAVORITOS_F10} from '../src/historia/favoritosF10.js';
const memoria=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),m};};
test('F10.3: favoritos por carreira, alternáveis e por ID para atletas',()=>{
 const s=memoria();
 alternarFavoritoF10('A1',{tipo:'jogador',id:7,nome:'Atleta'},s);
 alternarFavoritoF10('A1',{tipo:'clube',nome:'Santos'},s);
 assert.deepEqual(lerFavoritosF10('A1',s).map(x=>x.tipo+':'+(x.id??x.nome)),['clube:Santos','jogador:7']);
 assert.deepEqual(lerFavoritosF10('B2',s),[]);
 alternarFavoritoF10('A1',{tipo:'jogador',id:'7',nome:'Outro nome'},s);
 assert.deepEqual(lerFavoritosF10('A1',s).map(x=>x.nome),['Santos']);
});
test('F10.3: entradas inválidas, sem código, armazenamento corrompido e limite',()=>{
 const s=memoria();
 assert.deepEqual(alternarFavoritoF10('',{tipo:'clube',nome:'X'},s),[]);
 assert.deepEqual(alternarFavoritoF10('A',{tipo:'jogador',nome:'Sem id'},s),[]);
 assert.deepEqual(alternarFavoritoF10('A',{tipo:'treinador',nome:'X'},s),[]);
 s.setItem('ajoia:favoritos-f10:A','{quebrado');assert.deepEqual(lerFavoritosF10('A',s),[]);
 for(let i=0;i<LIMITE_FAVORITOS_F10+5;i++)alternarFavoritoF10('A',{tipo:'clube',nome:'C'+i},s);
 assert.equal(lerFavoritosF10('A',s).length,LIMITE_FAVORITOS_F10);assert.equal(lerFavoritosF10('A',s)[0].nome,'C'+(LIMITE_FAVORITOS_F10+4));
 assert.deepEqual(lerFavoritosF10('A',null),[]);
});
