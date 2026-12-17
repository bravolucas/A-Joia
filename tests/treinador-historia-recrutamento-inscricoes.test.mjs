import test from 'node:test';
import assert from 'node:assert/strict';
import {inscricaoCopaAposTransferenciaHistoria,sincronizarCopasMercadoHistoria,verificarSaidaDisponibilidadeHistoria} from '../src/treinador/inscricoesMercadoHistoria.js';
const jogo={casa:'B',fora:'C',golsCasa:1,golsFora:0,lancesAtletas:[{ids:['1'],gols:[]},null]};
const cp={usuario:'A',nome:'Copa',fase:'grupos',forcas:{A:60,B:70,C:65},forcaUsuario:60,pool:[{nome:'A',forca:60},{nome:'B',forca:70}],jogosLiga:[jogo],sorteios:[{id:'fixo'}]};
test('inscrição distingue participação comprovada, ausência e súmula desconhecida',()=>{
 assert.equal(inscricaoCopaAposTransferenciaHistoria(cp,{id:1},'B').liberado,false);
 assert.equal(inscricaoCopaAposTransferenciaHistoria(cp,{id:2},'B').liberado,true);
 assert.equal(inscricaoCopaAposTransferenciaHistoria(cp,{id:2},'C').liberado,false);
 assert.equal(inscricaoCopaAposTransferenciaHistoria(cp,{id:1},'D').liberado,true);
});
test('copas atualizam força futura e preservam jogos/sorteios; confronto em andamento bloqueia',()=>{
 const agenda={campeonatos:[cp]},mov=[{id:'1',de:'B',para:'A'}],r=sincronizarCopasMercadoHistoria(agenda,mov,{A:65,B:67},'A');
 assert.equal(r.ok,true);const c=r.agenda.campeonatos[0];assert.equal(c.forcaUsuario,65);assert.equal(c.forcas.B,67);assert.equal(c.jogosLiga,cp.jogosLiga);assert.equal(c.sorteios,cp.sorteios);assert.equal(c.inscricoesMercadoHistoria['1'].clube,'A');assert.equal(cp.forcaUsuario,60);
 assert.equal(sincronizarCopasMercadoHistoria({campeonatos:[{...cp,pernaIda:jogo}]},mov,{A:65},'A').ok,false);
});
test('proteção de saúde impede apagar afastamento por transferência',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,medicoHistoria:{ativos:[{id:'1',inicio:2030*336,retorno:2030*336+15,gravidade:'leve'}]}};
 assert.equal(verificarSaidaDisponibilidadeHistoria(t,'1',1.1).ok,false);
 assert.equal(verificarSaidaDisponibilidadeHistoria(t,'2',1.1).ok,true);
});
