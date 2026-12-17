import test from 'node:test';
import assert from 'node:assert/strict';
import {POSES_OBRIGATORIAS,catalogarIdentidades,selecionarImagemIdentidade} from '../src/comum/identidadesCinematicas.js';
import {normalizarAparencia} from '../src/comum/aparenciaCinematica.js';
const originais=Object.fromEntries(POSES_OBRIGATORIAS.map(id=>[id,'original/'+id+'.webp']));
const pacote=id=>Object.fromEntries(POSES_OBRIGATORIAS.map(p=>['/identidades/'+id+'/'+p+'.webp',id+'/'+p+'.webp']));
test('somente pacotes completos entram na biblioteca, e o modelo original é preservado',()=>{
 const incompleto={'/identidades/modelo-2/jogador-neutro.webp':'modelo-2/neutro.webp'};
 const cat=catalogarIdentidades(originais,{...incompleto,...pacote('modelo-1')});
 assert.deepEqual(cat.map(x=>x.id),['a','modelo-1']);
 assert.equal(selecionarImagemIdentidade(cat,'modelo-2','neutro','x'),null);
 assert.equal(selecionarImagemIdentidade(cat,'a','neutro','x').imagem,'original/jogador-neutro.webp');
});
test('identidade escolhida não muda entre retrato, campo e cerimônia após recarga',()=>{
 const cat=catalogarIdentidades(originais,{...pacote('modelo-1'),...pacote('modelo-2')});
 for(const modelo of ['modelo-1','modelo-2']){
  const visual=JSON.parse(JSON.stringify(normalizarAparencia({modelo,tom:'claro',cabelo:'preto'})));
  assert.equal(visual.modelo,modelo);
  for(const pose of ['neutro','capitania','comemoracao','gala','premio-1','arquivo:gala-neutro']){
   const imagem=selecionarImagemIdentidade(cat,visual.modelo,pose,'atleta');
   assert.equal(imagem.modelo,modelo);assert.ok(imagem.imagem.startsWith(modelo+'/'));
  }
 }
 assert.equal(normalizarAparencia({modelo:'b'}).modelo,'a');
 assert.equal(normalizarAparencia({}).modelo,'a');
});
