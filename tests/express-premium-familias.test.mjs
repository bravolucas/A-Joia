import test from 'node:test';
import assert from 'node:assert/strict';
import {familiaCarta,EDICOES_CARTA,RANGS_CARTA,POSES_CARTA,FUNDOS_CARTA,personalizarCarta,cartasDaCarreira,resolverPoseCarta} from '../src/jogador/express/cartas.js';
test('todas as 23 categorias de cartas recebem uma família visual estável',()=>{
 const familias=new Set();
 for(const rank of RANGS_CARTA){
  const f=familiaCarta({ovr:rank.min});assert.equal(f,rank.min>=81?'prestigio':'classica');familias.add(f);
 }
 for(const edicao of Object.keys(EDICOES_CARTA))familias.add(familiaCarta({edicao,ovr:99}));
 assert.deepEqual([...familias].sort(),['acervo','classica','conquista','marco','premiacao','prestigio']);
 assert.equal(familiaCarta({edicao:'hall',ovr:64}),'acervo');
 assert.equal(familiaCarta({edicao:'bola',ovr:77}),'premiacao');
 assert.equal(familiaCarta({edicao:'champions',ovr:91}),'conquista');
 assert.equal(familiaCarta({edicao:'muralha',ovr:72}),'marco');
});
test('editor reúne poses por contexto e mantém gala independente',()=>{
 assert.equal(new Set(POSES_CARTA.map(([id])=>id)).size,POSES_CARTA.length);
 for(const [id,,grupo] of POSES_CARTA)assert.ok(['Automático','Retratos','Em campo','Comemorações','Cerimônia'].includes(grupo),id);
 assert.equal(POSES_CARTA.find(([id])=>id==='capitania')[2],'Em campo');
 assert.equal(resolverPoseCarta({edicao:'hall',ovr:99,visual:{pose:'gol'}}),'gala');
 assert.equal(resolverPoseCarta({edicao:'bola',ovr:99,visual:{pose:'arquivo:gala-neutro'}}),'arquivo:gala-neutro');
});
test('os 12 fundos não alteram famílias, overall, identidade ou conquistas',()=>{
 const estado={etapa:'fim',ano:2030,clube:'A',perfil:{nome:'Atleta',codigo:'x',ovr:90,posicao:'ATA',idade:20,aparencia:{modelo:'modelo-01'}},temporadas:[{ano:2029,idade:19,clube:'A',ovrAntes:88,ovrDepois:90,premios:[{nome:'Bola de Ouro'}]}]};
 const orig=cartasDaCarreira(estado),antes=JSON.stringify(estado);
 for(const [fundo] of FUNDOS_CARTA){
  const e=personalizarCarta(estado,'hall',{fundo,pose:'arquivo:gala-neutro'});
  const cartas=cartasDaCarreira(JSON.parse(JSON.stringify(e)));
  assert.deepEqual(cartas.map(({visual,...c})=>c),orig.map(({visual,...c})=>c));
  assert.deepEqual(cartas.map(familiaCarta),orig.map(familiaCarta));
  assert.equal(cartas.find(c=>c.id==='hall').visual.fundo,fundo);
 }
 assert.equal(JSON.stringify(estado),antes);
});
