import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculoProfissionalF11} from '../src/treinador/curriculoProfissionalF11.js';
import {evidenciasProfissionaisF11} from '../src/treinador/evidenciasProfissionaisF11.js';
test('F11 indicadores ponderados e metas avaliadas sem contar pendências',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,temporadas:[{ano:2026,clube:'A',jogos:10,vitorias:10,empates:0,derrotas:0,cumpriuObjetivo:true,acesso:true},{ano:2027,clube:'A',jogos:30,vitorias:0,empates:0,derrotas:30,cumpriuObjetivo:false,rebaixado:true},{ano:2028,clube:'B',jogos:4,vitorias:2,empates:1,derrotas:1,cumpriuObjetivo:true,avaliacaoDiretoria:{pendente:true}},{ano:2029,clube:'B',jogos:9,vitorias:1,empates:1,derrotas:1,cumpriuObjetivo:false,interrompida:true,demitido:true},{ano:2030,clube:'B',cumpriuObjetivo:true,pediuDemissao:true}]};
 const c=curriculoProfissionalF11(t,{clubes:[{nome:'A',pais:'Brasil'},{nome:'B',pais:'Portugal'}],titulos:[]});
 const antes=JSON.stringify(c),r=evidenciasProfissionaisF11(c.campanhas),br=r.porMercado.find(x=>x.mercado==='Brasil');
 assert.equal(br.aproveitamento,25);assert.equal(br.metasCumpridas,1);assert.equal(br.metasAvaliadas,2);assert.equal(br.acessos,1);assert.equal(br.rebaixamentos,1);
 assert.equal(r.geral.jogosAvaliados,44);assert.equal(r.geral.aproveitamento,28);assert.equal(r.geral.campanhasComResultados,3);assert.equal(r.geral.metasAvaliadas,2);assert.equal(r.geral.demissoes,1);assert.equal(JSON.stringify(c),antes);
});
test('F11 ausência de evidência não é nota zero ou fracasso',()=>{
 const r=evidenciasProfissionaisF11([{mercado:'Brasil',jogos:null,titulos:null,objetivoCumprido:null}]);
 assert.equal(r.geral.aproveitamento,null);assert.equal(r.geral.metasAvaliadas,0);assert.equal(r.geral.titulos,null);assert.equal(evidenciasProfissionaisF11([]).geral.aproveitamento,null);
});
