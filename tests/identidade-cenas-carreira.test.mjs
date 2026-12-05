import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalogarIdentidades,selecionarImagemIdentidade,POSES_OBRIGATORIAS} from '../src/comum/identidadesCinematicas.js';
import {normalizarAparencia} from '../src/comum/aparenciaCinematica.js';
const original=Object.fromEntries(POSES_OBRIGATORIAS.map(p=>[p,'original/'+p]));
const arquivos=Object.fromEntries(['modelo-01','modelo-02'].flatMap(m=>POSES_OBRIGATORIAS.map(p=>['/identidades/'+m+'/'+p+'.webp',m+'/'+p])));
const catalogo=catalogarIdentidades(original,arquivos);
test('mesma identidade selecionada acompanha todas as cenas',()=>{
 for(const modelo of ['a','modelo-01','modelo-02']){
  const visual=normalizarAparencia({modelo});
  for(const pose of ['apresentacao','comemoracao','decepcao','neutro','despedida','aposentadoria','treinador','recuperacao','premio-1','premio-2','premio-3']){
   const resultado=selecionarImagemIdentidade(catalogo,visual.modelo,pose,'Atleta');
   assert.equal(resultado?.modelo,modelo,pose);
   assert.ok(resultado.imagem.startsWith((modelo==='a'?'original':modelo)+'/'),pose);
  }
 }
 assert.equal(selecionarImagemIdentidade(catalogo,'modelo-03','premio-1','Atleta'),null);
});
test('componentes das cenas encaminham aparência na seleção de imagem',()=>{
 const ler=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
 assert.match(ler('comum/CerimoniaBola.jsx'),/imagemPoseAtleta\(posePremiacao\(colocado\),nome,aparencia\)/);
 assert.match(ler('jogador/ConvocacaoSelecaoCinema.jsx'),/imagemPoseAtleta\(pose,jogador\?\.nome,jogador\?\.aparencia\)/);
 assert.match(ler('comum/ApresentacaoOficial.jsx'),/imagemPoseAtleta\('apresentacao',nome,props\.aparencia\)/);
 assert.match(ler('jogador/JornadaUI.jsx'),/imagemPoseAtleta\(pose,c\.nome,c\.aparencia\)/);
 assert.match(ler('treinador/CarreiraTecnico.jsx'),/imagemPoseAtleta\('treinador',c\.nome,c\.aparencia\)/);
 assert.match(ler('jogador/FechamentoTemporada.jsx'),/<CerimoniaBola aparencia=\{c\.aparencia\} idade=\{c\.idade\}/);
});
