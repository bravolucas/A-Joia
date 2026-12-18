import test from 'node:test';
import assert from 'node:assert/strict';
import {agirConvivenciaHistoria,promessaPosicaoAcordoF6,promessasAnterioresF6,moralIndividualHistoria} from '../src/treinador/convivenciaHistoria.js';
import {opcoesAprendizadoPosicionalF5} from '../src/simulacao/aprendizadoPosicionalF5.js';
import {criarPromessaPosicaoF6} from '../src/treinador/promessaPosicaoF6.js';
import {criarJogador} from '../src/jogador/rapido.js';

// Atleta real do gerador (atributos e traços), usado como cadastro do mundo.
const real=criarJogador({nome:'Lateral',nac:'BRA',posicao:'LD',codigo:'F6-POS'});
const atletaMundo={id:'7',nome:'Lateral',posicao:'LD',idade:21,clubeNome:'A',attrs:real.attrs,ovr:60,personalidade:real.personalidade};
const opcoes=opcoesAprendizadoPosicionalF5(atletaMundo);
const alvo=opcoes[0]?.posicao;
const base=(gestaoAtleta={id:'7',nome:'Lateral',posicao:'LD',contrato:3})=>({mundo:{jogadores:[atletaMundo]},tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',moral:50,
 gestao:{clube:'A',elenco:[gestaoAtleta],movimentos:[]},
 convivenciaHistoria:{versao:1,clube:'A',ano:2030,acordos:[{id:'7',papel:'rotacao',jogos:[],conversa:false}],partidas:[]}}});
const prometer=posicao=>({tipo:'promessa-posicao',id:'7',posicao,clube:'A',ano:2030});
const acordo=t=>t.convivenciaHistoria.acordos.find(a=>a.id==='7');

test('F6.3 posição: só posições do plano F5, uma vez, fora da partida',()=>{
 assert.ok(alvo,'o atleta precisa ter posição alternativa a aprender');
 const c=base(),n=agirConvivenciaHistoria(c,prometer(alvo)),p=acordo(n.tecnico).promessaPosicaoF6;
 assert.equal(p.posicao,alvo);assert.ok(Number.isInteger(p.metaDias)&&p.metaDias>=36);
 assert.equal(agirConvivenciaHistoria(n,prometer(alvo)),n,'segunda promessa recusada');
 assert.equal(agirConvivenciaHistoria(c,prometer('GOL')),c,'posição fora das opções');
 const manual={...c,tecnico:{...c.tecnico,partidaManualHistoria:{}}};assert.equal(agirConvivenciaHistoria(manual,prometer(alvo)),manual);
 assert.equal(criarPromessaPosicaoF6(atletaMundo,alvo,null),null);
});

test('F6.3 posição: progresso pela exposição registrada e julgamento pela posição aprendida',()=>{
 const n=agirConvivenciaHistoria(base(),prometer(alvo)),t=n.tecnico,a=acordo(t),meta=a.promessaPosicaoF6.metaDias;
 assert.deepEqual(promessaPosicaoAcordoF6(t,a),{status:'em-andamento',impacto:0,dias:0});
 const exposto={...t,exposicaoIndividualF5:{versao:1,clube:'A',ano:2030,registros:[{id:'7',funcao:'posicao:'+alvo,dias:20},{id:'7',funcao:'outra',dias:90}]}};
 assert.equal(promessaPosicaoAcordoF6(exposto,a).dias,20);
 // Fechamento: técnico no ano seguinte; elenco ressincronizado do mundo.
 const aprendeu={...t,ano:2031,fase:'resultado',gestao:{...t.gestao,elenco:[{id:'7',nome:'Lateral',posicao:'LD',contrato:2,posicoesSecundarias:[{posicao:alvo,apto:true,origem:'treinamento-f5'}]}]}};
 assert.deepEqual(promessasAnterioresF6(aprendeu).map(p=>[p.tipo,p.status,p.impacto]),[['posicao','cumprida',4]]);
 const naoAprendeu={...t,ano:2031,fase:'resultado'};
 assert.deepEqual(promessasAnterioresF6(naoAprendeu).map(p=>[p.status,p.impacto]),[['descumprida',-4]]);
 const neutro=moralIndividualHistoria({...base().tecnico,ano:2031},undefined,'7').valor;
 assert.equal(moralIndividualHistoria(naoAprendeu,undefined,'7').valor,neutro-4);
 const saiu={...naoAprendeu,gestao:{...naoAprendeu.gestao,elenco:[]}};
 assert.deepEqual(promessasAnterioresF6(saiu).map(p=>p.status),['encerrada']);
 assert.ok(meta>=36&&meta<=90);
});
