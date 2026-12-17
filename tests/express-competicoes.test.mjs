import test from 'node:test';
import assert from 'node:assert/strict';
import {copaMundoExpress,gruposExpress,faseLigaUefaExpress,playoffSerieBExpress,temporadaSelecaoExpress} from '../src/jogador/express/competicoes.js';
const equipes=Array.from({length:48},(_,i)=>({nome:'Equipe '+i,forca:55+i*.8}));
test('Mundial de 48: 12 grupos, 8 terceiros, 32 classificados e cinco fases eliminatórias',()=>{
 for(let i=0;i<100;i++){
 const r=copaMundoExpress({equipes,semente:i,usuario:'Equipe 47'});
 assert.equal(r.grupos.length,12);assert.ok(r.grupos.every(g=>g.length===4&&g.every(x=>x.jogos===3)));
 assert.equal(r.melhoresTerceiros.length,8);assert.equal(new Set(r.classificados).size,32);
 assert.deepEqual(r.fases.map(f=>f.tamanho),[32,16,8,4,2]);
 assert.ok(r.classificados.includes(r.campeao));assert.notEqual(r.campeao,r.vice);
 assert.ok(!r.fases.flatMap(f=>f.eliminados).includes(r.campeao));
 assert.ok(r.usuario.jogos>=3&&r.usuario.jogos<=8);
 assert.deepEqual(r,copaMundoExpress({equipes:[...equipes].reverse(),semente:i,usuario:'Equipe 47'}));
 }
});
test('UEFA: 36 clubes, 8 ou 6 jogos, oito playoffs e 16 nas oitavas',()=>{
 for(const nome of ['Champions League','Europa League','Conference League']){
 const r=faseLigaUefaExpress({equipes:equipes.slice(0,36),semente:nome,usuario:'Equipe 35',nome});
 assert.equal(r.tabela.length,36);assert.ok(r.tabela.every(x=>x.jogos===(nome==='Conference League'?6:8)));
 assert.equal(r.playoff.length,8);assert.equal(new Set(r.classificados).size,16);
 assert.ok(r.tabela.slice(0,8).every(x=>r.classificados.includes(x.nome)));
 assert.ok(r.tabela.slice(24).every(x=>!r.classificados.includes(x.nome)));
 assert.ok(r.classificados.includes(r.campeao));
 }
});
test('Libertadores: 32 clubes e grupos em seis jogos, mata-mata de ida e volta e final única',()=>{
 const r=gruposExpress({equipes:equipes.slice(0,32),semente:1,usuario:'Equipe 31',turnos:2,pernasMata:2,nome:'Libertadores'});
 assert.equal(r.grupos.length,8);assert.ok(r.grupos.every(g=>g.every(x=>x.jogos===6)));
 assert.equal(r.classificados.length,16);assert.ok(r.usuario.jogos<=13);
});
test('Série B: dois acessos diretos e dois por playoff',()=>{
 for(let i=0;i<100;i++){
 const r=playoffSerieBExpress({classificacao:equipes.slice(0,20),semente:i,usuario:'Equipe 2'});
 assert.equal(new Set(r.promovidos).size,4);assert.deepEqual(r.diretos,['Equipe 0','Equipe 1']);
 assert.ok(['Equipe 2','Equipe 5'].includes(r.promovidos[2]));
 assert.ok(['Equipe 3','Equipe 4'].includes(r.promovidos[3]));
 assert.equal(r.usuario.jogos,2);
 }
});
test('seleção: título só é registrado quando o atleta foi convocado e sua seleção venceu',()=>{
 for(let i=0;i<100;i++){
 const args={ano:2030,perfil:{idade:27,ovr:96},selecao:equipes[47],equipes,ultima:{nota:8,jogos:45},semente:i};
 const r=temporadaSelecaoExpress(args);
 assert.equal(r.titulo,r.convocado&&r.campeao===args.selecao.nome);
 const jovem=temporadaSelecaoExpress({...args,perfil:{idade:16,ovr:96}});
 assert.equal(jovem.convocado,false);assert.equal(jovem.titulo,false);assert.equal(jovem.usuario.jogos,0);
 assert.equal(temporadaSelecaoExpress({...args,ano:2031}),null);
 }
});
