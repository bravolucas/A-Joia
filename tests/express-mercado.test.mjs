import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES} from '../src/dados/data.js';
import {clubesIniciaisExpress,ofertasTransferenciaExpress,pesoTransferenciaExpress,interesseRenovacaoExpress} from '../src/jogador/express/mercado.js';
const p={codigo:'teste',idade:16,ovr:56,potencial:86,nac:'BRA'};
test('três clubes iniciais jogáveis, distintos e reproduzíveis para cada nacionalidade',()=>{
 for(const n of NACIONALIDADES){
 const perfil={...p,nac:n.id};
 const args={perfil,clubes:CLUBES,ligas:LIGAS};
 const a=clubesIniciaisExpress(args);
 assert.equal(a.length,3);assert.equal(new Set(a.map(x=>x.clube)).size,3);
 assert.ok(a.every(x=>!LIGAS[x.ligaId].naoJogavel));
 assert.deepEqual(a,clubesIniciaisExpress(args));
 }
});
test('inícios brasileiros variam entre diferentes clubes da Série A e B',()=>{
 const todos=new Set();
 for(let i=0;i<100;i++){
 const a=clubesIniciaisExpress({perfil:{...p,codigo:'base-'+i},clubes:CLUBES,ligas:LIGAS});
 assert.ok(a.every(o=>['serieB','brasileirao'].includes(o.ligaId)));
 assert.ok(a[0].forca<=a[1].forca&&a[1].forca<=a[2].forca);
 a.forEach(o=>todos.add(o.clube));
 }
 assert.ok(todos.size>=20);
});
test('retorno espontâneo à origem tem peso menor no auge europeu',()=>{
 const atual={nome:'Real Madrid',liga:'espanha',forca:95},destino={nome:'Flamengo',liga:'brasileirao',forca:86};
 const args={atual,destino,ultima:{nota:7.5,jogos:40}};
 const jovem=pesoTransferenciaExpress({...args,perfil:{...p,idade:26,ovr:88,potencial:94}});
 const veterano=pesoTransferenciaExpress({...args,perfil:{...p,idade:34,ovr:88,potencial:94}});
 assert.ok(jovem>0&&veterano>jovem*10);
 assert.equal(pesoTransferenciaExpress({...args,destino:atual,perfil:{...p,idade:26,ovr:88}}),0);
});
test('mercado anual sem duplicatas, sem atual, sem clubes incompatíveis',()=>{
 const atual=CLUBES.find(c=>c.nome==='Real Madrid');
 for(let i=0;i<200;i++){
 const perfil={...p,codigo:'mercado-'+i,idade:26,ovr:89,potencial:94};
 const args={perfil,atual,clubes:CLUBES,ligas:LIGAS,ano:2036,ultima:{nota:7.5,jogos:40}};
 const a=ofertasTransferenciaExpress(args);
 assert.ok(a.length<=3);
 assert.equal(new Set(a.map(o=>o.clube)).size,a.length);
 assert.ok(a.every(o=>o.clube!==atual.nome&&!LIGAS[o.ligaId].naoJogavel));
 assert.deepEqual(a,ofertasTransferenciaExpress(args));
 }
 assert.deepEqual(ofertasTransferenciaExpress({perfil:{...p,idade:40},atual,clubes:CLUBES,ligas:LIGAS,ano:2050}),[]);
});

test('janela anual tem ao menos uma proposta em todas as idades e níveis jogáveis do catálogo',()=>{
 const jogaveis=CLUBES.filter(c=>LIGAS[c.liga]&&!LIGAS[c.liga].naoJogavel);
 for(let idade=17;idade<40;idade++)for(let ovr=40;ovr<=99;ovr++){
 const atual=jogaveis[(idade*ovr)%jogaveis.length];
 const perfil={...p,codigo:'janela-'+idade+'-'+ovr,idade,ovr,potencial:Math.max(ovr,87)};
 const args={perfil,atual,clubes:CLUBES,ligas:LIGAS,ano:2026+idade-16,ultima:{jogos:20,nota:6.5}};
 const ofertas=ofertasTransferenciaExpress(args);
 assert.ok(ofertas.length>=1&&ofertas.length<=3,idade+' anos, OVR '+ovr);
 assert.equal(new Set(ofertas.map(o=>o.clube)).size,ofertas.length);
 assert.ok(ofertas.every(o=>o.clube!==atual.nome&&!LIGAS[o.ligaId].naoJogavel&&(idade>=27||o.ligaId!=='arabia')));
 assert.deepEqual(ofertas,ofertasTransferenciaExpress(args));
 }
});

test('Express direto V3: três opções por janela quando há catálogo, sem retorno incoerente no auge',()=>{
 const jogaveis=CLUBES.filter(c=>LIGAS[c.liga]&&!LIGAS[c.liga].naoJogavel);
 for(let idade=17;idade<40;idade++)for(let ovr=40;ovr<=99;ovr++){
  const atual=jogaveis[(idade*ovr)%jogaveis.length],perfil={...p,codigo:'direto-'+idade+'-'+ovr,idade,ovr,potencial:Math.max(ovr,87)};
  const args={perfil,atual,clubes:CLUBES,ligas:LIGAS,ano:2026+idade-16,ultima:{jogos:35,nota:7.5},fluxoDireto:true};
  const fica=interesseRenovacaoExpress(args);
  const a=ofertasTransferenciaExpress({...args,limite:fica?2:3});
  assert.equal(a.length+Number(fica),3,idade+' anos, OVR '+ovr);
  assert.equal(new Set(a.map(o=>o.clube)).size,a.length);
  assert.ok(a.every(o=>o.clube!==atual.nome&&!LIGAS[o.ligaId].naoJogavel&&(idade>=27||o.ligaId!=='arabia')));
  assert.deepEqual(a,ofertasTransferenciaExpress({...args,limite:fica?2:3}));
 }
});
test('Express direto V3: elite europeia, diversidade e avanço por desempenho',()=>{
 const atual=CLUBES.find(c=>c.nome==='Real Madrid'),destinos=new Set(),ligas=new Set();
 for(let i=0;i<300;i++){
  const perfil={...p,codigo:'elite-direto-'+i,idade:26,ovr:89,potencial:95};
  const args={perfil,atual,clubes:CLUBES,ligas:LIGAS,ano:2036,ultima:{nota:7.8,jogos:45},fluxoDireto:true,limite:3};
  const a=ofertasTransferenciaExpress(args);
  assert.equal(a.length,3);
  for(const o of a){assert.ok(['inglaterra','espanha','italia','alemanha','franca','portugal','holanda','turquia'].includes(o.ligaId));assert.ok(o.forca>=79);destinos.add(o.clube);ligas.add(o.ligaId);}
 }
 assert.ok(destinos.size>=15&&ligas.size>=4);
 const base=CLUBES.find(c=>c.nome==='Santos');
 for(let i=0;i<50;i++){
  const perfil={...p,codigo:'salto-direto-'+i,idade:23,ovr:85,potencial:94};
  const a=ofertasTransferenciaExpress({perfil,atual:base,clubes:CLUBES,ligas:LIGAS,ano:2033,ultima:{nota:8,jogos:45,titulos:[{tipo:'liga'}],ovrAntes:81,ovrDepois:85},fluxoDireto:true,limite:3});
  assert.equal(a[0].tipo,'Salto de carreira');
 }
});
