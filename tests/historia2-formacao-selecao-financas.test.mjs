import test from 'node:test';
import assert from 'node:assert/strict';
import {focosFormacaoH3,registrarPrologoH3,consultarFormacaoH3,projetarSelecaoH12,projetarFinancasH13,simularOrcamentoH13} from '../src/jogador/historia2/formacaoSelecaoFinancas.js';
const c=()=>({museuId:'a',idade:16,ano:2030,nac:'BRA',posicao:'GOL',origem:'base',attrs:{defesa:65,passe:51,fisico:57},flags:{},temporadas:[],patrimonio:10,ganhosTotais:20,contrato:{salario:30,restantes:2}});
test('H3 opcional, posicional, idempotente e não altera atributos ou contrato',()=>{
 const a=c();assert.equal(registrarPrologoH3(a,'defesa'),a);
 assert.equal(registrarPrologoH3(a,'finalizacao',{optIn:true}),a);
 assert.deepEqual(focosFormacaoH3('GOL'),['defesa','passe','fisico']);
 const b=registrarPrologoH3(a,'defesa',{optIn:true});
 assert.equal(b.attrs,a.attrs);assert.equal(b.contrato,a.contrato);assert.equal(a.formacaoH3,undefined);
 assert.equal(consultarFormacaoH3(b).avaliacao[0].valor,65);
 assert.equal(registrarPrologoH3(b,'passe',{optIn:true}),b);
});
test('H3 preserva carreira diária, existente, treinador e versões desconhecidas',()=>{
 for(const extra of [{diario:true},{idade:17},{tecnico:{}},{flags:{baseEscolhida:true}},{formacaoH3:{versao:99}},{temporadas:[{ano:2029}]}]){
 const a={...c(),...extra};assert.equal(registrarPrologoH3(a,'defesa',{optIn:true}),a);
 }
});
test('H3 identifica estreia e contrato somente quando registrados',()=>{
 const a=registrarPrologoH3(c(),'defesa',{optIn:true});assert.equal(consultarFormacaoH3(a).primeiroContrato,null);
 const b={...a,flags:{baseEscolhida:true},primeiroClube:'A',temporadas:[{ano:2030,jogos:0},{ano:2031,jogos:2}]};
 assert.equal(consultarFormacaoH3(b).primeiroContrato,'A');assert.equal(consultarFormacaoH3(b).estreia,2031);
});
test('H12 separa escopos e não confunde seleção anterior com nacionalidade atual',()=>{
 const a=c();a.selecao={convocacoes:2};a.jornada={elencoSelecao:{nac:'BRA',ano:2029,usuario:{estatisticas:{jogos:2,gols:0},estatisticasContinentais:{jogos:3}},jogadores:[{id:1,nome:'Goleiro',posicao:'GOL',ovr:80},{id:2,nome:'Atacante',posicao:'ATA',ovr:90}]}};
 const s=projetarSelecaoH12(a,{elegivel:false,corte:74,ovr:65});assert.equal(s.escopos.copaMundo.jogos,2);assert.equal(s.escopos.continentalSelecao.jogos,3);assert.equal(s.escopos.amistosos,null);assert.equal(s.rivais.length,1);assert.equal(s.referencia.elegivel,false);
 assert.equal(projetarSelecaoH12({...a,nac:'POR'}).escopos.copaMundo,null);
});
test('H12 histórico não inclui campanhas projetadas e não deduz nacionalidade antiga',()=>{
 const a=c();a.temporadas=[{ano:2029,copa:{convocado:true,jogos:2}},{ano:2030,copa:{convocado:true,jogos:9}}];
 const s=projetarSelecaoH12(a);assert.equal(s.campanhas.length,1);assert.equal(s.campanhas[0].nac,null);assert.equal(s.campanhas[0].jogos,2);
});
test('H13 extrato reconcilia valores em mil EUR sem inventar gastos',()=>{
 const a=c();a.temporadas=[{ano:2028},{ano:2029,ganhos:{salario:100,bonus:10,comissao:5,manutencao:5,total:100},patrimonio:85},{ano:2030,ganhos:{salario:999}}];
 const f=projetarFinancasH13(a);assert.equal(f.extrato.length,1);assert.equal(f.extrato[0].conciliado,true);assert.equal(f.temporadasSemExtrato,1);assert.equal(f.patrimonio,10);assert.equal(f.unidade,'mil EUR');
 assert.equal(projetarFinancasH13({...a,temporadas:[{ano:2029,ganhos:{salario:5}}]}).extrato[0].liquido,null);
});
test('H13 simulador de reserva não cria saldo nem aceita valores inválidos',()=>{
 assert.deepEqual(simularOrcamentoH13(100,70,40),{saldo:30,viavel:false,deficit:10});
 assert.equal(simularOrcamentoH13(100,60,40).viavel,true);assert.equal(simularOrcamentoH13(100,-1,0),null);assert.equal(simularOrcamentoH13(null,1,0),null);
});

test('H12 exclui atleta próprio, duplicatas e elenco sem edição válida',()=>{
 const a=c();a.mundoId='1';a.jornada={elencoSelecao:{nac:'BRA',ano:2030,jogadores:[{id:1,nome:'Usuário',posicao:'GOL'},{id:2,nome:'Rival',posicao:'GOL'},{id:'2',nome:'Duplicado',posicao:'GOL'}]}};
 assert.deepEqual(projetarSelecaoH12(a).rivais.map(p=>p.id),['2']);a.jornada.elencoSelecao.ano='2030';assert.equal(projetarSelecaoH12(a).anoElenco,null);
});
test('H13 distingue extrato ausente de extrato parcial com valor zero',()=>{
 const a=c();a.temporadas=[{ano:2027,ganhos:{}},{ano:2028,ganhos:[]},{ano:2029,ganhos:{salario:0}}];const f=projetarFinancasH13(a);assert.equal(f.temporadasSemExtrato,2);assert.equal(f.extrato.length,1);assert.equal(f.extrato[0].salario,0);assert.equal(f.extrato[0].conciliado,null);
});

test('H3 acompanha evolução real desde a base e estreia em histórico fora de ordem',()=>{
 const a=registrarPrologoH3(c(),'defesa',{optIn:true});const b={...a,attrs:{defesa:70,passe:51},temporadas:[{ano:2032,jogos:5},{ano:2031,jogos:1},{ano:2029,jogos:2}]};
 const f=consultarFormacaoH3(b);assert.equal(f.estreia,2031);assert.deepEqual(f.progresso.map(x=>x.variacao),[5,0,null]);assert.equal(a.formacaoH3.avaliacao[0].valor,65);
});

import {registrarSessaoBaseH3,resultadoBaseH3,interesseClubeBaseH3} from '../src/jogador/historia2/formacaoSelecaoFinancas.js';
test('H3 sessões opcionais, únicas, persistidas e sem alteração profissional',()=>{
 const inicial={museuId:'base',idade:16,ano:2030,posicao:'ATA',attrs:{finalizacao:70,fisico:60,drible:65}};
 const p=registrarPrologoH3(inicial,'finalizacao',{optIn:true});
 assert.equal(registrarSessaoBaseH3(p,'finalizacao'),p);
 const a=registrarSessaoBaseH3(p,'finalizacao',{optIn:true});
 assert.equal(registrarSessaoBaseH3(a,'finalizacao',{optIn:true}),a);
 assert.equal(registrarSessaoBaseH3(a,'defesa',{optIn:true}),a);
 const b=registrarSessaoBaseH3(a,'fisico',{optIn:true});
 const d=registrarSessaoBaseH3(b,'drible',{optIn:true});
 assert.equal(resultadoBaseH3(a).media,null);
 assert.equal(resultadoBaseH3(d).media,67);
 assert.equal(resultadoBaseH3(d).resultado,'aprovado');
 assert.deepEqual(resultadoBaseH3(JSON.parse(JSON.stringify(d))),resultadoBaseH3(d));
 assert.deepEqual(d.attrs,inicial.attrs);
 const contratado={...p,flags:{baseEscolhida:true}};
 assert.equal(registrarSessaoBaseH3(contratado,'finalizacao',{optIn:true}),contratado);
});

test('H3 compatibilidade técnica exige avaliação completa e força válida',()=>{
 const p=registrarPrologoH3({museuId:'base2',idade:16,ano:2030,posicao:'ATA',attrs:{finalizacao:70,fisico:60,drible:65}},'finalizacao',{optIn:true});
 assert.equal(interesseClubeBaseH3(p,60),null);
 const d=['finalizacao','fisico','drible'].reduce((c,a)=>registrarSessaoBaseH3(c,a,{optIn:true}),p);
 for(const [forca,esperado] of [[62,'alto'],[63,'moderado'],[75,'moderado'],[76,'baixo'],[101,null],[null,null]])assert.equal(interesseClubeBaseH3(d,forca),esperado);
});

import {jogarAmistosoBaseH3,mediaAmistososBaseH3} from '../src/jogador/historia2/formacaoSelecaoFinancas.js';
test('H3 amistosos determinísticos, limitados e isolados das estatísticas profissionais',()=>{
 const inicial={museuId:'amistosos',idade:16,ano:2030,posicao:'ATA',attrs:{finalizacao:70,fisico:60,drible:65},temporadas:[],totais:{jogos:0,gols:0}};
 const p=registrarPrologoH3(inicial,'finalizacao',{optIn:true});
 assert.equal(jogarAmistosoBaseH3(p,{optIn:true}),p);
 const d=['finalizacao','fisico','drible'].reduce((c,a)=>registrarSessaoBaseH3(c,a,{optIn:true}),p);
 const jogar=c=>jogarAmistosoBaseH3(c,{optIn:true});
 assert.equal(jogarAmistosoBaseH3(d),d);
 assert.deepEqual(jogar(d),jogar(d));
 const a=jogar(d),b=jogar(a),fim=jogar(b);
 assert.equal(mediaAmistososBaseH3(b),null);
 assert.equal(fim.formacaoH3.amistosos.length,3);
 assert.ok(mediaAmistososBaseH3(fim)>=57&&mediaAmistososBaseH3(fim)<=77);
 assert.equal(jogar(fim),fim);
 assert.deepEqual(fim.totais,inicial.totais);
 assert.deepEqual(fim.attrs,inicial.attrs);
 assert.equal(mediaAmistososBaseH3(JSON.parse(JSON.stringify(fim))),mediaAmistososBaseH3(fim));
});
