import test from 'node:test';
import assert from 'node:assert/strict';
import {MINIMOS_ELENCO} from '../src/simulacao/profundidadeElenco.js';
import {planejarElencoHistoria} from '../src/treinador/planejamentoElencoHistoria.js';
import {registrarLesoesHistoria} from '../src/treinador/departamentoMedicoHistoria.js';
const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,formacao:'4-3-3'};
const elenco=()=>Object.entries(MINIMOS_ELENCO).flatMap(([posicao,n])=>Array.from({length:n},(_,i)=>({id:posicao+i,nome:posicao+i,posicao,ovr:75,idade:26,contrato:3})));
test('planejamento usa cadastro existente e mantém 22 atletas completos sem mutação',()=>{
 const a=elenco(),antes=JSON.stringify(a),p=planejarElencoHistoria(t,a);
 assert.equal(p.atual.total,22);assert.equal(p.atual.totalFaltante,0);assert.equal(p.atual.totalVagasXI,0);
 assert.equal(p.prox.totalFaltante,0);assert.equal(p.seguinte.totalFaltante,0);
 assert.equal(JSON.stringify(a),antes);assert.deepEqual(planejarElencoHistoria(JSON.parse(JSON.stringify(t)),JSON.parse(antes)),p);
});
test('projeção distingue empréstimos, contratos vencendo e horizontes anuais',()=>{
 const a=elenco().map(j=>j.id==='GOL0'?{...j,contrato:1}:j.id==='GOL1'?{...j,emprestimo:{dono:'B'}}:j.id==='GOL2'?{...j,contrato:2}:j);
 const p=planejarElencoHistoria(t,a);
 assert.equal(p.atual.faltantes.GOL,0);assert.equal(p.prox.faltantes.GOL,2);assert.equal(p.seguinte.faltantes.GOL,3);
 assert.equal(p.prox.vagasXI.GOL,0);assert.equal(p.seguinte.vagasXI.GOL,1);
 assert.equal(p.fimContrato.length,1);assert.equal(p.saidasEmprestimo.length,1);
 assert.equal(p.necessidades.find(n=>n.posicao==='GOL').prioridade,'alta');
});
test('desfalques transitórios não se transformam em déficit estrutural',()=>{
 const a=elenco().map(j=>j.id==='GOL0'||j.id==='GOL1'?{...j,suspenso:true}:j);
 const n=registrarLesoesHistoria(t,{partidaId:'lesao-gol',ano:2030,data:2,escalacao:{clube:'A'},cronologia:[{tipo:'lesao',time:'A',atleta:{id:'GOL2',nome:'GOL2'},recuperacao:{gravidade:'leve',dias:7}}]});
 const p=planejarElencoHistoria(n,a,{data:2+1/28});
 assert.equal(p.desfalques.length,3);assert.equal(p.atual.faltantes.GOL,0);assert.equal(p.atual.vagasXI.GOL,0);assert.equal(p.disponivel.vagasXI.GOL,1);
 assert.equal(p.necessidades.find(n=>n.posicao==='GOL').prioridade,'coberta');
});
test('deduplica identidade mundial, ignora aposentados e não presume aptidão por rótulo',()=>{
 const a=elenco().filter(j=>j.posicao!=='LD');
 a.push({...a[0],id:'legado',mundoId:a[0].id},{id:'aposentado',posicao:'LD',aposentado:true},{id:'versatil',posicao:'ZAG',posicoesSecundarias:['LD'],contrato:3});
 const p=planejarElencoHistoria(t,a);assert.equal(p.atual.total,21);assert.equal(p.atual.faltantes.LD,2);
 a.at(-1).posicoesSecundarias=[{posicao:'LD',apto:true}];
 const q=planejarElencoHistoria(t,a);assert.equal(q.atual.faltantes.LD,1);assert.equal(q.atual.totalVagasXI,0);
});
test('contrato desconhecido não vira vencimento e idade apenas sinaliza monitoramento',()=>{
 const a=elenco().map(j=>j.id==='ATA0'?{...j,idade:35,contrato:undefined}:j);
 const p=planejarElencoHistoria(t,a);assert.equal(p.contratosDesconhecidos.length,1);assert.equal(p.seguinte.total,22);
 const n=p.necessidades.find(n=>n.posicao==='ATA');assert.equal(n.veteranos.length,1);assert.equal(n.prioridade,'planejar');
});
test('Express, treinador anterior, seleção e desempregado ficam fora da nova lógica',()=>{
 for(const alt of [{modalidade:'express'},{motorTecnicoVersao:1},{tipoEquipe:'selecao'},{desempregado:true},{demitido:true}])assert.equal(planejarElencoHistoria({...t,...alt},elenco()),null);
});
test('1.000 cenários preservam monotonicidade de cobertura e tamanho das projeções',()=>{
 for(let i=0;i<1000;i++){
  const a=elenco().filter((j,k)=>(i+k*17)%13!==0).map((j,k)=>({...j,contrato:(i+k)%5,emprestimo:(i+k)%11===0?{dono:'B'}:undefined,posicoesSecundarias:k%4===0?[{posicao:'MC',apto:true}]:[]}));
  const p=planejarElencoHistoria(t,a);
  assert.ok(p.atual.total>=p.prox.total&&p.prox.total>=p.seguinte.total);
  assert.ok(p.atual.totalFaltante<=p.prox.totalFaltante&&p.prox.totalFaltante<=p.seguinte.totalFaltante);
  assert.ok(p.atual.totalVagasXI<=p.prox.totalVagasXI&&p.prox.totalVagasXI<=p.seguinte.totalVagasXI);
 }
});
