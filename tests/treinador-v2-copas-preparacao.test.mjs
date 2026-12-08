import { registrarPartidaHistoria } from "../src/treinador/registroPartidaHistoria.js";
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarCampanhaCopa,decisaoCopa,escolherCopa,chancesDecisaoCopa,continuarCopa,simularCampanhaCopa} from '../src/treinador/copasEscolha.js';
import {cartaPretemporadaRapida,aplicarPretemporadaRapida} from '../src/treinador/pretemporadaRapida.js';
import {probabilidadesConfrontoTecnico} from "../src/treinador/tecnico.js";
import {prepararCopasTecnico,prepararPartidaCopaHistoria,aplicarCopaTecnico} from "../src/treinador/copasCarreiraTecnico.js";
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

test('a folha do História afeta o setor correspondente na liga e nas copas', () => {
 const t={motorTecnicoVersao:2,modalidade:'historia',clube:'Corinthians',liga:'brasileirao',ano:2030,elenco:75,moral:50};
 const adversario={forca:75,casa:true};
 const titulares=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA']
  .map((vaga,id)=>({vaga,jogador:{id,ovr:75}}));
 const folha={clube:t.clube,titulares,banco:[]};
 const semGoleiro={...folha,titulares:[{vaga:'GOL',jogador:null},...titulares.slice(1)]};
 const forte=probabilidadesConfrontoTecnico(t,adversario,null,folha);
 const fraca=probabilidadesConfrontoTecnico(t,adversario,null,semGoleiro);
 assert.ok(fraca.derrota>forte.derrota);
 assert.deepEqual(probabilidadesConfrontoTecnico(t,adversario,null,{...folha,banco:[{ovr:99}]}),forte);
 const perfil=f=>prepararCopasTecnico(t,75,f).campeonatos[0].perfilTecnicoUsuario;
 assert.equal(perfil(folha).ataque,perfil(semGoleiro).ataque);
 assert.ok(perfil(folha).defesa>perfil(semGoleiro).defesa);
 const legado={...t,motorTecnicoVersao:1};
 assert.deepEqual(probabilidadesConfrontoTecnico(legado,adversario,null,semGoleiro),probabilidadesConfrontoTecnico(legado,adversario));
});

test('copa do História atualiza a prévia e registra o onze em campo sem alterar o histórico anterior', () => {
 const cp=criarCampanhaCopa(base);
 const anterior={casa:'A',fora:'Z',golsCasa:2,golsFora:0};
 cp.jogosUsuario.push(anterior);
 const tecnico={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'A',moral:50,temporadas:[],
  copasEmJogo:{clube:'A',ano:2030,indice:0,campeonatos:[cp]}};
 const jogadores=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'].map((posicao,id)=>({
  id,nome:'Atleta '+id,clubeNome:'A',posicao,ovr:75,
 }));
 const c={tecnico,mundo:{jogadores}};
 const desfalcado={...c,mundo:{jogadores:jogadores.map(j=>j.posicao==='GOL'?{...j,suspenso:true}:j)}};
 const previa=estado=>decisaoCopa(prepararPartidaCopaHistoria(estado,cp).campanha);
 const d=previa(desfalcado);
 assert.equal(d.chave,previa(c).chave);
 assert.ok(chancesDecisaoCopa(d,'controlar').derrota>chancesDecisaoCopa(previa(c),'controlar').derrota);
 const atual=aplicarCopaTecnico(desfalcado,d.chave,'controlar').tecnico.copasEmJogo.campeonatos[0];
 assert.deepEqual(atual.resultado.revelacao.probabilidades,chancesDecisaoCopa(d,'controlar'));
 assert.equal(atual.resultado.jogo.escalacao.titulares[0].jogador,null);
 assert.ok(atual.resultado.jogo.partidaId);
 assert.equal(atual.resultado.jogo.cronologia.filter(e=>e.tipo==='gol').length,atual.resultado.jogo.golsCasa+atual.resultado.jogo.golsFora);
 assert.deepEqual(atual.jogosUsuario[0],anterior);
 assert.equal(cp.resultado,null);
 assert.equal(aplicarCopaTecnico(desfalcado,'chave-antiga','controlar'),desfalcado);
});

test('o registro guarda os gols da prorrogação após o minuto 90 e é idempotente',()=>{
 const jogo={casa:'A',fora:'B',golsCasa:3,golsFora:2,prorrogacao:{golsCasa:2,golsFora:1},penaltis:true};
 const chave=['copa',2030,'Teste','volta'];
 const n=registrarPartidaHistoria(jogo,chave);
 assert.deepEqual(n,registrarPartidaHistoria(jogo,chave));
 assert.equal(n.cronologia.filter(e=>e.minuto<=90).length,2);
 assert.equal(n.cronologia.filter(e=>e.minuto>90&&e.minuto<=120).length,3);
 assert.equal(n.cronologia.at(-1).golsCasa,3);
 assert.equal(n.cronologia.at(-1).golsFora,2);
 assert.equal(registrarPartidaHistoria(n,chave),n);
 assert.equal(jogo.cronologia,undefined);
});
