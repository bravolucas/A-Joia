import test from 'node:test';
import assert from 'node:assert/strict';
import {analiseIndividualPilotoF14} from '../src/simulacao/analiseFinalizacoesF14.js';
import {registrarLigaHistoria} from '../src/treinador/registroPartidaHistoria.js';
import {compactarJogos,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
import {resumoPosseF3,estatisticasPilotoDaPartidaF3} from '../src/simulacao/posseDuelosF3.js';
import {autoriaPosseF3} from '../src/simulacao/autoriaPosseF3.js';
import {iniciarSessaoPartidaHistoria,avancarSessaoPartidaHistoria,resultadoSessaoPartidaHistoria} from '../src/treinador/sessaoPartidaHistoria.js';
const pos=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','PD','PE','ATA'];
const folha=(clube,ovr=75)=>({clube,cadastroConfirmadoHistoria:true,banco:[],titulares:pos.map((vaga,i)=>({vaga,jogador:{id:clube+i,nome:clube+i,posicao:vaga,ovr}}))});
const plano=clube=>({estilo:'equilibrado',comBola:pos.map((posicao,i)=>({id:clube+i,posicao})),semBola:pos.map((posicao,i)=>({id:clube+i,posicao})),instrucoes:{}});
const ctx={semente:'f3-autoria',pro:'A',contra:'B',escalacao:folha('A'),escalacaoAdversariaHistoria:folha('B'),pilotoPosseF3:true,planosTaticosF4:{pro:plano('A'),contra:plano('B')}};
const taxas={pro:1.5,contra:1.3},semDisciplina={amareloPorMinuto:0,vermelhoPorMinuto:0,ataqueExpulsao:1,defesaExpulsao:1,lesaoPorMinuto:0};
const soma=(l,k)=>l.reduce((s,x)=>s+x[k],0);
test('F3.2: soma individual igual ao total coletivo, só atletas da própria equipe',()=>{
 const fim=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx),90,semDisciplina);
 const antes=JSON.stringify(fim.estado),r=resumoPosseF3(fim.estado),a=autoriaPosseF3(fim.estado);
 assert.equal(JSON.stringify(fim.estado),antes);
 for(const lado of ['pro','contra']){
  assert.equal(soma(a[lado],'passes'),r[lado].passes);assert.equal(soma(a[lado],'certos'),r[lado].certos);
  assert.equal(soma(a[lado],'duelosGanhos'),r[lado].duelos);
  assert.ok(a[lado].every(x=>x.certos<=x.passes&&x.duelosGanhos<=x.duelos&&x.id.startsWith(lado==='pro'?'A':'B')));
 }
 assert.equal(soma(a.pro,'duelos')+soma(a.contra,'duelos'),2*(r.pro.duelos+r.contra.duelos));
 const goleiro=a.pro.find(x=>x.id==='A0');assert.equal(goleiro?.duelos??0,0);
});
test('F3.2: determinística após recarga e independente do fracionamento da sessão',()=>{
 const s=iniciarSessaoPartidaHistoria(taxas,ctx),direto=avancarSessaoPartidaHistoria(s,90,semDisciplina);
 let passo=s;for(const m of [20,45,70,90])passo=avancarSessaoPartidaHistoria(JSON.parse(JSON.stringify(passo)),m,semDisciplina);
 assert.deepEqual(autoriaPosseF3(passo.estado),autoriaPosseF3(direto.estado));
});
test('F3.2: substituto só recebe ações após entrar; piloto desligado não gera autoria',()=>{
 const fim=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx),90,semDisciplina);
 const e=JSON.parse(JSON.stringify(fim.estado));
 const sai=e.participantes.find(p=>p.id==='A10');sai.fim=45;
 e.participantes.push({...sai,id:'S1',nome:'S1',inicio:46,fim:90});
 e.posseF3=e.posseF3.filter(l=>l[0]<=45);
 const a=autoriaPosseF3(e);assert.equal(a.pro.some(x=>x.id==='S1'),false);
 const desligado=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,{...ctx,pilotoPosseF3:false}),90,semDisciplina);
 assert.equal(autoriaPosseF3(desligado.estado),null);
});


test('F3: estatísticas sobrevivem ao arquivo compacto com o clube do usuário como visitante',()=>{
 const sessao=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx),90,semDisciplina);
 const placar=resultadoSessaoPartidaHistoria(sessao);
 const jogo=registrarLigaHistoria({modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,liga:'brasileirao'},
  {nome:'B',casa:false},1,placar,sessao.estado.escalacao);
 const arquivo=JSON.parse(JSON.stringify(compactarJogos([jogo],{arquivarSumulas:true})));
 const [reaberto]=jogosDaEdicao({jogos:arquivo});
 const resumo=estatisticasPilotoDaPartidaF3(reaberto);
 const real=resumoPosseF3(sessao.estado);
 assert.equal(resumo.cobertura,1);
 assert.deepEqual(resumo.equipes.map(e=>[e.nome,e.lado,e.passes]),[['B','contra',real.contra.passes],['A','pro',real.pro.passes]]);
 assert.deepEqual(autoriaPosseF3(reaberto.dinamicaHistoria),autoriaPosseF3(sessao.estado));
 const individual=analiseIndividualPilotoF14([reaberto],'A');
 assert.equal(individual.comDados,1);
 assert.equal(soma(individual.atletas,'certos'),real.pro.certos);
 assert.equal(soma(individual.atletas,'duelosGanhos'),real.pro.duelos);
 assert.ok(individual.atletas.every(p=>p.id.startsWith('A')));

 assert.equal(estatisticasPilotoDaPartidaF3(jogosDaEdicao({jogos:arquivo},{incluirSumulas:false})[0]),null);
 assert.equal(estatisticasPilotoDaPartidaF3({...reaberto,fora:'Outra equipe'}),null);
 assert.equal(estatisticasPilotoDaPartidaF3({...reaberto,dinamicaHistoria:{...reaberto.dinamicaHistoria,ate:89}}),null);
});

test('F3: lesão ou expulsão preserva autoria no intervalo já disputado',()=>{
 const sessao=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx),45,semDisciplina);
 const alvo=sessao.estado.participantes.find(p=>p.id==='A10');
 const antes=autoriaPosseF3(sessao.estado);
 assert.ok(antes.pro.find(p=>p.id===alvo.id));
 for(const status of ['expulso','lesionado']){
  const estado={...sessao.estado,participantes:sessao.estado.participantes.map(p=>
   p===alvo?{...p,[status]:true,fim:45}:p)};
  assert.deepEqual(autoriaPosseF3(estado),antes);
 }
});
