import test from 'node:test';
import assert from 'node:assert/strict';
import {cartasDaCarreira,cartasTreinadorExpress,personalizarCarta,resolverPoseCarta} from '../src/jogador/express/cartas.js';
import {registrarAcervoExpress} from '../src/jogador/express/acervo.js';
const atleta={etapa:'fim',ano:2046,perfil:{codigo:'colecao',nome:'Lucas',nac:'BRA',idade:40,ovr:85,posicao:'ATA'},temporadas:[{ano:2045,idade:39,clube:'A',ovrAntes:86,ovrDepois:85,titulos:[]}]};
const a={ano:2046,idade:40,clube:'B',reputacaoAntes:60,reputacaoDepois:80,posLiga:1,posicaoEsperada:9,acesso:'Acesso',jogos:38,vitorias:30,derrotas:0,titulos:[{nome:'Liga',tipo:'liga'},{nome:'Copa',tipo:'copa'},{nome:'Libertadores',tipo:'continental'}]};
const b={ano:2050,idade:44,clube:'Brasil',nac:'BRA',tipoEquipe:'selecao',reputacaoAntes:80,reputacaoDepois:92,jogos:8,vitorias:6,titulos:[{nome:'Copa do Mundo',tipo:'selecao'}]};
const estado={...atleta,etapa:'tecnico',tecnicoExpress:{anoInicio:2046,fase:'fim',temporadas:[a,b]}};
test('coleção técnica separada, sem inventar conquistas ou alterar coleção atleta',()=>{
 const c=cartasTreinadorExpress(estado);assert.deepEqual(cartasDaCarreira(estado),cartasDaCarreira(atleta));assert.ok(c.every(x=>x.id.startsWith('tec:')&&x.posicao==='TEC'));assert.equal(new Set(c.map(x=>x.id)).size,c.length);assert.ok(c.some(x=>x.edicao==='tecnicoAcesso'));assert.ok(c.some(x=>x.edicao==='tecnicoMundial'&&x.trofeu==='Copa do Mundo'));assert.ok(c.some(x=>x.edicao==='tecnicoHall'&&x.ovr===92));assert.equal(c.filter(x=>x.trofeu).length,4);
});
test('personalização técnica formal não altera outras cartas',()=>{
 const c=cartasTreinadorExpress(estado)[0],n=personalizarCarta(estado,c.id,{fundo:'aurora',pose:'gol'});assert.equal(cartasTreinadorExpress(n)[0].visual.fundo,'aurora');assert.equal(resolverPoseCarta(cartasTreinadorExpress(n)[0]),'gala');assert.deepEqual(cartasDaCarreira(n),cartasDaCarreira(estado));assert.equal(cartasTreinadorExpress(estado)[0].visual.fundo,'');
});
test('acervo preserva coleção técnica após snapshot anterior do jogador',()=>{
 const m=new Map(),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 const r=registrarAcervoExpress(estado,s);assert.equal(r.tecnico.cartas.length,cartasTreinadorExpress(estado).length);assert.equal(r.tecnico.picoReputacao,92);assert.deepEqual(registrarAcervoExpress(atleta,s).tecnico,r.tecnico);
});
