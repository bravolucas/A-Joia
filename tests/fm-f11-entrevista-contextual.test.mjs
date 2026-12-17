import test from 'node:test';
import assert from 'node:assert/strict';
import {entrevistaContextualF11} from '../src/treinador/entrevistaContextualF11.js';
import {registrarNegociacaoF11} from '../src/treinador/negociacoesProfissionaisF11.js';
const p={nome:'Avaí',liga:'brasileirao',tipo:'clube',salario:20};
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,propostas:[p],temporadas:[{ano:2029,clube:'Santos',liga:'brasileirao',posicao:5,jogos:38},{ano:2028,clube:'B',liga:'espanha',posicao:1,interrompida:true}]};
test('F11 entrevista usa apenas proposta disponível e campanhas registradas',()=>{
 const antes=JSON.stringify(t),e=entrevistaContextualF11(t,p);
 assert.equal(e.evidencia.campanhas,1);assert.equal(e.evidencia.mesmaLiga,1);assert.equal(e.evidencia.credencial,null);assert.equal(e.evidencia.reforcosAcompanhados,null);assert.equal(e.evidencia.operacoesFinanceiras,null);
 assert.equal(entrevistaContextualF11(t,{...p,nome:'Outro'}),null);
 assert.equal(entrevistaContextualF11({...t,modalidade:'express'},p),null);
 assert.equal(JSON.stringify(t),antes);
});
test('F11 distingue seleção de clube e conserva a resposta na negociação',()=>{
 const s={nome:'Portugal',tipo:'selecao',liga:'selecao:UEFA'},e=entrevistaContextualF11({...t,propostas:[s]},s);
 assert.equal(e.perfil,'selecao');assert.equal(e.prioridade,'Preparação da seleção');
 const r=registrarNegociacaoF11(t,{proposta:p,estrategia:'salario',risco:.2,salarioPedido:24,aceita:false}).negociacoesF11[0];
 assert.equal(r.entrevistaF11.resposta,entrevistaContextualF11(t,p).respostas.salario);assert.equal(r.entrevistaF11.evidencia.campanhas,1);assert.equal(r.aceita,false);assert.equal(r.risco,.2);
});

test('F11 usa a proposta canônica e ignora duplicações, saída e avaliação pendente',()=>{
 const a=t.temporadas[0],x={...t,temporadas:[a,{...a},{ano:2028,clube:'B',liga:'brasileirao',posicao:4,jogos:30,pediuDemissao:true},{ano:2027,clube:'Portugal',liga:'selecao:UEFA',tipoEquipe:'selecao',jogos:5,avaliacaoSelecaoPendente:true},{...a,ano:2031}]};
 const real=entrevistaContextualF11(x,p),alterado=entrevistaContextualF11(x,{...p,tipo:'selecao',liga:'espanha'});
 assert.deepEqual(alterado,real);assert.equal(real.evidencia.campanhas,1);assert.equal(real.evidencia.mesmaLiga,1);
});
test('F11 evidências registradas permanecem após atualização do currículo e recarga',()=>{
 const x={...t,atividadesF11:[{ano:2029,clube:'Santos',tipo:'promocao-base',total:2}],promocoesAcompanhadasF11:[{ano:2029,clube:'Santos',id:'1',resultado:{situacao:'utilizado',minutos:200,cobertura:100}},{ano:2029,clube:'Santos',id:'2'}]};
 const r=registrarNegociacaoF11(x,{proposta:p,estrategia:'prudente',risco:0,salarioPedido:20,aceita:true,contratado:{salario:20}}),snapshot=JSON.parse(JSON.stringify(r.negociacoesF11[0].entrevistaF11));
 assert.equal(snapshot.evidencia.promocoes,2);assert.equal(snapshot.evidencia.jovensUtilizados,1);assert.equal(snapshot.evidencia.jovensAcompanhados,2);
 const y=JSON.parse(JSON.stringify({...x,...r,temporadas:[],promocoesAcompanhadasF11:[]}));assert.deepEqual(y.negociacoesF11[0].entrevistaF11,snapshot);
 assert.equal(entrevistaContextualF11(y,p).evidencia.jovensAcompanhados,null);
});
