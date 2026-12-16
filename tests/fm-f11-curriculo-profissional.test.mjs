import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculoProfissionalF11} from '../src/treinador/curriculoProfissionalF11.js';
const base={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'A',tipoEquipe:'clube',estilo:'equilibrado'};
test('F11 preserva campanhas por ano e equipe, inclusive seleção e retorno',()=>{
 const t={...base,temporadas:[{ano:2027,clube:'A',tipoEquipe:'clube',vitorias:10,empates:5,derrotas:5,jogos:20,promovido:true},{ano:2028,clube:'B',tipoEquipe:'clube',vitorias:2,empates:1,derrotas:7,pediuDemissao:true},{ano:2028,clube:'Portugal',tipoEquipe:'selecao',jogos:5,vitorias:3,empates:1,derrotas:1},{ano:2029,clube:'A',tipoEquipe:'clube',posicao:2},{ano:2027,clube:'A',tipoEquipe:'clube',jogos:100}]};
 const antes=JSON.stringify(t),r=curriculoProfissionalF11(t);
 assert.equal(r.campanhas.length,4);assert.equal(r.anosRegistrados,3);assert.equal(r.equipesRegistradas,3);
 assert.equal(r.campanhas[0].ano,2029);assert.equal(r.campanhas.at(-1).aproveitamento,58);assert.equal(r.campanhas.at(-1).promovido,true);
 assert.equal(r.campanhas.find(x=>x.clube==='B').situacao,'saida-voluntaria');assert.equal(JSON.stringify(t),antes);
});
test('F11 não inventa números, tipo de equipe, emprego, licenças ou campanhas',()=>{
 const r=curriculoProfissionalF11({...base,desempregado:true,temporadas:[{ano:2029,clube:'A',vitorias:3,jogos:9},{ano:2028,clube:'B',jogos:10,vitorias:2,empates:2,derrotas:2,demitido:true,avaliacaoDiretoria:{pendente:true}},{ano:2027,clube:'C',interrompida:true},{ano:2026,clube:'D',demitido:true},{ano:'2025',clube:'E'}]});
 assert.equal(r.status,'sem-clube');assert.equal(r.equipeAtual,null);assert.equal(r.campanhas[0].tipoEquipe,null);assert.equal(r.campanhas[0].aproveitamento,null);assert.equal(r.campanhas[1].aproveitamento,null);assert.equal(r.campanhas[1].situacao,'avaliacao-pendente');assert.equal(r.campanhas[2].situacao,'interrompida');assert.equal(r.campanhas[3].situacao,'demissao');assert.equal(r.campanhas.length,4);
 assert.equal(curriculoProfissionalF11({...base,clubeInicialEscolhido:false}).status,'inicio');assert.equal(curriculoProfissionalF11({...base,aposentado:true}).status,'encerrado');assert.equal(curriculoProfissionalF11({...base,modalidade:'express'}),null);assert.equal(curriculoProfissionalF11({...base,motorTecnicoVersao:1}),null);
});
