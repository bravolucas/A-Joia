import test from 'node:test';import assert from 'node:assert/strict';
import {criarCampanhaCopa,decisaoCopa,escolherCopa,continuarCopa,rodadaAutomaticaCopa,avancarCopaAutomatica,chaveRodadaAutomaticaHistoria} from '../src/treinador/copasEscolha.js';
import {criarAgenda,dataCopa} from '../src/competicoes/calendarioCopas.js';
import {aplicarCopaTecnico,chaveCopaTecnico} from '../src/treinador/copasCarreiraTecnico.js';
const clubes=Array.from({length:32},(_,i)=>({nome:'C'+i,forca:i?95:15,pais:'P'+i%10}));
const op={nome:'Libertadores',tipo:'continental',usuario:'C0',forcaUsuario:15,clubes,ano:2030,formato:'grupos',seed:'continuidade-sul',motorTecnicoVersao:2,gruposSincronizadosHistoria:true};
function eliminado(){
 let c=criarCampanhaCopa(op);
 for(let i=0;i<6;i++){const d=decisaoCopa(c);assert.ok(d?.grupo);c=continuarCopa(escolherCopa(c,d.chave,'controlar'));}
 // Testa uma eliminação real em grupos (força inferior). O seed é fixo.
 assert.ok(c.posicaoInicial>2);assert.equal(c.campeao,null);assert.ok(rodadaAutomaticaCopa(c));return c;
}
test('eliminação não revela campeão; cada ida e volta tem data, chave e resultados próprios',()=>{
 let c=eliminado();const jogos=JSON.stringify(c.jogosUsuario),fases=[];let anterior=-Infinity;
 for(let i=0;i<10&&c.fase!=='fim';i++){
  assert.ok(rodadaAutomaticaCopa(c));const data=dataCopa(c),chave=chaveRodadaAutomaticaHistoria(c);assert.ok(data>anterior);anterior=data;
  const n=avancarCopaAutomatica(c);assert.deepEqual(avancarCopaAutomatica(JSON.parse(JSON.stringify(c))),n);assert.equal(JSON.stringify(n.jogosUsuario),jogos);
  if(n.fase!=='fim')assert.notEqual(chaveRodadaAutomaticaHistoria(n),chave);
  if(n.idaIA)assert.equal(n.fases.length,c.fases.length);
  else fases.push(n.fases.at(-1).fase);
  c=n;
 }
 assert.equal(c.fase,'fim');assert.ok(c.campeao&&c.campeao!==op.usuario);assert.deepEqual(fases,['Oitavas de final','Quartas de final','Semifinal','Final']);
});
test('agenda do treinador confirma apenas a rodada corrente e rejeita chave repetida',()=>{
 const cp=eliminado(),t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'C0',temporadas:[],fase:'calendario',temporadaPausada:{tipo:'calendario'},copasEmJogo:criarAgenda([cp],{ano:2030,clube:'C0'})};
 // Impede a repescagem neste fixture: testa isoladamente a agenda automática.
 t.copasEmJogo.campeonatos[0]={...cp,repescagemSulamericana:false};
 const c={tecnico:t},chave=chaveCopaTecnico(t),n=aplicarCopaTecnico(c,chave,'continuar');
 assert.notEqual(n,c);assert.equal(n.tecnico.copasEmJogo.campeonatos[0].campeao,null);
 assert.ok(n.tecnico.copasEmJogo.dataAtual>t.copasEmJogo.dataAtual);
 assert.equal(aplicarCopaTecnico(n,chave,'continuar'),n);
});
