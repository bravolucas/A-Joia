import test from 'node:test';
import assert from 'node:assert/strict';
import {mercadoProfissionaisF7} from '../src/treinador/mercadoProfissionaisF7.js';
import {candidatosTransicaoHistoria} from '../src/treinador/transicaoAtletaHistoria.js';
const candidato=(id,nome,cargo,reputacao=40)=>({id,atletaId:id,nome,cargo,reputacao,idade:40,anoEntrada:2030});
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'pretemporada',gestao:{clube:'A',ano:2030,cadastroUnificado:1,saldo:10000,tetoSalarial:10000,elenco:[{id:1,salario:100,qualidade:70}],comissao:[]},mercadoTecnicosIA:{tecnicos:{},candidatosComissaoHistoria:[candidato('1','João','olheiro'),candidato('2','André','diretor-base',60),candidato('3','Paulo','auxiliar'),candidato('4','José','analista-desempenho')]}},mundo:{gestoesClubes:{B:{clube:'B',ano:2030,comissao:[{id:'auxiliar',profissionalId:'3',atletaId:'3',nome:'Paulo',ano:2030,salario:7},{id:'especialista-bolas-paradas',profissionalId:'5',nome:'Carlos',ano:2030,salario:4}]},C:{clube:'C',ano:2029,comissao:[{id:'analista-desempenho',profissionalId:'4',nome:'José',ano:2029,salario:4}]}}}};
test('F7 mercado: livres e vínculos canônicos, inclusive contratado ausente da lista de candidatos',()=>{
 const antes=JSON.stringify(c),todos=mercadoProfissionaisF7(c,{status:'todos'});assert.equal(todos.length,5);assert.equal(new Set(todos.map(x=>x.id)).size,5);
 assert.deepEqual(mercadoProfissionaisF7(c,{status:'vinculado'}).map(x=>x.id).sort(),['3','5']);
 assert.deepEqual(mercadoProfissionaisF7(c).map(x=>x.id).sort(),['1','2','4']);
 assert.equal(todos.find(x=>x.id==='3').contratavel,false);assert.equal(todos.find(x=>x.id==='5').reputacao,null);
 assert.equal(JSON.stringify(c),antes);assert.deepEqual(mercadoProfissionaisF7({...c,tecnico:{...c.tecnico,modalidade:'express'}}),[]);
});
test('F7 mercado: busca sem acento, cargo, salário e disponibilidade real',()=>{
 assert.deepEqual(mercadoProfissionaisF7(c,{busca:'joao',cargo:'olheiro'}).map(x=>x.id),['1']);
 assert.equal(mercadoProfissionaisF7(c,{salarioMax:0}).length,0);assert.equal(mercadoProfissionaisF7(c,{salarioMax:-1}).length,0);
 const disponiveis=mercadoProfissionaisF7(c,{somenteContrataveis:true});assert.ok(disponiveis.length>0);
 const semCaixa={...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,saldo:0}}};assert.equal(mercadoProfissionaisF7(semCaixa,{somenteContrataveis:true}).length,0);
 const fora={...c,tecnico:{...c.tecnico,fase:'resultado'}};assert.equal(mercadoProfissionaisF7(fora,{somenteContrataveis:true}).length,0);
 const ordem=mercadoProfissionaisF7(c,{ordem:'reputacao'});assert.equal(ordem[0].id,'2');
});
test('F7 mercado: duplicidade de vínculo não cria opção de contratação',()=>{
 const x={...c,mundo:{gestoesClubes:{...c.mundo.gestoesClubes,C:{clube:'C',ano:2030,comissao:[{id:'auxiliar',profissionalId:'3',atletaId:'3',nome:'Paulo',ano:2030,salario:9}]}}}};
 const p=mercadoProfissionaisF7(x,{status:'conflito'})[0];assert.equal(p.id,'3');assert.equal(p.contratavel,false);assert.ok(!mercadoProfissionaisF7(x).some(p=>p.id==='3'));
});
test('F7 mercado: amostra grande oferece todas as funções elegíveis sem aumentar limites',()=>{
 const atletas=Array.from({length:4000},(_,i)=>({id:i+1,nome:'Atleta '+i,idade:38,ovr:70,aposentado:true,aposentadoriaHistoria:{ano:2030,clube:'A'},carreira:{temporadas:15,jogos:400,titulos:3}}));
 const r=candidatosTransicaoHistoria(atletas,2030,'diversidade-staff');
 assert.deepEqual(r,candidatosTransicaoHistoria(atletas,2030,'diversidade-staff'));assert.ok(r.length<=24);assert.equal(new Set(r.map(p=>p.atletaId)).size,r.length);
 assert.equal(new Set(r.filter(p=>p.cargo!=='treinador').map(p=>p.cargo)).size,7);
});
