import test from 'node:test';
import assert from 'node:assert/strict';
import {escalacaoHistoricaTecnico} from '../src/treinador/escalacaoHistoricaTecnico.js';
import {iniciarSessaoPartidaHistoria,avancarSessaoPartidaHistoria,resultadoSessaoPartidaHistoria,decidirSessaoPartidaHistoria} from '../src/treinador/sessaoPartidaHistoria.js';
import {PARAMETROS_DISCIPLINA_HISTORIA as D,criarEstadoDinamicoHistoria,taxasDinamicasHistoria,placarDinamicoHistoria} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {registrarPartidaHistoria} from '../src/treinador/registroPartidaHistoria.js';
import {estatisticasDasPartidas} from '../src/simulacao/estatisticasMundo.js';
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'];
const sem={...D,amareloPorMinuto:0,vermelhoPorMinuto:0,lesaoPorMinuto:0};
const folha=(n,confirmado=true)=>({clube:'A',emergenciaPosicionalHistoria:true,...(confirmado?{cadastroConfirmadoHistoria:true}:{}),titulares:vagas.map((vaga,i)=>({vaga,jogador:i<n?{id:'p'+i,nome:'Atleta '+i,posicao:vaga,ovr:80,condicaoHistoria:100}:null})),banco:[]});
const contexto=f=>({escalacao:f,semente:'teste-wo',pro:'A',contra:'B'});
const iniciar=f=>iniciarSessaoPartidaHistoria({pro:0,contra:0},contexto(f));
test('zero a seis atletas confirmados perdem antes do início sem minutos, gols ou cartões',()=>{
 for(let n=0;n<7;n++){
  const f=folha(n),s=avancarSessaoPartidaHistoria(iniciar(f),15,sem),r=resultadoSessaoPartidaHistoria(s);
  assert.equal(s.estado.ate,0);assert.equal(s.estado.encerramento.antesDoInicio,true);
  assert.equal(s.estado.encerramento.jogadores.pro,n);assert.deepEqual([r.pro,r.contra],[0,3]);
  assert.deepEqual(r.finalizacoes,[]);assert.deepEqual(s.estado.disciplina,[]);
  assert.equal(s.estado.genericosPro.length,0);
  const j=registrarPartidaHistoria({casa:'A',fora:'B',golsCasa:r.pro,golsFora:r.contra,escalacao:f,finalizacoes:r.finalizacoes,dinamicaHistoria:r.dinamicaHistoria},['wo',n]);
  assert.ok(j.cronologia.some(e=>e.tipo==='encerramento'));assert.equal(j.cronologia.filter(e=>e.tipo==='gol').length,0);
  assert.deepEqual(j.participantesHistoria,[]);assert.deepEqual(j.lancesAtletas,[null,null]);
  assert.throws(()=>decidirSessaoPartidaHistoria(s,{tipo:'tatica',estilo:'atacar'}));
 }
});
test('sete a dez atletas disputam partida com taxas penalizadas e sem W.O. inicial',()=>{
 const taxas={pro:1.5,contra:1.5},normal=taxasDinamicasHistoria(taxas,criarEstadoDinamicoHistoria(contexto(folha(11))),1,sem);
 for(let n=7;n<11;n++){
  const f=folha(n),e=criarEstadoDinamicoHistoria(contexto(f)),p=taxasDinamicasHistoria(taxas,e,1,sem);
  assert.ok(p.pro<normal.pro);assert.ok(p.contra>normal.contra);
  const s=avancarSessaoPartidaHistoria(iniciar(f),90,sem);assert.equal(s.estado.ate,90);
  assert.equal(s.estado.encerramento,undefined);assert.equal(s.estado.periodos[0].jogadores.pro,n);
 }
});
test('cadastro legado parcial não comprova W.O.; cadastro confirmado vazio é distinguido',()=>{
 const legado=avancarSessaoPartidaHistoria(iniciar(folha(3,false)),15,sem);
 assert.equal(legado.estado.encerramento,undefined);
 const c={tecnico:{clube:'A',ano:2030,modalidade:'historia',motorTecnicoVersao:2,formacao:'4-4-2',gestao:{clube:'A',cadastroUnificado:true,elenco:[]}},mundo:{elencosCompletos:true,jogadores:[]}};
 const f=escalacaoHistoricaTecnico(c);assert.equal(f.cadastroConfirmadoHistoria,true);assert.equal(f.vagasAbertas,11);
 assert.equal(escalacaoHistoricaTecnico({...c,mundo:{jogadores:[]}}),null);
});
test('substituição manual fora de posição respeita OVR efetivo e não altera o banco',()=>{
 const f=folha(11);f.banco=[{id:'r',nome:'Reserva',posicao:'ZAG',ovr:80,condicaoHistoria:100}];
 let s=iniciar(f);s=decidirSessaoPartidaHistoria(s,{tipo:'troca',sai:'p10',entra:'r'});
 s=avancarSessaoPartidaHistoria(JSON.parse(JSON.stringify(s)),15,sem);
 const r=s.estado.participantes.find(p=>p.id==='r');assert.equal(r.vaga,'ATA');assert.equal(r.ovr,80);assert.equal(r.ovrEfetivoHistoria,56);assert.equal(r.improvisado,true);
 assert.equal(s.estado.substituicoes.length,1);assert.equal(f.banco[0].ovrEfetivoHistoria,undefined);
 const antigo=folha(11,false);delete antigo.emergenciaPosicionalHistoria;antigo.banco=f.banco;
 assert.throws(()=>decidirSessaoPartidaHistoria(iniciar(antigo),{tipo:'troca',sai:'p10',entra:'r'}));
});
test('W.O. não gera participações projetadas nem gols no cadastro de nenhum dos times',()=>{
 const f=folha(6),r=resultadoSessaoPartidaHistoria(avancarSessaoPartidaHistoria(iniciar(f),15,sem));
 const jogo=registrarPartidaHistoria({casa:'A',fora:'B',golsCasa:0,golsFora:3,escalacao:f,finalizacoes:[],dinamicaHistoria:r.dinamicaHistoria},['wo-estatisticas']);
 const jogadores=['A','B'].flatMap(clubeNome=>vagas.map((posicao,i)=>({id:clubeNome+i,clubeNome,posicao,ovr:80,carreira:{jogos:0,gols:0}})));
 const mundo={temporada:1,jogadores};
 const card={ano:2030,clube:'A',liga:'brasileirao',classificacoesMundo:{brasileirao:{jogos:[jogo]}}};
 const n=estatisticasDasPartidas(mundo,mundo,card,'teste',{separarClubesHistoria:true});
 assert.ok(n.jogadores.every(p=>p.jogos===0&&p.gols===0&&p.carreira.jogos===0&&p.carreira.gols===0));
});
