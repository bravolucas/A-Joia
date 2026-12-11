import test from 'node:test';
import assert from 'node:assert/strict';
import {JOGADORES_REAIS_BASE} from '../src/dados/data.js';
import {nacionalidadeAtletaReal} from '../src/dados/nacionalidadesAtletasReais.js';
import {nomeNacionalidadeAtleta} from '../src/dados/nomeNacionalidadeAtleta.js';
import {corrigirNacionalidadesAtletasReais} from '../src/dados/corrigirNacionalidadeAtletasReais.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {registrarSelecoesDoAno} from '../src/simulacao/selecoesAtletas.js';

const chave = (nome, clube) => `${clube}\u0000${nome}`;

test('o cadastro auditado cobre cada identidade e usa o mesmo país em duas gerações', () => {
  const cat = new Map(JOGADORES_REAIS_BASE.map(({nome,time}) => [
    chave(nome, time), nacionalidadeAtletaReal(nome, time),
  ]));
  assert.equal(cat.size, JOGADORES_REAIS_BASE.length);
  assert.ok([...cat.values()].every(nac =>
    typeof nac === 'string' && nomeNacionalidadeAtleta(nac) !== nac));
  assert.equal(nacionalidadeAtletaReal('Alan Franco', 'Atlético-MG'), 'EQU');
  assert.equal(nacionalidadeAtletaReal('Alan Franco', 'São Paulo'), 'ARG');
  assert.equal(nacionalidadeAtletaReal('Alan Franco', 'Santos'), undefined);
  assert.equal(nacionalidadeAtletaReal('Maurício', 'Palmeiras'), 'PAR');
  assert.equal(nomeNacionalidadeAtleta('UKR'), 'Ucrânia');
  assert.equal(nomeNacionalidadeAtleta(null), 'Nacionalidade não confirmada');

  for (const seed of ['elencos-1', 'elencos-2']) {
    const {jogadores} = gerarMundoJogadores(geradorTecnico(seed));
    const gerados = new Map(jogadores.filter(p => !p.daBase).map(p => [chave(p.nome,p.clubeOrigem),p.nac]));
    for (const [id,nac] of cat) assert.equal(gerados.get(id), nac, id);
    assert.ok(jogadores.some(p => !cat.has(chave(p.nome,p.clubeOrigem)) && p.nac));
  }
});

test('saves corrigem o atleta transferido e seus espelhos e preservam a história já registrada', () => {
  const jogador = {id:8,nome:'Alan Franco',clubeOrigem:'Atlético-MG',clubeNome:'Milan',nac:'ARG',jogos:56};
  const homonimo = {id:9,nome:'Alan Franco',clubeOrigem:'São Paulo',clubeNome:'Milan',nac:'ARG'};
  const revelacao = {...jogador,id:10,daBase:true,nac:'ITA'};
  const guzman = {id:11,nome:'John Guzmán',clubeOrigem:'Nacional',nac:null};
  const universo = {selecoes:{Argentina:{atletas:{8:{jogos:2}}}}};
  const c = {mundo:{jogadores:[jogador,homonimo,revelacao,guzman]},universo,elenco:[{id:'m8',nac:'ARG'}],
    tecnico:{gestao:{elenco:[{mundoId:8,nac:'ARG'}],mercado:[{mundoId:8,nac:'ARG'}]}}};

  const atual = corrigirNacionalidadesAtletasReais(c);
  assert.deepEqual(atual.mundo.jogadores[0], {...jogador,nac:'EQU',nacOrigem:'verificada'});
  assert.deepEqual(atual.mundo.jogadores[1], {...homonimo,nacOrigem:'verificada'});
  assert.equal(atual.mundo.jogadores[2],revelacao);
  assert.deepEqual(atual.mundo.jogadores[3],{...guzman,nac:'COL',nacOrigem:'verificada'});
  assert.equal(atual.elenco[0].nac,'EQU');
  assert.equal(atual.tecnico.gestao.elenco[0].nac,'EQU');
  assert.equal(atual.tecnico.gestao.mercado[0].nac,'EQU');
  assert.equal(atual.universo,universo);
  assert.equal(jogador.nac,'ARG');
  assert.equal(corrigirNacionalidadesAtletasReais(atual),atual);
});

test('nacionalidades corrigidas abastecem as seleções e dados inconclusivos não geram convocação', () => {
  const mundo = {jogadores:[
    {id:1,nome:'Alan Franco',clubeOrigem:'Atlético-MG',nac:'ARG',posicao:'MC',ovr:78},
    {id:2,nome:'Alan Franco',clubeOrigem:'São Paulo',nac:'ARG',posicao:'ZAG',ovr:76},
    {id:3,nome:'Atleta sem país',nac:null,posicao:'ATA',ovr:99},
  ]};
  const {mundo:{jogadores}} = corrigirNacionalidadesAtletasReais({mundo});
  const copa = {nome:'Copa do Mundo',tipo:'copaMundo',fases:[{fase:'Final',jogos:[
    {casa:'Equador',fora:'Argentina',golsCasa:1,golsFora:0},
  ]}]};
  const selecoes = registrarSelecoesDoAno({}, {ano:2026,torneios:[copa]}, jogadores);
  assert.deepEqual(Object.keys(selecoes.Equador.atletas), ['1']);
  assert.deepEqual(Object.keys(selecoes.Argentina.atletas), ['2']);
});

test('a migração atualiza apenas o cadastro vivo e espelhos identificados do Arquivo Vivo', () => {
  const real = {id:8,nome:'Alan Franco',clubeOrigem:'Atlético-MG',nac:'ARG'};
  const proprio = {...real,id:9,voce:true};
  const jovem = {...real,id:10,daBase:true};
  const outro = {id:8,nome:'Outro jogador',nac:'BRA'};
  const u = {atletas:{8:{nome:real.nome,nac:'ARG',historico:[{ano:2026}]}},edicoes:[{ano:2026}],selecoes:{Argentina:{atletas:{8:{jogos:2}}}}};
  const c = {mundo:{jogadores:[real,proprio,jovem]},universo:u,tecnico:{universo:u,gestao:{mercado:[{mundoId:8,nac:'ARG'},outro]}}};
  const r = corrigirNacionalidadesAtletasReais(c);
  assert.equal(r.mundo.jogadores[1],proprio);
  assert.equal(r.mundo.jogadores[2],jovem);
  assert.equal(r.tecnico.gestao.mercado[0].nac,'EQU');
  assert.equal(r.tecnico.gestao.mercado[1],outro);
  assert.equal(r.universo.atletas[8].nac,'EQU');
  assert.equal(r.universo.atletas[8].historico,u.atletas[8].historico);
  assert.equal(r.universo.edicoes,u.edicoes);
  assert.equal(r.universo.selecoes,u.selecoes);
  assert.equal(r.universo,r.tecnico.universo);
  assert.equal(corrigirNacionalidadesAtletasReais(r),r);
});
