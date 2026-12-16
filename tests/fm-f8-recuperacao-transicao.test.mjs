import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarRecuperacaoTransicaoF8,executarRecuperacaoTransicaoF8,recuperarExClubeAntesDaTemporadaF8} from '../src/treinador/recuperacaoTransicaoF8.js';
const clube={nome:'A',forca:50,liga:'serieD'},ano=2030;
const p=(id,posicao,extra={})=>({id,posicao,idade:24,ovr:50,contrato:0,clubeNome:null,...extra});
function mundo(teto=100){return {jogadores:[p('a','ZAG',{clubeNome:'A',contrato:2,salario:2}),p('b','MC',{clubeNome:'A',contrato:2,salario:2}),...['GOL','LD','LE','ZAG','VOL','MEI','PD','PE','ATA','GOL'].map((pos,i)=>p('l'+i,pos)),p('fora','ATA',{clubeNome:'B',contrato:2}),p('apos','ATA',{aposentado:true}),p('mov','ATA',{movimentos:[{ano,para:'B',de:null}]})],academiasV2:{A:{candidatos:[p('j','ATA',{idade:18,clubeNome:'A',contrato:3,potencial:65}),p('menor','ATA',{idade:17,clubeNome:'A'})]}},financasClubesV2:{A:{saldo:100,tetoSalarial:teto}},gestoesClubes:{A:{comissao:[{ano,salario:5}]}}};}
const executar=m=>planejarRecuperacaoTransicaoF8({mundo:m,clube,ano,clubeControlado:'B'});
test('F8 planeja recuperação usando atletas existentes, sem alterar o mundo',()=>{
 const m=mundo(),antes=JSON.stringify(m),r=executar(m);assert.equal(r.antes,2);assert.equal(r.depois,11);assert.equal(r.acoes.length,9);assert.equal(r.acoes[0].posicao,'GOL');assert.equal(r.folha,9);assert.ok(r.margemFinal>=0);
 assert.equal(new Set(r.acoes.map(a=>a.id)).size,r.acoes.length);assert.ok(r.acoes.every(a=>!['fora','apos','mov','menor'].includes(a.id)));assert.equal(JSON.stringify(m),antes);assert.deepEqual(executar(m),r);
});
test('F8 respeita teto, controle humano e ausência de orçamento',()=>{
 const m=mundo(9);assert.equal(executar(m).acoes.length,0);assert.equal(executar(m).motivo,'sem-margem-confirmada');assert.equal(planejarRecuperacaoTransicaoF8({mundo:m,clube,ano,clubeControlado:'A'}),null);
 const n=mundo(12);const r=executar(n);assert.ok(r.acoes.reduce((s,a)=>s+a.salario,0)<=3);assert.ok(r.depois<11);
 delete n.financasClubesV2.A;assert.equal(executar(n).acoes.length,0);
});
test('F8 não extrapola a meta emergencial e não inventa profissionais',()=>{
 const m=mundo();m.jogadores=m.jogadores.filter(p=>p.clubeNome==='A');m.academiasV2.A.candidatos=[];
 assert.equal(executar(m).depois,2);assert.equal(executar(m).acoes.length,0);
 const n=mundo();n.jogadores=n.jogadores.map(p=>p.id.startsWith('l')?{...p,clubeNome:'A',contrato:2}:p);
 assert.equal(executar(n).motivo,'sem-emergencia');assert.equal(executar(n).acoes.length,0);
});

test('executor F8 confirma vínculos e folha, sem tocar caixa, idade ou histórico',()=>{
 const m=mundo();m.temporada=4;m.financasClubesV2.A.ultimoAno=ano-1;m.financasClubesV2.A.historico=[{ano:ano-1,receita:100}];m.caixaClubes={A:100};
 const antes=JSON.stringify(m),r=executarRecuperacaoTransicaoF8({mundo:m,clube,ano,clubeControlado:'B'});
 assert.equal(r.executadas.length,9);assert.equal(r.mundo.jogadores.filter(p=>p.clubeNome==='A'&&!p.aposentado).length,11);assert.equal(r.mundo.temporada,4);assert.deepEqual(r.mundo.caixaClubes,m.caixaClubes);assert.deepEqual(r.mundo.financasClubesV2.A.historico,m.financasClubesV2.A.historico);
 assert.equal(r.mundo.financasClubesV2.A.folhaMensal,r.plano.folha+r.executadas.reduce((s,a)=>s+a.salario,0));
 assert.equal(r.mundo.transferencias.length,r.executadas.filter(x=>x.tipo==='livre').length);
 assert.ok(r.mundo.transferencias.every(x=>x.ano===ano&&x.temporada===5&&x.valor===0&&x.de===null));
 assert.equal(new Set(r.mundo.jogadores.map(p=>String(p.id))).size,r.mundo.jogadores.length);
 assert.ok(r.mundo.academiasV2.A.candidatos.every(p=>!r.mundo.jogadores.some(j=>String(j.id)===String(p.id))));
 assert.equal(JSON.stringify(m),antes);
 const repetido=executarRecuperacaoTransicaoF8({mundo:r.mundo,clube,ano,clubeControlado:'B'});assert.equal(repetido.executadas.length,0);assert.equal(repetido.mundo,r.mundo);
});
test('executor F8 bloqueia exercício não confirmado e preserva o controle humano',()=>{
 const m=mundo();m.temporada=4;m.financasClubesV2.A.ultimoAno=ano-2;
 assert.equal(executarRecuperacaoTransicaoF8({mundo:m,clube,ano,clubeControlado:'B'}).mundo,m);
 m.financasClubesV2.A.ultimoAno=ano-1;
 assert.equal(executarRecuperacaoTransicaoF8({mundo:m,clube,ano,clubeControlado:'A'}).mundo,m);
 m.academiasV2.A.promocoes=[1,2,3].map(id=>({id,ano}));const r=executar(m);assert.ok(r.acoes.every(a=>a.tipo!=='promocao'));
 m.academiasV2.A.promocoes=[];m.academiasV2.B={candidatos:[{...m.academiasV2.A.candidatos[0],clubeNome:'B'}]};assert.ok(executar(m).acoes.every(a=>a.id!=='j'));
});

test('F8 reconhece apenas saída de clube em edição comprovadamente concluída',()=>{
 const m=mundo();m.temporada=4;m.financasClubesV2.A.ultimoAno=ano-1;
 const c={mundo:m,tecnico:{modalidade:'historia',motorTecnicoVersao:2,fase:'resultado',ano,clube:'B',tipoEquipe:'clube',temporadas:[{ano:ano-1,clube:'A',tipoEquipe:'clube'}],universo:{anos:[ano-1]}}};
 const antes=JSON.stringify(c);
 for(const patch of [{clube:'A'},{modalidade:'express'},{motorTecnicoVersao:1},{fase:'calendario'},{copasEmJogo:{}},{finaisPendentes:[{}]},{universo:{anos:[]}},{aposentado:true},{temporadas:[{ano:ano-2,clube:'A'}]},{temporadas:[{ano:ano-1,clube:'A',tipoEquipe:'selecao'}]}]){
  const x={...c,tecnico:{...c.tecnico,...patch}};assert.equal(recuperarExClubeAntesDaTemporadaF8(x,[clube]),x);
 }
 for(const patch of [{},{tipoEquipe:'selecao',clube:'Portugal'},{desempregado:true,clube:null},{demitido:true,clube:'A'}]){
  const x={...c,tecnico:{...c.tecnico,...patch}},r=recuperarExClubeAntesDaTemporadaF8(x,[clube]);
  assert.equal(r.mundo.jogadores.filter(p=>p.clubeNome==='A'&&!p.aposentado).length,11);
  assert.equal(r.tecnico,x.tecnico);assert.equal(recuperarExClubeAntesDaTemporadaF8(r,[clube]),r);
 }
 assert.equal(JSON.stringify(c),antes);
});
