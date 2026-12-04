import test from 'node:test';
import assert from 'node:assert/strict';
import {indexarRetratosExpress,identidadesDisponiveisExpress,retratoExpress,POSES_OBRIGATORIAS} from '../src/jogador/express/identidades.js';
import {criarPerfilExpress} from '../src/jogador/express/atleta.js';
import {cartasDaCarreira} from '../src/jogador/express/cartas.js';
const arquivos={};
for(const [tipo,id] of [['field','p001'],['goalkeeper','gk001']])for(const pose of POSES_OBRIGATORIAS)arquivos['/arte/express/players/'+tipo+'/'+id+'/'+pose+(id==='p001'?'.png':'.webp')]=id+'/'+pose;
arquivos['/arte/express/players/field/p001/comemoracao-02.webp']='p001/comemoracao-02';
arquivos['/arte/express/players/field/p002/neutro.webp']='p002/neutro';
const indice=indexarRetratosExpress(arquivos);
test('catálogo habilita somente modelos completos da posição correta',()=>{
 assert.deepEqual(identidadesDisponiveisExpress(indice,'ATA').map(m=>m.id),['original','p001']);
 assert.deepEqual(identidadesDisponiveisExpress(indice,'GOL').map(m=>m.id),['original','gk001']);
 assert.deepEqual(identidadesDisponiveisExpress({},'ATA').map(m=>m.id),['original']);
});
test('poses variam deterministicamente sem trocar o rosto',()=>{
 for(let i=0;i<50;i++){
  const args={indice,identidade:'p001',pose:'comemoracao',semente:'temporada-'+i};
  const r=retratoExpress(args);assert.ok(r.startsWith('p001/'));assert.equal(retratoExpress(args),r);
 }
 assert.equal(retratoExpress({indice,identidade:'p001',pose:'premio-1'}),'p001/gala');
 assert.equal(retratoExpress({indice,identidade:'p001',pose:'treino'}),'p001/determinacao');
 assert.equal(retratoExpress({indice,identidade:'p008',pose:'gala'}),null);
});
test('perfil e cartas históricas preservam identidade ao recarregar',()=>{
 const perfil=criarPerfilExpress({codigo:'rosto',nome:'Atleta',nac:'BRA',posicao:'ATA',identidade:'p001'});
 const estado={perfil,etapa:'fim',ano:2027,clube:'A',temporadas:[{ano:2026,idade:16,ovrAntes:50,ovrDepois:55,clube:'A'}]};
 assert.equal(perfil.identidade,'p001');
 assert.ok(cartasDaCarreira(estado).every(c=>c.identidade==='p001'));
 assert.deepEqual(cartasDaCarreira(JSON.parse(JSON.stringify(estado))),cartasDaCarreira(estado));
 assert.equal(criarPerfilExpress({codigo:'rosto',nome:'Atleta',nac:'BRA',posicao:'ATA'}).identidade,'original');
});
