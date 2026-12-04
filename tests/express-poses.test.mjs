import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {escolherPose,IDS_BIBLIOTECA,RETRATOS_CARTA} from '../src/comum/posesCinematicas.js';
import {POSES_CARTA,FUNDOS_CARTA,personalizarCarta,visualCarta,cartasDaCarreira} from '../src/jogador/express/cartas.js';
test('poses individuais das cartas apontam para retratos locais existentes do modelo original',()=>{
 const arquivos=Object.fromEntries(IDS_BIBLIOTECA.map(id=>[id,id+'.webp']));
 const poses=POSES_CARTA.filter(([v])=>v.startsWith('arquivo:'));
 assert.equal(poses.length,RETRATOS_CARTA.length);
 assert.ok(poses.length>=20);
 assert.equal(new Set(poses.map(([v])=>v)).size,poses.length);
 for(const [pose] of poses){
  const id=pose.slice(8);
  assert.ok(existsSync(new URL('../arte/jornada/personagens/'+id+'.webp',import.meta.url)),id);
  assert.equal(escolherPose(pose,arquivos,'atleta-1'),id+'.webp');
  assert.equal(escolherPose(pose,arquivos,'atleta-2'),id+'.webp');
 }
 assert.equal(escolherPose('arquivo:bola-ouro-b',arquivos),null);
 assert.equal(escolherPose('arquivo:inexistente',arquivos),null);
});
test('cada pose exata e cada fundo persistem sem trocar dados da carta',()=>{
 const estado={etapa:'fim',ano:2030,perfil:{nome:'Atleta',codigo:'x',ovr:88,idade:22,posicao:'ATA'},clube:'A',temporadas:[{ano:2029,idade:21,clube:'A',ovrAntes:87,ovrDepois:88,titulos:[{nome:'Libertadores',tipo:'continental'}]}]};
 for(const [pose] of POSES_CARTA)for(const [fundo] of FUNDOS_CARTA){
  const editado=JSON.parse(JSON.stringify(personalizarCarta(estado,'libertadores:2029',{pose,fundo})));
  assert.deepEqual(visualCarta(editado,'libertadores:2029'),{pose,fundo});
  const carta=cartasDaCarreira(editado).find(c=>c.id==='libertadores:2029');
  assert.equal(carta.ovr,88);assert.equal(carta.trofeu,'Libertadores');assert.equal(carta.codigo,'x');
 }
});
