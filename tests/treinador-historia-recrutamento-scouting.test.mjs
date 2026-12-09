import test from 'node:test';
import assert from 'node:assert/strict';
import {agirScoutingHistoria,estadoScoutingHistoria,pesquisarScoutingHistoria,compararScoutingHistoria,CREDITOS_SCOUTING_HISTORIA} from '../src/treinador/scoutingHistoria.js';
const jogador=(id,over=78)=>({id,nome:'João '+id,clubeNome:'B',posicao:'ATA',idade:20,ovr:over,potencial:99});
const carreira=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030},mundo:{jogadores:[jogador('1'),{...jogador('2'),clubeNome:'A'},{...jogador('3'),aposentado:true},{...jogador('4'),posicao:'LD',idade:30},jogador('1'),{...jogador('5'),ovr:null}]}});
const acao=(c,tipo,id)=>agirScoutingHistoria(c,{tipo,id,clube:c.tecnico.clube,ano:c.tecnico.ano});
test('pesquisa usa cadastro existente, deduplica, filtra e não expõe OVR/potencial ocultos',()=>{
 const c=carreira(),r=pesquisarScoutingHistoria(c,{busca:'joao',posicao:'ST',idadeMax:23});
 assert.deepEqual(r.map(j=>j.id),['1','5']);assert.ok(r.every(j=>!Object.hasOwn(j,'ovr')&&!Object.hasOwn(j,'potencial')&&!j.relatorio));
 assert.deepEqual(pesquisarScoutingHistoria(c,{prioridades:['LD']}).map(j=>j.id),['4','1','5']);
 assert.equal(pesquisarScoutingHistoria(c,{posicao:'XYZ'}).length,0);
});
test('relatório custa créditos, não altera mundo, não duplica custo e aprofundamento estreita faixa',()=>{
 const c=carreira(),antes=JSON.stringify(c);
 const a=acao(c,'relatorio','1'),b=acao(a,'aprofundar','1');
 assert.equal(estadoScoutingHistoria(a).gastos,1);assert.equal(estadoScoutingHistoria(b).gastos,3);
 assert.strictEqual(acao(a,'relatorio','1'),a);assert.strictEqual(acao(b,'aprofundar','1'),b);
 const x=pesquisarScoutingHistoria(a).find(j=>j.id==='1').relatorio.faixa;
 const y=pesquisarScoutingHistoria(b).find(j=>j.id==='1').relatorio.faixa;
 assert.ok(x[0]<=y[0]&&y[1]<=x[1]&&y[0]<=78&&78<=y[1]&&y[1]-y[0]<x[1]-x[0]);
 assert.strictEqual(b.mundo,c.mundo);assert.equal(JSON.stringify(c),antes);
});
test('limites de faixa em todo intervalo e avanço seguro de ano e troca de clube',()=>{
 for(let ovr=1;ovr<=99;ovr++){
  const c=carreira();c.mundo.jogadores=[jogador('1',ovr)];
  const a=acao(c,'relatorio','1'),b=acao(a,'aprofundar','1');
  const r=pesquisarScoutingHistoria(a)[0].relatorio.faixa,s=pesquisarScoutingHistoria(b)[0].relatorio.faixa;
  assert.ok(r[0]>=1&&r[1]<=99&&r[0]<=s[0]&&s[0]<=ovr&&ovr<=s[1]&&s[1]<=r[1]);
 }
 const c=acao(acao(carreira(),'observar','1'),'relatorio','1');
 const seguinte={...c,tecnico:{...c.tecnico,ano:2031}};
 assert.equal(estadoScoutingHistoria(seguinte).gastos,0);assert.equal(pesquisarScoutingHistoria(seguinte)[0].relatorio,null);
 assert.equal(pesquisarScoutingHistoria(seguinte)[0].relatorioAnterior.ano,2030);
 assert.equal(estadoScoutingHistoria(seguinte).observados.length,1);
 const novo={...c,tecnico:{...c.tecnico,clube:'C'}};assert.equal(estadoScoutingHistoria(novo).observados.length,0);
 assert.strictEqual(agirScoutingHistoria(seguinte,{tipo:'relatorio',id:'1',clube:'A',ano:2030}),seguinte);
});
test('respeita orçamento anual, exclui próprios e dados desconhecidos, e permite limpar observações obsoletas',()=>{
 let c=carreira();c.mundo.jogadores=Array.from({length:50},(_,i)=>jogador(String(i)));
 for(let i=0;i<50;i++)c=acao(c,'relatorio',String(i));
 assert.equal(estadoScoutingHistoria(c).gastos,CREDITOS_SCOUTING_HISTORIA);
 assert.strictEqual(acao(c,'relatorio','49'),c);
 for(let i=0;i<50;i++)c=acao(c,'observar',String(i));
 assert.equal(estadoScoutingHistoria(c).observados.length,40);
 c={...c,mundo:{jogadores:[]}};c=acao(c,'remover','0');assert.equal(estadoScoutingHistoria(c).observados.length,39);
 const a=carreira();assert.strictEqual(acao(a,'relatorio','2'),a);assert.strictEqual(acao(a,'relatorio','5'),a);
});
test('save JSON preserva relatório e observação; transferência torna relatório obsoleto; comparação limitada e única',()=>{
 let c=acao(acao(carreira(),'observar','1'),'relatorio','1');
 c=JSON.parse(JSON.stringify(c));
 assert.equal(pesquisarScoutingHistoria(c,{apenasObservados:true})[0].relatorio.ano,2030);
 const r=compararScoutingHistoria(c,['1','1','4','5']);assert.deepEqual(r.map(j=>j.id),['1','4','5']);
 c={...c,mundo:{jogadores:c.mundo.jogadores.map(j=>j.id==='1'?{...j,clubeNome:'C'}:j)}};
 assert.equal(pesquisarScoutingHistoria(c,{apenasObservados:true})[0].relatorio,null);
 assert.equal(estadoScoutingHistoria(acao(c,'relatorio','1')).gastos,2);
});
test('Express, seleção, desempregado e ações obsoletas não são alterados',()=>{
 for(const alt of [{modalidade:'express'},{tipoEquipe:'selecao'},{desempregado:true},{motorTecnicoVersao:1}]){
  const c=carreira();c.tecnico={...c.tecnico,...alt};
  assert.equal(estadoScoutingHistoria(c),null);assert.deepEqual(pesquisarScoutingHistoria(c),[]);assert.strictEqual(acao(c,'observar','1'),c);
 }
 const c=carreira();assert.strictEqual(agirScoutingHistoria(c,{tipo:'observar',id:'1',clube:'Z',ano:2030}),c);
});
