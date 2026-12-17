import test from 'node:test';
import assert from 'node:assert/strict';
import {pedidosSaidaHistoria,estadoConvivenciaHistoria,agirConvivenciaHistoria} from '../src/treinador/convivenciaHistoria.js';
import {gerarOfertasTecnico,prepararGestaoTecnico} from '../src/treinador/mercadoTecnico.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const acordo=id=>({id,papel:'titular',jogos:Array.from({length:8},()=>({minutos:0,duracao:90})),conversa:true});
const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2031,gestao:{clube:'A',elenco:[{id:'1',nome:'Um',posicao:'ATA'},{id:'2',nome:'Dois',emprestimo:{dono:'B'}}]},convivenciaHistoria:{versao:1,clube:'A',ano:2030,acordos:[acordo('1'),acordo('2'),acordo('3')],partidas:[]}};
test('pedido anterior sobrevive somente uma edição e apenas para atleta próprio',()=>{
 assert.deepEqual(pedidosSaidaHistoria(t).map(p=>p.id),['1']);
 assert.deepEqual(pedidosSaidaHistoria({...t,ano:2032}),[]);
 assert.deepEqual(pedidosSaidaHistoria({...t,clube:'B'}),[]);
 assert.deepEqual(pedidosSaidaHistoria({...t,modalidade:'express'}),[]);
 assert.equal(estadoConvivenciaHistoria(t).acordos.length,0);
 const c=agirConvivenciaHistoria({tecnico:t},{tipo:'definir',id:'1',papel:'rotacao',clube:'A',ano:2031});
 assert.equal(pedidosSaidaHistoria(c.tecnico).length,1);
 const recarga=JSON.parse(JSON.stringify(c.tecnico));assert.deepEqual(pedidosSaidaHistoria(recarga),pedidosSaidaHistoria(c.tecnico));
 recarga.convivenciaHistoria.acordos[0].jogos=Array.from({length:5},()=>({minutos:90,duracao:90}));assert.equal(pedidosSaidaHistoria(recarga).length,0);
});
test('pedidos afetam ofertas definitivas sem listar nem transferir automaticamente',()=>{
 const c=prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2031,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2031,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
 const g=c.tecnico.gestao,acordos=g.elenco.map(j=>acordo(String(j.mundoId??j.id)));
 const estado={...c,tecnico:{...c.tecnico,convivenciaHistoria:{versao:1,clube:g.clube,ano:2030,acordos,partidas:[]}}};
 const antes=structuredClone(estado),ofertas=gerarOfertasTecnico(estado);
 assert.ok(ofertas.some(o=>o.motivo==='pedido-saida'));assert.ok(ofertas.filter(o=>o.motivo==='pedido-saida').every(o=>o.tipo==='definitiva'));
 assert.deepEqual(gerarOfertasTecnico(estado),ofertas);assert.deepEqual(estado,antes);
});
