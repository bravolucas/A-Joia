import {atributosBolasParadasF46} from '../src/treinador/atributosBolasParadasF46.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {relatoriosComissaoF7,sugerirCobradoresF7} from '../src/treinador/relatoriosComissaoF7.js';
import {candidatosTransicaoHistoria} from '../src/treinador/transicaoAtletaHistoria.js';
import {recomendarCobradoresF7} from '../src/treinador/cobradoresComissaoF7.js';
import {VERSAO_ECONOMIA} from '../src/simulacao/economia.js';
const t={clube:'A',ano:2030,modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',fase:'calendario',gestao:{clube:'A',ano:2030,elenco:[],comissao:[{id:'analista-desempenho',profissionalId:'a',nome:'Analista',ano:2030},{id:'diretor-base',profissionalId:'d',nome:'Diretor',ano:2030}]}};
const j={ano:2030,partidaId:'1',casa:'A',fora:'B',golsCasa:2,golsFora:0};
test('F7 relatórios: amostra deduplicada, escopo correto, formação registrada e somente leitura',()=>{
 const c={tecnico:{...t,calendarioRecentes:[j,j,{...j,partidaId:'2',casa:'C',fora:'A',golsCasa:1,golsFora:0},{...j,partidaId:'3',ano:2029},{...j,partidaId:'4',wo:true}]},mundo:{jogadores:[],academiasV2:{A:{ultimoAno:2030,estrutura:60,candidatos:[{id:'y'}],promocoes:[]}}}};
 const antes=JSON.stringify(c),r=relatoriosComissaoF7(c);
 assert.equal(r.desempenho.amostra,2);assert.equal(r.desempenho.vitorias,1);assert.equal(r.desempenho.derrotas,1);assert.equal(r.desempenho.golsPro,2);assert.equal(r.desempenho.golsContra,1);assert.equal(r.desempenho.semSofrer,1);
 assert.equal(r.formacao.dados.candidatos,1);assert.ok(r.formacao.prioridades.length>0);assert.equal(JSON.stringify(c),antes);
 const antigo={...c,tecnico:{...c.tecnico,ano:2031}};assert.equal(relatoriosComissaoF7(antigo).desempenho,null);
 assert.equal(relatoriosComissaoF7({...c,tecnico:{...c.tecnico,modalidade:'express'}}),null);
});
test('F7: geração determinística preserva identidades e limites de candidatos',()=>{
 const atletas=Array.from({length:1500},(_,i)=>({id:i+1,nome:'Atleta '+i,idade:38,ovr:70,aposentado:true,aposentadoriaHistoria:{ano:2030,clube:'A'},carreira:{temporadas:15,jogos:400,titulos:3}}));
 const r=candidatosTransicaoHistoria(atletas,2030,'staff-novos');assert.deepEqual(r,candidatosTransicaoHistoria(atletas,2030,'staff-novos'));
 assert.ok(r.filter(p=>p.cargo==='treinador').length<=8);assert.ok(r.filter(p=>p.cargo!=='treinador').length<=16);assert.equal(new Set(r.map(p=>p.atletaId)).size,r.length);
 // Diversas edições/seeds sem forçar conversão nem exceder a capacidade anual.
 const cargos=new Set(Array.from({length:12},(_,i)=>candidatosTransicaoHistoria(atletas,2030,'staff-'+i)).flat().map(p=>p.cargo));
 assert.ok(cargos.has('analista-desempenho'));assert.ok(cargos.has('diretor-base'));assert.ok(cargos.has('diretor-esportivo'));assert.ok(cargos.has('especialista-bolas-paradas'));
});

test('F7: diretor esportivo recomenda somente alvos públicos e orçamento disponível',()=>{
 const c={tecnico:{...t,gestao:{...t.gestao,saldo:100,tetoSalarial:10,comissao:[{id:'diretor-esportivo',profissionalId:'e',ano:2030,salario:1}]}},mundo:{jogadores:[{id:'1',nome:'Reforço',clubeNome:'B',posicao:'GOL',idade:20,ovr:65,potencial:95,valor:50,salario:3,contrato:2,economia:VERSAO_ECONOMIA},{id:'2',nome:'Caro',clubeNome:'C',posicao:'GOL',idade:20,ovr:95,valor:200,salario:20,contrato:2,economia:VERSAO_ECONOMIA}]}};
 const antes=JSON.stringify(c),r=relatoriosComissaoF7(c).recrutamento.plano;
 assert.ok(r.escolhidos.length===1);assert.equal(r.escolhidos[0].id,'1');assert.equal(r.escolhidos[0].faixaObservada,null);assert.equal(r.caixaProjetado,50);assert.equal(JSON.stringify(c),antes);
});
test('F7: sugestões de cobradores são únicas, limitadas e não alteram elenco ou partida',()=>{
 const atleta=(id,posicao,ovr,extra={})=>({id,nome:'Atleta '+id,posicao,ovr,potencial:99,clubeNome:'A',idade:24,...extra});
 const c={tecnico:{...t,gestao:{...t.gestao,comissao:[{id:'especialista-bolas-paradas',profissionalId:'b',ano:2030}]}},mundo:{jogadores:[atleta(1,'ATA',80),atleta(2,'MEI',70),atleta(3,'PE',75),atleta(4,'LD',65),atleta(1,'ATA',80),atleta(5,'GOL',90),atleta(6,'ATA',99,{suspenso:true}),atleta(7,'ATA',99,{lesao:{jogosRestantes:2}})]}};
 // O relatório usa a rotina homologada do F4.6; o recomendador consultivo segue coberto aqui.
 const antes=JSON.stringify(c),r=recomendarCobradoresF7(c);
 assert.equal(r.amostra,4);assert.equal(r.estimativa,true);
 for(const k of ['penaltis','faltas','escanteios']){assert.equal(r[k].length,3);assert.equal(new Set(r[k].map(x=>x.id)).size,3);assert.ok(r[k].every(x=>Number(x.id)<=4&&x.indice>=1&&x.indice<=20));assert.ok(r[k][0].indice>=r[k][1].indice);}
 assert.equal(JSON.stringify(c),antes);
 assert.equal(recomendarCobradoresF7({...c,tecnico:{...c.tecnico,modalidade:'express'}}).amostra,0);
});

 test('F7: diretor esportivo oferece projeção consultiva restrita ao mandato',()=>{
 const c={tecnico:{...t,gestao:{...t.gestao,comissao:[{id:'diretor-esportivo',profissionalId:'e',nome:'Diretor esportivo',ano:2030}]}},mundo:{jogadores:[]}};
 const antes=JSON.stringify(c),r=relatoriosComissaoF7(c);
 assert.equal(r.mercado.responsavel,'Diretor esportivo');assert.equal(r.mercado.total,0);assert.equal(r.mercado.proximaTemporada,0);assert.ok(r.mercado.prioridades.length>0);assert.equal(JSON.stringify(c),antes);
 assert.equal(relatoriosComissaoF7({...c,tecnico:{...c.tecnico,ano:2031}}).mercado,null);
 });

 test('F7: bolas paradas usa atributos registrados, exclui indisponíveis e não altera elenco',()=>{
 const elenco=[{id:1,nome:'A',posicao:'ATA',atributos:{finalizacao:90,passe:60}},{id:2,nome:'B',posicao:'MC',atributos:{finalizacao:70,passe:95}},{id:3,nome:'C',posicao:'MEI',suspenso:true,passe:99,finalizacao:99},{id:4,nome:'D',posicao:'MEI',ovr:99},{id:5,nome:'E',posicao:'GOL',passe:99,finalizacao:99}];
 const antes=JSON.stringify(elenco),r=sugerirCobradoresF7(elenco);
 const candidatos=elenco.filter(p=>[1,2,4].includes(p.id)).map(p=>({id:String(p.id),...atributosBolasParadasF46(p)}));
 const esperado=fn=>[...candidatos].sort((a,b)=>fn(b)-fn(a)||a.id.localeCompare(b.id)).map(p=>p.id);
 assert.deepEqual(r.penaltis.map(p=>p.id),esperado(p=>p.finalizacao));assert.deepEqual(r.faltas.map(p=>p.id),esperado(p=>(p.passe+p.finalizacao)/2));assert.deepEqual(r.escanteios.map(p=>p.id),esperado(p=>p.passe));assert.equal(JSON.stringify(elenco),antes);
 const c={tecnico:{...t,gestao:{...t.gestao,comissao:[{id:'especialista-bolas-paradas',profissionalId:'b',ano:2030}]}},mundo:{jogadores:elenco.map(p=>({...p,clubeNome:'A'}))}};
 assert.equal(relatoriosComissaoF7(c).bolasParadas.penaltis[0].id,r.penaltis[0].id);assert.equal(relatoriosComissaoF7({...c,tecnico:{...c.tecnico,ano:2031}}).bolasParadas,null);
 });
