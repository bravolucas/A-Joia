import test from 'node:test';
import assert from 'node:assert/strict';
import {agirConvivenciaHistoria,moralIndividualHistoria,promessasStatusF6,estadoConvivenciaHistoria} from '../src/treinador/convivenciaHistoria.js';
import {criarPromessaStatusF6} from '../src/treinador/promessaStatusF6.js';

const elenco=[{id:'1',nome:'Um',posicao:'ATA',contrato:3},{id:'2',nome:'Dois',posicao:'ZAG',contrato:3}];
const base=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',moral:50,
 gestao:{clube:'A',elenco,movimentos:[]},
 convivenciaHistoria:{versao:1,clube:'A',ano:2030,acordos:[{id:'1',papel:'reserva',jogos:[],conversa:false},{id:'2',papel:'titular',jogos:[],conversa:false}],partidas:[]}}});
const prometer=(id,papel,ano=2030)=>({tipo:'promessa-status',id,papel,clube:'A',ano});
const definir=(id,papel,ano)=>({tipo:'definir',id,papel,clube:'A',ano});
const acordo=(t,id)=>t.convivenciaHistoria.acordos.find(a=>a.id===id);
const proximaEdicao=c=>({tecnico:{...c.tecnico,ano:2031,fase:'pretemporada'}});

test('F6.3 status: só papel acima do atual, uma vez, fora da partida',()=>{
 const c=base(),n=agirConvivenciaHistoria(c,prometer('1','titular'));
 assert.deepEqual(acordo(n.tecnico,'1').promessaStatusF6,{versao:1,anoOrigem:2030,papel:'titular'});
 assert.equal(acordo(n.tecnico,'1').papel,'reserva','papel atual não muda');
 assert.equal(agirConvivenciaHistoria(n,prometer('1','rotacao')),n,'segunda promessa recusada');
 assert.equal(agirConvivenciaHistoria(c,prometer('2','titular')),c,'já é titular');
 assert.equal(agirConvivenciaHistoria(c,prometer('1','capitao')),c,'papel inválido');
 const manual={tecnico:{...c.tecnico,partidaManualHistoria:{}}};assert.equal(agirConvivenciaHistoria(manual,prometer('1','titular')),manual);
 assert.equal(criarPromessaStatusF6({papelAtual:'rotacao',papel:'reserva',ano:2030}),null);
});

test('F6.3 status: avaliado pelo papel definido na edição seguinte',()=>{
 const feita=agirConvivenciaHistoria(base(),prometer('1','titular'));
 const nova=proximaEdicao(feita);
 // Antes de abrir a nova edição, a promessa é lida do estado anterior.
 assert.deepEqual(promessasStatusF6(nova.tecnico).map(p=>[p.id,p.status]),[['1','pendente']]);
 const semAcordo=moralIndividualHistoria(nova.tecnico,{id:'1',papel:'titular',jogos:[]}).valor;
 const cumprida=agirConvivenciaHistoria(nova,definir('1','titular',2031));
 assert.equal(estadoConvivenciaHistoria(cumprida.tecnico).ano,2031);
 const p=promessasStatusF6(cumprida.tecnico)[0];assert.equal(p.status,'cumprida');
 assert.equal(moralIndividualHistoria(cumprida.tecnico,acordo(cumprida.tecnico,'1')).valor,semAcordo+4);
 const menor=agirConvivenciaHistoria(nova,definir('1','rotacao',2031));
 assert.equal(promessasStatusF6(menor.tecnico)[0].status,'descumprida');
 // Abrir a edição por outro atleta preserva a promessa pendente.
 const outro=agirConvivenciaHistoria(nova,definir('2','titular',2031));
 assert.equal(promessasStatusF6(outro.tecnico)[0].status,'pendente');
 assert.equal(promessasStatusF6({...outro.tecnico,fase:'resultado'})[0].status,'descumprida');
 const saiu={...outro.tecnico,gestao:{...outro.tecnico.gestao,elenco:elenco.filter(j=>j.id!=='1')}};
 assert.equal(promessasStatusF6(saiu)[0].status,'encerrada');
 // Duas edições depois não pesa mais.
 assert.deepEqual(promessasStatusF6({...outro.tecnico,ano:2032}),[]);
});
