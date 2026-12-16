import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarCandidaturaTecnico} from '../src/treinador/mercadoProfissionalV2.js';
import {lerCriteriosCandidaturaF11} from '../src/treinador/criteriosCandidaturaF11.js';
import {relatorioCandidaturasF11} from '../src/treinador/relatorioCandidaturasF11.js';
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'Santos',reputacao:25,temporadas:[]};
test('F11 explica critérios de vagas reais sem veto por nível',()=>{
 const clube={nome:'Real Madrid',liga:'espanha',elenco:95},vagas=new Set([clube.nome]);
 const a=avaliarCandidaturaTecnico({tecnico:t,clube,vagas});
 assert.equal(a.status,'elegivel');assert.equal(a.compatibilidade,'fora-da-faixa');assert.ok(a.chance>0);assert.equal(a.criteriosF11.compatibilidade,a.compatibilidade);assert.equal(a.criteriosF11.experienciaLiga,0);assert.equal(a.criteriosF11.afinidadeTatica,0);
 assert.equal(avaliarCandidaturaTecnico({tecnico:t,clube,vagas:new Set()}).criteriosF11,undefined);
 assert.equal(avaliarCandidaturaTecnico({tecnico:{...t,modalidade:'express'},clube,vagas}).criteriosF11,undefined);
});
test('F11 conserva snapshot histórico sem retroagir avaliação',()=>{
 const clube={nome:'Real Madrid',liga:'espanha',elenco:95},a=avaliarCandidaturaTecnico({tecnico:t,clube,vagas:new Set([clube.nome])});
 const c={...t,reputacao:99,candidaturasTecnico:[{ano:2029,clube:'A',aceito:true},{ano:2030,clube:clube.nome,aceito:false,criteriosF11:a.criteriosF11}]};
 const antes=JSON.stringify(c),r=relatorioCandidaturasF11(c);
 assert.deepEqual(r.registros[0].criteriosF11,a.criteriosF11);assert.equal(r.registros[1].criteriosF11,null);assert.equal(lerCriteriosCandidaturaF11({...a.criteriosF11,prestigio:NaN}),null);assert.equal(JSON.stringify(c),antes);
});

import {consultarVagasTecnico,candidatarTecnico} from '../src/treinador/tecnico.js';
test('F11 grava avaliação da candidatura real, preserva vagas livres e recarga',()=>{
 const nomes=['Real Madrid','Barcelona','Liverpool','Santos','Palmeiras','Corinthians','Flamengo','Avaí','Milan'];
 const postos=Object.fromEntries(nomes.map(nome=>[nome,{tecnicoId:null,motivoVaga:'fim-contrato'}]));
 const tecnico={...t,clube:null,desempregado:true,idade:40,fase:'resultado',reputacao:10,propostas:[],mercadoTecnicosIA:{postos,tecnicos:{}},candidaturasTecnico:[]};
 let c={nome:'Auditoria F11',codigo:'F11-SNAPSHOT',idade:40,tecnico};
 const inicial=JSON.stringify(c),vagas=consultarVagasTecnico(tecnico);
 assert.ok(vagas.length>5);
 for(const v of vagas){
  const esperado=consultarVagasTecnico(c.tecnico).find(x=>x.nome===v.nome).avaliacao.criteriosF11;
  const n=candidatarTecnico(c,v.nome);assert.notEqual(n,c);
  assert.deepEqual(n.tecnico.candidaturasTecnico.at(-1).criteriosF11,esperado);
  assert.equal(candidatarTecnico(n,v.nome),n);c=n;
 }
 assert.equal(JSON.stringify({nome:'Auditoria F11',codigo:'F11-SNAPSHOT',idade:40,tecnico}),inicial);
 assert.ok(c.tecnico.candidaturasTecnico.length>5);
 const antes=relatorioCandidaturasF11(c.tecnico).registros;
 const recarga=JSON.parse(JSON.stringify(c));recarga.tecnico.reputacao=99;
 assert.deepEqual(relatorioCandidaturasF11(recarga.tecnico).registros,antes);
 assert.ok(recarga.tecnico.propostas.every(p=>recarga.tecnico.candidaturasTecnico.some(x=>x.clube===p.nome&&x.aceito)));
 const fechado={...c,tecnico:{...tecnico,fase:'pretemporada'}};assert.equal(candidatarTecnico(fechado,vagas[0].nome),fechado);
});
