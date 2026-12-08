import test from 'node:test';
import assert from 'node:assert/strict';
import {regraDisciplinaHistoria as regra,saldoDisciplinaHistoria as saldo,disponibilidadeDisciplinaHistoria as disponibilidade,registrosCopaDisciplinaHistoria as copa} from '../src/treinador/disciplinaEntrePartidasHistoria.js';
const cartao=(tipo='amarelo',extras={})=>({tipo,time:'A',atleta:{id:'p'},...extras});
const jogo=(id,...disciplina)=>({partidaId:id,casa:'A',fora:'B',dinamicaHistoria:{disciplina}});
const apurar=registros=>saldo(registros,'A',regra('brasileirao')).get('p');
test('terceiro amarelo suspende por um jogo e a folga não consome',()=>{
 const jogos=[jogo('1',cartao()),jogo('2',cartao()),jogo('3',cartao())];
 assert.deepEqual(apurar(jogos),{amarelos:0,suspensao:1});
 assert.equal(apurar([...jogos,{folga:true}]).suspensao,1);
 assert.equal(apurar([...jogos,jogo('4')]).suspensao,0);
});
test('expulsão por segundo amarelo preserva amarelo anterior sem dupla punição',()=>{
 const jogos=[jogo('1',cartao()),jogo('2',cartao(),cartao(),cartao('vermelho',{segundoAmarelo:true}))];
 assert.deepEqual(apurar(jogos),{amarelos:1,suspensao:1});
 assert.deepEqual(apurar([...jogos,jogo('3')]),{amarelos:1,suspensao:0});
});
test('ida e volta são partidas distintas; resultado agregado e recarga não duplicam',()=>{
 const ida=jogo('ida',cartao('vermelho')),volta=jogo('volta');
 assert.equal(apurar(copa({pernaIda:ida,resultado:{jogo:ida}})).suspensao,1);
 const agregado={agregado:true,partidas:[ida,volta]};
 const registros=JSON.parse(JSON.stringify(copa({jogosUsuario:[agregado],resultado:{jogo:agregado}})));
 assert.equal(apurar(registros).suspensao,0);
});
test('competições isoladas; Express e saves anteriores não recebem punições inventadas',()=>{
 const t={motorTecnicoVersao:2,modalidade:'historia',clube:'A',ano:2030,liga:'brasileirao',temporadaPausada:{confrontos:[{registroPartida:jogo('1',cartao('vermelho'))}]}};
 assert.equal(disponibilidade(t).get('p').suspensao,1);
 assert.equal(disponibilidade(t,{tipo:'copa',competicao:'Copa',registros:[]}).size,0);
 assert.equal(disponibilidade({...t,modalidade:'express'}).size,0);
 assert.equal(disponibilidade({...t,temporadaPausada:{ano:2029,confrontos:t.temporadaPausada.confrontos}}).size,0);
 assert.equal(regra('espanha').limiar,5);
});
