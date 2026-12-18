import test from 'node:test';
import assert from 'node:assert/strict';
import {agirConvivenciaHistoria,moralIndividualHistoria,promessaRenovacaoAcordoF6} from '../src/treinador/convivenciaHistoria.js';
import {avaliarPromessaRenovacaoF6,criarPromessaRenovacaoF6} from '../src/treinador/promessaRenovacaoF6.js';

const base=(elenco=[{id:'1',nome:'Um',posicao:'ATA',contrato:1},{id:'2',nome:'Dois',posicao:'ZAG',contrato:3},{id:'3',nome:'Três',posicao:'MEI',contrato:2,emprestimo:{origem:'X'}}])=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',moral:50,
 gestao:{clube:'A',elenco,movimentos:[]},
 convivenciaHistoria:{versao:1,clube:'A',ano:2030,acordos:['1','2','3'].map(id=>({id,papel:'titular',jogos:[],conversa:false})),partidas:[]}}});
const prometer=id=>({tipo:'promessa-renovacao',id,clube:'A',ano:2030});
const acordo=(t,id)=>t.convivenciaHistoria.acordos.find(a=>a.id===id);

test('F6.3 renovação: só na janela de renovação, uma vez, fora da partida',()=>{
 const c=base(),n=agirConvivenciaHistoria(c,prometer('1'));
 assert.deepEqual(acordo(n.tecnico,'1').promessaRenovacaoF6,{versao:1,ano:2030,contratoInicial:1});
 assert.equal(agirConvivenciaHistoria(n,prometer('1')),n,'segunda promessa recusada');
 assert.equal(agirConvivenciaHistoria(c,prometer('2')),c,'contrato longo');
 assert.equal(agirConvivenciaHistoria(c,prometer('3')),c,'emprestado');
 const manual={tecnico:{...c.tecnico,partidaManualHistoria:{}}};assert.equal(agirConvivenciaHistoria(manual,prometer('1')),manual);
 const resultado={tecnico:{...c.tecnico,fase:'resultado'}};assert.equal(agirConvivenciaHistoria(resultado,prometer('1')),resultado);
 assert.equal(criarPromessaRenovacaoF6({contrato:0,ano:2030}),null);
});

test('F6.3 renovação: status derivado dos movimentos reais e moral proporcional',()=>{
 const c=agirConvivenciaHistoria(base(),prometer('1')),t=c.tecnico,a=acordo(t,'1');
 const semPromessa=moralIndividualHistoria(base().tecnico,acordo(base().tecnico,'1')).valor;
 assert.equal(promessaRenovacaoAcordoF6(t,a).status,'em-andamento');
 assert.equal(moralIndividualHistoria(t,a).valor,semPromessa,'em andamento não muda moral');
 const renovado={...t,gestao:{...t.gestao,movimentos:[{tipo:'renovacao',jogador:'1',ano:2030}]}};
 assert.equal(promessaRenovacaoAcordoF6(renovado,a).status,'cumprida');
 assert.equal(moralIndividualHistoria(renovado,a).valor,semPromessa+4);
 // Renovação de outro ano ou de outro atleta não cumpre.
 const outro={...t,gestao:{...t.gestao,movimentos:[{tipo:'renovacao',jogador:'1',ano:2029},{tipo:'renovacao',jogador:'2',ano:2030}]}};
 assert.equal(promessaRenovacaoAcordoF6(outro,a).status,'em-andamento');
 const fim={...outro,fase:'resultado'};
 assert.equal(promessaRenovacaoAcordoF6(fim,a).status,'descumprida');
 assert.equal(moralIndividualHistoria(fim,a).valor,semPromessa-8);
 const saiu={...fim,gestao:{...fim.gestao,elenco:fim.gestao.elenco.filter(j=>j.id!=='1')}};
 assert.equal(promessaRenovacaoAcordoF6(saiu,a).status,'encerrada');
 assert.equal(avaliarPromessaRenovacaoF6(null,{}),null);
});

test('F6.3 renovação: promessa quebrada pesa na edição seguinte, cumprida não conta duas vezes',async()=>{
 const {promessasAnterioresF6}=await import('../src/treinador/convivenciaHistoria.js');
 const feita=agirConvivenciaHistoria(base(),prometer('1'));
 // Fechamento: o técnico já está no ano seguinte com fase 'resultado'.
 const quebrada={...feita.tecnico,ano:2031,fase:'resultado'};
 const [p]=promessasAnterioresF6(quebrada);
 assert.deepEqual([p.tipo,p.status,p.impacto],['renovacao','descumprida',-8]);
 const semPromessa=moralIndividualHistoria({...base().tecnico,ano:2031},undefined,'1').valor;
 assert.equal(moralIndividualHistoria(quebrada,undefined,'1').valor,semPromessa-8);
 const nova=agirConvivenciaHistoria({tecnico:{...quebrada,fase:'pretemporada'}},{tipo:'definir',id:'2',papel:'titular',clube:'A',ano:2031});
 assert.equal(nova.tecnico.convivenciaHistoria.ano,2031);
 assert.equal(promessasAnterioresF6(nova.tecnico)[0].status,'descumprida','preservada ao abrir a nova edição');
 const honrada={...quebrada,gestao:{...quebrada.gestao,movimentos:[{tipo:'renovacao',jogador:'1',ano:2030}]}};
 assert.deepEqual(promessasAnterioresF6(honrada).map(x=>[x.status,x.impacto]),[['cumprida',0]]);
 assert.deepEqual(promessasAnterioresF6({...quebrada,ano:2032}),[]);
});
