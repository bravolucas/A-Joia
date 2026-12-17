import test from 'node:test';
import assert from 'node:assert/strict';
import {RANGS_CARTA,rangoCarta,cartasDaCarreira,personalizarCarta,visualCarta} from '../src/jogador/express/cartas.js';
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

test('novas edições exigem conquistas efetivas e mantêm os troféus identificados',()=>{
 const estado={etapa:'fim',ano:2031,perfil:{nome:'Atleta',codigo:'x',nac:'BRA',posicao:'ATA',idade:21,ovr:88},clube:'A',temporadas:Array.from({length:5},(_,i)=>({ano:2026+i,idade:16+i,clube:'A',ovrAntes:70,ovrDepois:88,gols:i===4?40:12,titulos:i===4?[{tipo:'liga',nome:'Brasileirão'},{tipo:'copa',nome:'Copa do Brasil'},{tipo:'continental',nome:'Libertadores'}]:[]}))};
 const cartas=cartasDaCarreira(estado);
 for(const edicao of ['liga','copa','libertadores','triplice','lealdade','goleador'])assert.ok(cartas.some(c=>c.edicao===edicao),edicao);
 assert.equal(cartas.find(c=>c.edicao==='liga').trofeu,'Brasileirão');
 assert.equal(cartas.filter(c=>c.edicao==='goleador').length,1);
 assert.ok(!cartas.some(c=>['europa','conference','muralha'].includes(c.edicao)));
 const goleiro={...estado,perfil:{...estado.perfil,posicao:'GOL'},temporadas:[{...estado.temporadas[0],gols:0,cleanSheets:20,titulos:[{tipo:'continental',nome:'Europa League'}]}]};
 const g=cartasDaCarreira(goleiro);
 assert.ok(g.some(c=>c.edicao==='muralha'));assert.ok(g.some(c=>c.edicao==='europa'));
 assert.ok(!g.some(c=>c.edicao==='triplice'||c.edicao==='lealdade'));
 const conf={...goleiro,temporadas:[{...goleiro.temporadas[0],cleanSheets:19,titulos:[{tipo:'continental',nome:'Conference League'}]}]};
 assert.ok(cartasDaCarreira(conf).some(c=>c.edicao==='conference'));assert.ok(!cartasDaCarreira(conf).some(c=>c.edicao==='muralha'));
 assert.deepEqual(cartas,cartasDaCarreira(JSON.parse(JSON.stringify(estado))));
});

test('personalização de fundo e retrato é persistente, cosmética e independente por carta',()=>{
 const estado={etapa:'fim',ano:2030,clube:'A',perfil:{nome:'Atleta',codigo:'x',posicao:'ATA',ovr:81,idade:20},temporadas:[{ano:2029,idade:19,clube:'A',ovrAntes:80,ovrDepois:81,titulos:[{tipo:'continental',nome:'Libertadores'}]}]};
 const antes=JSON.stringify(estado),original=cartasDaCarreira(estado);
 let editado=personalizarCarta(estado,'libertadores:2029',{fundo:'noturno',pose:'gala'});
 editado=personalizarCarta(editado,'atual',{fundo:'facetas',pose:'neutro'});
 assert.equal(JSON.stringify(estado),antes);
 assert.deepEqual(visualCarta(editado,'atual'),{fundo:'facetas',pose:'neutro'});
 const salvo=JSON.parse(JSON.stringify(editado)),cartas=cartasDaCarreira(salvo);
 assert.deepEqual(cartas.find(c=>c.edicao==='libertadores').visual,{fundo:'noturno',pose:'gala'});
 assert.deepEqual(cartas.map(({visual,...c})=>c),original.map(({visual,...c})=>c));
 assert.equal(personalizarCarta(editado,'copaMundo:2029',{fundo:'metal'}),editado);
 assert.equal(personalizarCarta(editado,'atual',{fundo:'falso',pose:'invalida'}),editado);
 assert.deepEqual(visualCarta(personalizarCarta(editado,'atual',{fundo:'',pose:''}),'atual'),{fundo:'',pose:''});
});

test('catálogo de poses exatas aponta a arquivos reais e recortes da mesma identidade',async()=>{
 const {RETRATOS_CARTA,escolherPose,IDS_BIBLIOTECA}=await import('../src/comum/posesCinematicas.js');
 const {enquadramentoRetrato}=await import('../src/comum/enquadramentoRetrato.js');
 const {POSES_CARTA}=await import('../src/jogador/express/cartas.js');
 const {existsSync}=await import('node:fs');
 const arquivos=Object.fromEntries(IDS_BIBLIOTECA.map(id=>[id,id+'.webp']));
 assert.equal(RETRATOS_CARTA.length,23);
 assert.equal(new Set(RETRATOS_CARTA.map(([id])=>id)).size,23);
 for(const [id] of RETRATOS_CARTA){
  assert.ok(!id.endsWith('-b'));
  assert.ok(existsSync(new URL('../arte/jornada/personagens/'+id+'.webp',import.meta.url)),id);
  assert.ok(enquadramentoRetrato(id),id);
  assert.ok(POSES_CARTA.some(([v])=>v==='arquivo:'+id),id);
  assert.equal(escolherPose('arquivo:'+id,arquivos,'carreira-1'),arquivos[id]);
  assert.equal(escolherPose('arquivo:'+id,arquivos,'carreira-2'),arquivos[id]);
 }
 assert.equal(escolherPose('arquivo:bola-ouro-b',arquivos),null);
});


test('quatro novos acabamentos mantêm a categoria, retrato e saves antigos',()=>{
 const estado={etapa:'decisao',ano:2029,clube:'A',perfil:{nome:'Atleta',codigo:'x',posicao:'ATA',ovr:81,idade:20},temporadas:[]};
 const original=cartasDaCarreira(estado);
 for(const fundo of ['aurora','arena','constelacao','cristal']){
  const editado=personalizarCarta(estado,'atual',{fundo,pose:'arquivo:determinacao'});
  assert.deepEqual(visualCarta(JSON.parse(JSON.stringify(editado)),'atual'),{fundo,pose:'arquivo:determinacao'});
  assert.deepEqual(cartasDaCarreira(editado),original);
  assert.equal(editado.perfil,estado.perfil);
 }
 assert.deepEqual(visualCarta(estado,'atual'),{fundo:'',pose:''});
});
