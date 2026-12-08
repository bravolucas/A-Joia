import test from 'node:test';
import assert from 'node:assert/strict';
import {criarCampanhaCopa,decisaoCopa,escolherCopa,chancesDecisaoCopa,continuarCopa,simularCampanhaCopa} from '../src/treinador/copasEscolha.js';
import {cartaPretemporadaRapida,aplicarPretemporadaRapida} from '../src/treinador/pretemporadaRapida.js';
import {probabilidadesConfrontoTecnico} from "../src/treinador/tecnico.js";
import {prepararCopasTecnico} from "../src/treinador/copasCarreiraTecnico.js";
const base={nome:'Copa teste',tipo:'copa',usuario:'A',forcaUsuario:75,clubes:[{nome:'A',forca:75},{nome:'B',forca:80}],ano:2030,formato:'mata',seed:'motor-v2',motorTecnicoVersao:2,perfilTecnicoUsuario:{estilo:'defensivo'}};
test('copa v2 conserva perfil após serialização e revela odds da decisão',()=>{
 const c=JSON.parse(JSON.stringify(criarCampanhaCopa(base))),d=decisaoCopa(c);
 assert.equal(d.motorTecnicoVersao,2);assert.equal(d.perfilTecnicoUsuario.estilo,'defensivo');
 const p=chancesDecisaoCopa(d,'controlar');assert.ok(Math.abs(p.vitoria+p.empate+p.derrota-1)<1e-10);
 const n=escolherCopa(c,d.chave,'controlar');assert.deepEqual(n.resultado.revelacao.probabilidades,p);
 assert.equal(escolherCopa(n,d.chave,'controlar'),n);
});
test('campeão da copa v2 pertence ao quadro e execução é determinística',()=>{
 const c=simularCampanhaCopa(base);assert.ok(['A','B'].includes(c.campeao));assert.notEqual(c.campeao,c.vice);assert.deepEqual(c,simularCampanhaCopa(base));
});
test('preparação v2 não inventa atleta nem altera força nominal ou cria bônus futuro',()=>{
 const t={motorTecnicoVersao:2,modalidade:'historia',fase:'pretemporada',ano:2030,clube:'A',elenco:75,moral:50};
 const c={tecnico:t},carta=cartaPretemporadaRapida(t);
 for(const o of carta.opcoes){const n=aplicarPretemporadaRapida(c,carta.chave,o.id);assert.equal(n.tecnico.elenco,75);assert.equal(n.tecnico.efeitosPendentes,undefined);assert.equal(n.tecnico.personagens,undefined);assert.equal(n.tecnico.modoTreinadorRapido,false);assert.equal(aplicarPretemporadaRapida(n,carta.chave,o.id),n);}
});

test('plano História muda as probabilidades em liga e copa e sobrevive à recarga', () => {
 const t = {
  motorTecnicoVersao: 2, modalidade: 'historia', fase: 'pretemporada',
  ano: 2030, clube: 'Corinthians', liga: 'brasileirao', elenco: 75, moral: 50,
 };
 const adversario = {nome: 'Palmeiras', forca: 75, casa: true};
 const carta = cartaPretemporadaRapida(t);
 const escolher = opcao => JSON.parse(JSON.stringify(
  aplicarPretemporadaRapida({tecnico: t}, carta.chave, opcao).tecnico
 ));
 const vertical = escolher('ataque');
 const blocoBaixo = escolher('recuperacao');
 assert.equal(vertical.moral, t.moral);
 assert.equal(vertical.elenco, t.elenco);
 const ligaVertical = probabilidadesConfrontoTecnico(vertical, adversario);
 const ligaBlocoBaixo = probabilidadesConfrontoTecnico(blocoBaixo, adversario);
 assert.ok(ligaVertical.empate < ligaBlocoBaixo.empate);
 const copa = plano => prepararCopasTecnico(plano, 75).campeonatos[0];
 const perfilVertical = copa(vertical).perfilTecnicoUsuario;
 const perfilBlocoBaixo = copa(blocoBaixo).perfilTecnicoUsuario;
 assert.ok(perfilVertical.ataque > perfilBlocoBaixo.ataque);
 assert.ok(perfilVertical.defesa < perfilBlocoBaixo.defesa);
 for (const mudanca of [{ano: 2031}, {clube: 'Palmeiras'}, {modalidade: 'express'}]) {
  const alterado = {...vertical, ...mudanca};
  assert.deepEqual(probabilidadesConfrontoTecnico(alterado, adversario),
   probabilidadesConfrontoTecnico({...alterado, preparoHistoria: null}, adversario));
 }
});
