import test from 'node:test';
import assert from 'node:assert/strict';
import {cartaFormal,posePermitidaCarta,resolverPoseCarta,visualCarta,personalizarCarta,cartasDaCarreira,FUNDOS_CARTA} from '../src/jogador/express/cartas.js';
const estado=()=>({etapa:'fim',ano:2030,clube:'A',perfil:{nome:'Atleta',codigo:'x',nac:'BRA',posicao:'ATA',ovr:89,idade:20,aparencia:{modelo:'modelo-01',tom:'original'}},temporadas:[{ano:2029,idade:19,clube:'A',ovrAntes:86,ovrDepois:89,premios:[{nome:'Bola de Ouro'}]}]});
test('Bola de Ouro e Hall usam exclusivamente retratos formais',()=>{
 for(const edicao of ['bola','hall']){
  assert.equal(cartaFormal(edicao),true);
  for(const pose of ['gala','arquivo:gala-neutro','arquivo:gala-confianca',''])assert.ok(posePermitidaCarta(edicao,pose));
  for(const pose of ['gol','capitania','arquivo:jogador-neutro','invalida'])assert.equal(posePermitidaCarta(edicao,pose),false);
  assert.equal(resolverPoseCarta({edicao,ovr:89,visual:{pose:'gol'}}),'gala');
  assert.equal(resolverPoseCarta({edicao,ovr:89,visual:{pose:'arquivo:gala-aceno'}}),'arquivo:gala-aceno');
 }
 assert.equal(resolverPoseCarta({ovr:89,visual:{pose:'gol'}}),'gol');
});
test('save antigo mantém o rosto e metadados sem aceitar edição esportiva no Hall',()=>{
 const e=estado(),antes=JSON.stringify(e);
 const rejeitado=personalizarCarta(e,'hall',{pose:'gol'});
 assert.equal(rejeitado,e);
 const editado=personalizarCarta(e,'hall',{pose:'arquivo:gala-aceno',fundo:'arquivo'});
 const salvo=JSON.parse(JSON.stringify(editado));
 assert.deepEqual(visualCarta(salvo,'hall'),{pose:'arquivo:gala-aceno',fundo:'arquivo'});
 assert.equal(JSON.stringify(e),antes);
 assert.equal(salvo.perfil.aparencia.modelo,'modelo-01');
 assert.deepEqual(cartasDaCarreira(salvo).map(({visual,...c})=>c),cartasDaCarreira(e).map(({visual,...c})=>c));
});
test('novos fundos são independentes da edição, das conquistas e da identidade',()=>{
 for(const fundo of ['safira','arquivo','prisma']){
  assert.ok(FUNDOS_CARTA.some(([id])=>id===fundo));
  const e=estado(),editado=personalizarCarta(e,'atual',{fundo,pose:'gol'});
  assert.deepEqual(visualCarta(JSON.parse(JSON.stringify(editado)),'atual'),{fundo,pose:'gol'});
  assert.deepEqual(cartasDaCarreira(editado),cartasDaCarreira(e));
  assert.equal(editado.perfil,e.perfil);
 }
});
