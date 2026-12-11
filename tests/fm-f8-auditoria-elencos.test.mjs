import test from 'node:test';
import assert from 'node:assert/strict';
import {auditarMercadoElencosHistoria,fotografiaVinculosHistoria,fluxosElencosHistoria} from '../src/simulacao/auditoriaMercadoElencosHistoria.js';
const clubes=[{nome:'A',liga:'brasileirao'},{nome:'B',liga:'brasileirao'},{nome:'C',liga:'brasileirao'}];
const p=(id,clubeNome,extra={})=>({id,clubeNome,idade:20,posicao:'MC',ovr:60,salario:3,contrato:3,...extra});
test('auditoria separa quantidade, profundidade, disponibilidade e base sem duplicar identidade',()=>{
 const ps=Array.from({length:22},(_,i)=>p(i,'A'));const c={mundo:{jogadores:[...ps,p(22,'B',{suspenso:true}),p(23,null,{contrato:0}),p(24,null,{contrato:0,aposentado:true})],academiasV2:{B:{candidatos:[p('base','B'),p(22,'B')]}},financasClubesV2:{A:{tetoSalarial:70}}}};
 const antes=JSON.stringify(c),r=auditarMercadoElencosHistoria(c,clubes);
 assert.equal(r.resumo.abaixo22,2);assert.equal(r.resumo.abaixo11,2);assert.equal(r.resumo.carenciaPosicional,3);
 assert.equal(r.mercado.livres,1);assert.equal(r.mercado.livresAptosContratoZero,1);assert.equal(r.mercado.potenciaisBase,1);
 assert.equal(r.clubes.find(x=>x.clube==='B').aptos,0);assert.deepEqual(r.duplicados.academia,['22']);assert.equal(r.clubes.find(x=>x.clube==='A').margem,4);assert.equal(JSON.stringify(c),antes);
});
test('fluxos líquidos distinguem aposentadoria, livres e empréstimos por identidade',()=>{
 const antes={mundo:{jogadores:[p(1,'A'),p(2,'A'),p(3,null),p(4,'B'),p(5,'A',{emprestimo:{dono:'B'}})]}};
 const depois={mundo:{jogadores:[p(1,'A',{aposentado:true}),p(2,null,{contrato:0}),p(3,'B'),p(4,'A',{emprestimo:{dono:'B'}}),p(5,'B'),p(6,'A')]}};
 const r=fluxosElencosHistoria(fotografiaVinculosHistoria(antes),depois);
 assert.deepEqual(r.mercado,{saidasParaLivre:1,livresContratados:1,aposentadoriasLivres:0,novosProfissionais:1});
 assert.equal(r.clubes.A.aposentadoria,1);assert.equal(r.clubes.A.emprestimoEntrada,1);assert.equal(r.clubes.B.retornoEmprestimoEntrada,1);assert.equal(r.clubes.A.novoProfissional,1);
});

test('indicadores distinguem clubes sob comando humano dos clubes IA',()=>{
 const c={tecnico:{clube:'A'},mundo:{jogadores:Array.from({length:11},(_,i)=>p(i,'B'))}};
 const r=auditarMercadoElencosHistoria(c,clubes);
 assert.equal(r.porControle.humano.clubes,1);
 assert.equal(r.porControle.humano.abaixo11,1);
 assert.equal(r.porControle.ia.clubes,2);
 assert.equal(r.porControle.ia.abaixo11,1);
 for(const k of Object.keys(r.resumo))assert.equal(r.resumo[k],r.porControle.ia[k]+r.porControle.humano[k],k);
});
