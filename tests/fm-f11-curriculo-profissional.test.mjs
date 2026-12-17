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

test('F11 lê acesso e rebaixamento reais do motor, resolve tipo legado pelo catálogo e usa títulos oficiais',()=>{
 const t={...base,temporadas:[{ano:2027,clube:'A',liga:'serieB',acesso:{de:'serieB',para:'brasileirao'}},{ano:2028,clube:'A',liga:'brasileirao',rebaixado:{de:'brasileirao',para:'serieB'}},{ano:2029,clube:'Portugal',selecaoNome:'Portugal',liga:'selecao:UEFA',competicao:'Eliminatórias da Copa'},{ano:2029,clube:'B',liga:'serieB',acesso:{de:'serieB',para:'serieB'}}]};
 const titulos=[{ano:2027,clube:'A',nome:'Série B'},{ano:2027,clube:'A',nome:'Série B'},{ano:2029,clube:'Portugal',nome:'Eurocopa'},{ano:2029,clube:'C',nome:'Outra taça'}];
 const r=curriculoProfissionalF11(t,{clubes:[{nome:'A'},{nome:'B'}],titulos});
 assert.equal(r.campanhas.find(x=>x.ano===2027).promovido,true);assert.equal(r.campanhas.find(x=>x.ano===2027).tipoEquipe,'clube');assert.equal(r.campanhas.find(x=>x.ano===2027).titulos.join(','),'Série B');
 assert.equal(r.campanhas.find(x=>x.ano===2028).rebaixado,true);assert.equal(r.campanhas.find(x=>x.clube==='Portugal').tipoEquipe,'selecao');assert.equal(r.campanhas.find(x=>x.clube==='Portugal').competicao,'Eliminatórias da Copa');
 assert.equal(r.campanhas.find(x=>x.clube==='B').promovido,false);assert.equal(r.campanhas.find(x=>x.clube==='B').titulos.length,0);assert.equal(curriculoProfissionalF11(t).campanhas[0].titulos,null);
});

test('F11 agrupa experiência documentada e cursos reais sem inferir licenças ou idiomas',()=>{
 const t={...base,formacaoLoja:5,temporadas:[{ano:2027,clube:'A',liga:'serieB',jogos:20},{ano:2028,clube:'A',liga:'brasileirao',jogos:30},{ano:2028,clube:'B',liga:'brasileirao'},{ano:2029,clube:'Portugal',tipoEquipe:'selecao',liga:'selecao:UEFA',jogos:8},{ano:2029,clube:'Desconhecido',jogos:3}],carteiraTecnico:{compras:[{id:'licenca',ano:2027,clube:'A'},{id:'licenca',ano:2027,clube:'A'},{id:'mentoria',ano:2028,clube:'B'},{id:'analise',ano:2028}]},anoSabatico:[{ano:2026,escolha:'curso'},{ano:2025,escolha:'esperar'}]};
 const r=curriculoProfissionalF11(t,{clubes:[{nome:'A',pais:'Brasil'},{nome:'B',pais:'Brasil'}],selecoes:[{nome:'Portugal',pais:'Portugal'}],titulos:[{ano:2027,clube:'A',nome:'Série B'}]});
 const br=r.mercados.find(x=>x.nome==='Brasil');
 assert.equal(br.campanhas,3);assert.equal(br.anos,2);assert.equal(br.clubes,2);assert.equal(br.jogos,null);assert.equal(br.titulos,1);assert.equal(r.campanhasSemMercado,1);assert.equal(r.mercados.find(x=>x.nome==='Portugal').jogos,8);assert.equal(r.ligas.find(x=>x.nome==='serieB').jogos,20);
 assert.equal(r.formacao.length,3);assert.equal(r.formacao.map(x=>x.tipo).join(','),'mentoria,curso,curso-sabatico');assert.equal(curriculoProfissionalF11({...base,formacaoLoja:5}).formacao.length,0);
});
