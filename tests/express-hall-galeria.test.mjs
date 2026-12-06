import test from 'node:test';
import assert from 'node:assert/strict';
import {filtrarCarreirasHall,filtrarCartasHall,destaqueHall,resumoHall} from '../src/jogador/express/galeriaHall.js';
const cartas=[{id:'rank:ouro',ovr:80,ano:2028,clube:'A'},{id:'bola:2030',edicao:'bola',ovr:92,ano:2030,clube:'B'},{id:'hall',edicao:'hall',ovr:95,ano:2031,clube:'B'},{id:'liga:2029',edicao:'liga',ovr:85,ano:2029,clube:'A'}];
const a={id:'1',nome:'João',nac:'BRA',posicao:'ATA',clubes:['São Paulo','B'],pico:95,titulos:3,premios:1,temporadas:5,encerrada:true,totais:{jogos:200,gols:90,assist:40},cartas};
const b={id:'2',nome:'Pedro',pico:90,titulos:6,premios:2,temporadas:10,encerrada:false,posicao:'GOL',totais:{defesas:300,cleanSheets:80}};
test('pesquisa sem acentos, filtros e ordenação não alteram acervo',()=>{
 const lista=[a,b],antes=JSON.stringify(lista);
 assert.deepEqual(filtrarCarreirasHall(lista,{busca:'sao paulo'}),[a]);
 assert.deepEqual(filtrarCarreirasHall(lista,{busca:'joao'}),[a]);
 assert.deepEqual(filtrarCarreirasHall(lista,{ordem:'titulos'}),[b,a]);
 assert.deepEqual(filtrarCarreirasHall(lista,{filtro:'abertas'}),[b]);
 assert.deepEqual(filtrarCarreirasHall(lista,{filtro:'encerradas',busca:'Pedro'}),[]);
 assert.equal(JSON.stringify(lista),antes);
});
test('filtros combinados e destaque restrito aos resultados',()=>{
 const antes=JSON.stringify(cartas);
 assert.deepEqual(filtrarCartasHall(cartas,{categoria:'familia:conquista',clube:'A'}).map(c=>c.id),['liga:2029']);
 assert.deepEqual(filtrarCartasHall(cartas,{categoria:'familia:premiacao',clube:'A'}),[]);
 assert.deepEqual(filtrarCartasHall(cartas,{ordem:'antiga'}).map(c=>c.ano),[2028,2029,2030,2031]);
 assert.equal(destaqueHall(cartas).id,'hall');
 assert.equal(destaqueHall(filtrarCartasHall(cartas,{clube:'A'}),'hall').id,'liga:2029');
 assert.equal(destaqueHall([]),null);
 assert.equal(JSON.stringify(cartas),antes);
});
test('dossiê usa os totais salvos e respeita posição do goleiro',()=>{
 assert.equal(resumoHall(a).find(m=>m.nome==='Gols').valor,90);
 assert.equal(resumoHall(b).find(m=>m.nome==='Defesas').valor,300);
 assert.equal(resumoHall(b).find(m=>m.nome==='Jogos sem sofrer gols').valor,80);
 assert.ok(!resumoHall(b).some(m=>m.nome==='Gols'));
 assert.ok(resumoHall({}).every(m=>m.valor===0));
});
