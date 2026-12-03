import test from 'node:test';
import assert from 'node:assert/strict';
import {RANGS_CARTA,rangoCarta,cartasDaCarreira} from '../src/jogador/express/cartas.js';
test('cada overall tem exatamente uma identidade e o limite superior é 99',()=>{
 for(let ovr=0;ovr<=99;ovr++){assert.equal(RANGS_CARTA.filter(r=>ovr>=r.min&&ovr<=r.max).length,1);assert.ok(rangoCarta(ovr).max>=ovr);}
 assert.equal(rangoCarta(81).id,'elite');assert.equal(rangoCarta(95).id,'lendario');
});
test('cartas preservam o overall, clube, ano e conquistas efetivas após recarregar',()=>{
 const estado={etapa:'fim',ano:2029,perfil:{nome:'Atleta',codigo:'x',nac:'BRA',posicao:'ATA',idade:19,ovr:79,aparencia:{tom:'original'}},clube:'B',temporadas:[
 {ano:2026,idade:16,ovrAntes:58,ovrDepois:64,clube:'A',jogos:30,gols:12},
 {ano:2027,idade:17,ovrAntes:64,ovrDepois:81,clube:'B',jogos:40,gols:45,titulos:[{nome:'Libertadores'}]},
 {ano:2028,idade:18,ovrAntes:81,ovrDepois:79,clube:'B',jogos:40,gols:45,premios:[{nome:'Bola de Ouro'}]}]};
 const antes=JSON.stringify(estado),cartas=cartasDaCarreira(estado);
 assert.equal(JSON.stringify(estado),antes);assert.deepEqual(cartas,cartasDaCarreira(JSON.parse(antes)));
 assert.equal(new Set(cartas.map(c=>c.id)).size,cartas.length);
 assert.equal(cartas.find(c=>c.id==='rank:bronze').clube,'A');
 assert.equal(cartas.find(c=>c.id==='libertadores:2027').ovr,81);
 assert.equal(cartas.find(c=>c.id==='bola:2028').ovr,79);
 assert.ok(cartas.some(c=>c.id==='marco:gols:100'));
 assert.equal(cartas.find(c=>c.id==='hall').ovr,81);
 assert.ok(cartas.every(c=>c.aparencia.tom==='original'));
 assert.ok(!cartas.some(c=>c.edicao==='copaMundo'));
 assert.ok(!cartasDaCarreira({...estado,etapa:'resumo'}).some(c=>c.edicao==='hall'));
});
