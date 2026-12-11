import test from 'node:test';
import assert from 'node:assert/strict';
import {criarEstadoDinamicoHistoria,simularDinamicaHistoria} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {codificarAtributosHistoria,GRUPOS_ATRIBUTOS_HISTORIA} from '../src/simulacao/perfilAtletaHistoria.js';
import {simularFinalizacoesHistoria} from '../src/simulacao/finalizacoesHistoria.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {fatoresConversaoF3} from '../src/simulacao/momentosAtributosF3.js';
import {resumoPosseF3,simularPosseMinutoF3} from '../src/simulacao/posseDuelosF3.js';
import {iniciarSessaoPartidaHistoria,avancarSessaoPartidaHistoria,decidirSessaoPartidaHistoria,resultadoSessaoPartidaHistoria} from '../src/treinador/sessaoPartidaHistoria.js';
const pos=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','PD','PE','ATA'];
const folha=(clube,ovr=75)=>({clube,cadastroConfirmadoHistoria:true,banco:[],titulares:pos.map((vaga,i)=>({vaga,jogador:{id:clube+i,nome:clube+i,posicao:vaga,ovr}}))});
const plano=(clube,estilo='equilibrado',instrucoes={})=>({estilo,comBola:pos.map((posicao,i)=>({id:clube+i,posicao})),semBola:pos.map((posicao,i)=>({id:clube+i,posicao})),instrucoes});
const ctx={semente:'f3-f4-regressao',pro:'A',contra:'B',escalacao:folha('A'),escalacaoAdversariaHistoria:folha('B'),pilotoPosseF3:true,planosTaticosF4:{pro:plano('A','posse',{ritmo:80,pressao:75,largura:60,linha:65}),contra:plano('B','bloco-baixo')}};
const taxas={pro:1.7,contra:1.2},semDisciplina={amareloPorMinuto:0,vermelhoPorMinuto:0,ataqueExpulsao:1,defesaExpulsao:1,lesaoPorMinuto:0};
test('F3: posse totaliza 100%, passes certos limitados e dois duelos por minuto',()=>{
 const s=iniciarSessaoPartidaHistoria(taxas,ctx),fim=avancarSessaoPartidaHistoria(s,90,semDisciplina),r=resumoPosseF3(fim.estado);
 assert.equal(r.minutos,90);assert.equal(r.cobertura,1);
 assert.equal(r.pro.segundos+r.contra.segundos,5400);assert.ok(Math.abs(r.pro.posse+r.contra.posse-1)<1e-9);
 assert.equal(r.pro.duelos+r.contra.duelos,180);
 for(const lado of ['pro','contra'])assert.ok(r[lado].passes>=r[lado].certos&&r[lado].certos>=0);
 assert.equal(fim.pro,fim.finalizacoes.filter(f=>f.lado==='pro'&&f.desfecho==='gol').length);
 assert.equal(fim.contra,fim.finalizacoes.filter(f=>f.lado==='contra'&&f.desfecho==='gol').length);
 assert.equal(s.estado.posseF3.length,0);
});
test('F3/F4: divisão da sessão e recarga não alteram os resultados',()=>{
 const s=iniciarSessaoPartidaHistoria(taxas,ctx),direto=avancarSessaoPartidaHistoria(s,90,semDisciplina);
 let passo=s;
 for(const m of [15,30,45,60,75,90])passo=avancarSessaoPartidaHistoria(JSON.parse(JSON.stringify(passo)),m,semDisciplina);
 assert.deepEqual(passo.finalizacoes,direto.finalizacoes);assert.deepEqual(passo.estado.posseF3,direto.estado.posseF3);
 assert.deepEqual(resumoPosseF3(passo.estado),resumoPosseF3(direto.estado));
});
test('F3: sem piloto ou adversário confirmado, não cria métricas',()=>{
 const s=criarEstadoDinamicoHistoria({...ctx,pilotoPosseF3:false});
 assert.equal(simularPosseMinutoF3(s,1),null);assert.equal(resumoPosseF3(s),null);
 const parcial=criarEstadoDinamicoHistoria({...ctx,escalacaoAdversariaHistoria:null});
 assert.equal(simularPosseMinutoF3(parcial,1),null);
 const a=iniciarSessaoPartidaHistoria(taxas,{...ctx,pilotoPosseF3:false}),b=iniciarSessaoPartidaHistoria(taxas,{...ctx,pilotoPosseF3:false,planosTaticosF4:null});
 assert.deepEqual(avancarSessaoPartidaHistoria(a,90,semDisciplina),avancarSessaoPartidaHistoria(b,90,semDisciplina));
});
test('F4: plano inválido rejeitado; instruções mudam a distribuição simulada',()=>{
 const a=criarEstadoDinamicoHistoria(ctx),b=criarEstadoDinamicoHistoria({...ctx,planosTaticosF4:{pro:plano('A','bloco-baixo',{ritmo:0,pressao:0}),contra:plano('B','posse',{pressao:100})}});
 let pa=0,pb=0;
 for(let i=1;i<=90;i++){pa+=simularPosseMinutoF3(a,i).linha[1];pb+=simularPosseMinutoF3(b,i).linha[1];}
 assert.ok(pa>pb);
 const invalido=criarEstadoDinamicoHistoria({...ctx,planosTaticosF4:{pro:plano('Z')}});
 assert.equal(invalido.planosTaticosF4.pro,undefined);
 const corrompido={...a,ate:1,posseF3:[[1,30,1,2,0,0,1,1]]};assert.equal(resumoPosseF3(corrompido),null);
});


test('F4: adesão explícita, edição válida; após o apito só ajustes reais (F4.5)',()=>{
 const padrao=iniciarSessaoPartidaHistoria(taxas,{...ctx,pilotoPosseF3:false});
 const piloto=decidirSessaoPartidaHistoria(padrao,{tipo:'piloto-f3-f4',ativo:true});
 assert.equal(piloto.estado.pilotoPosseF3,true);assert.equal(piloto.estado.pilotoAtributosF3,true);
 const p=structuredClone(piloto.estado.planosTaticosF4.pro);p.estilo='posse';p.instrucoes.pressao=85;p.semBola.find(x=>x.posicao==='PD').posicao='MC';
 const editado=decidirSessaoPartidaHistoria(piloto,{tipo:'plano-f4',plano:p});
 assert.deepEqual(editado.estado.planosTaticosF4.pro,p);
 assert.deepEqual(editado.estado.participantes,padrao.estado.participantes);
 const invalido=structuredClone(p);invalido.comBola[0].posicao='MC';invalido.semBola[0].posicao='MC';invalido.comBola[1].posicao='GOL';invalido.semBola[1].posicao='GOL';
 assert.throws(()=>decidirSessaoPartidaHistoria(piloto,{tipo:'plano-f4',plano:invalido}));
 const desligado=decidirSessaoPartidaHistoria(editado,{tipo:'piloto-f3-f4',ativo:false});assert.deepEqual(desligado,padrao);
 const recarregado=JSON.parse(JSON.stringify(editado)),andamento=avancarSessaoPartidaHistoria(recarregado,15,semDisciplina);
 assert.equal(andamento.estado.ate,15);assert.ok(resumoPosseF3(andamento.estado));
 // F4.5: repetir o plano em vigor não é ajuste; mudanças reais entram no histórico.
 assert.throws(()=>decidirSessaoPartidaHistoria(andamento,{tipo:'plano-f4',plano:p}));
 const ajuste=decidirSessaoPartidaHistoria(andamento,{tipo:'plano-f4',plano:{...p,estilo:'pressao'}});
 assert.deepEqual(ajuste.estado.ajustesF4.map(a=>a.aPartirDe),[16]);
 assert.throws(()=>decidirSessaoPartidaHistoria(andamento,{tipo:'piloto-f3-f4',ativo:false}));
 const parcial=iniciarSessaoPartidaHistoria(taxas,{...ctx,pilotoPosseF3:false,escalacaoAdversariaHistoria:null});
 assert.throws(()=>decidirSessaoPartidaHistoria(parcial,{tipo:'piloto-f3-f4',ativo:true}));
});


test('O piloto F3 congela a ficha da carreira no aceite e preserva o piloto anterior ao recarregar',()=>{
 const base=iniciarSessaoPartidaHistoria(taxas,{...ctx,pilotoPosseF3:false});
 const atributos=Object.fromEntries(Object.values(GRUPOS_ATRIBUTOS_HISTORIA).flat().map(k=>[k,75]));
 const arquivo=alteracoes=>codificarAtributosHistoria({...atributos,...alteracoes});
 const escalar=(time,alteracoes)=>pos.map((vaga,i)=>({id:time+i,atributosHistoria:arquivo(alteracoes)}));
 const mundo={jogadores:[...escalar('A',{controleBola:99,passeLongo:99,movimentacao:99}),
  ...escalar('B',{controleBola:35,passeLongo:35,movimentacao:35}),{id:'fora',atributosHistoria:arquivo({})}]};
 const piloto=decidirSessaoPartidaHistoria(base,{tipo:'piloto-f3-f4',ativo:true},mundo);
 assert.equal(piloto.estado.versaoCalibracaoF3,5);
 assert.equal(Object.keys(piloto.estado.atributosCalibracaoF3).length,22);
 assert.ok(fatoresConversaoF3(piloto.estado,1).pro>fatoresConversaoF3(piloto.estado,1).contra);
 const simular=s=>avancarSessaoPartidaHistoria(s,90,semDisciplina);
 const direta=simular(piloto);
 let porEtapas=piloto;
 for(const m of [30,60,90])porEtapas=avancarSessaoPartidaHistoria(JSON.parse(JSON.stringify(porEtapas)),m,semDisciplina);
 assert.deepEqual(porEtapas,direta);
 assert.equal(resultadoSessaoPartidaHistoria(direta).dinamicaHistoria.atributosCalibracaoF3,undefined);
 mundo.jogadores[0].atributosHistoria=arquivo({umContraUm:99});
 assert.deepEqual(simular(piloto),direta);

 const {versaoCalibracaoF3,atributosCalibracaoF3,...estadoV1}=piloto.estado;
 const antiga={...piloto,estado:estadoV1};
 assert.deepEqual(simular(JSON.parse(JSON.stringify(antiga))),simular(antiga));
 assert.equal(simular(antiga).estado.versaoCalibracaoF3,undefined);
 assert.deepEqual(decidirSessaoPartidaHistoria(piloto,{tipo:'piloto-f3-f4',ativo:false}),base);
});


test('F3 v3 aumenta os passes com as mesmas posses, duelos e finalizações da versão 2',()=>{
 const convencional=iniciarSessaoPartidaHistoria(taxas,{...ctx,pilotoPosseF3:false});
 const atualizado=decidirSessaoPartidaHistoria(convencional,{tipo:'piloto-f3-f4',ativo:true});
 const piloto={...atualizado,estado:{...atualizado.estado,versaoCalibracaoF3:3}};
 const v2={...piloto,estado:{...piloto.estado,versaoCalibracaoF3:2}};
 const anterior=avancarSessaoPartidaHistoria(v2,90,semDisciplina);
 const novo=avancarSessaoPartidaHistoria(piloto,90,semDisciplina);
 const r2=resumoPosseF3(anterior.estado),r3=resumoPosseF3(novo.estado);
 for(const lado of ['pro','contra']){
  assert.ok(r3[lado].passes>r2[lado].passes);
  assert.equal(r3[lado].segundos,r2[lado].segundos);
  assert.equal(r3[lado].duelos,r2[lado].duelos);
 }
 assert.deepEqual(novo.finalizacoes,anterior.finalizacoes);
 const recarga=JSON.parse(JSON.stringify(avancarSessaoPartidaHistoria(v2,45,semDisciplina)));
 assert.deepEqual(avancarSessaoPartidaHistoria(recarga,90,semDisciplina),anterior);
});


test('F3 v4 liga o perfil de chutes apenas em partidas com conversão do piloto',()=>{
 const gerar=(versao,conversaoF3,i)=>simularFinalizacoesHistoria(taxas,geradorTecnico('chutes-f3|'+i),{
  conversaoF3,versaoCalibracaoF3:versao
 });
 assert.deepEqual(gerar(4,null,0),gerar(0,null,0));
 const neutra={pro:1,contra:1},soma={antigo:{chutes:0,xg:0},novo:{chutes:0,xg:0}};
 for(let i=0;i<800;i++){
  for(const [nome,versao] of [['antigo',3],['novo',4]]){
   const r=gerar(versao,neutra,i);
   assert.equal(r.finalizacoes.filter(f=>f.desfecho==='gol').length,r.pro+r.contra);
   soma[nome].chutes+=r.finalizacoes.length;
   soma[nome].xg+=r.finalizacoes.reduce((n,f)=>n+f.xg,0);
  }
 }
 assert.ok(soma.novo.chutes>soma.antigo.chutes*1.2);
 assert.ok(Math.abs(soma.novo.xg-soma.antigo.xg)/soma.antigo.xg<.04);
});

test('F3 v5 permite fases de domínio sem dar vantagem fixa a uma equipe',()=>{
 const simetrica=(clube,ovr)=>{
  const f=folha(clube,ovr);
  f.titulares.forEach(({jogador},i)=>{jogador.mundoId='perfil-'+i;});
  return f;
 };
 const equilibradas={...ctx,semente:'controle-f3',escalacao:simetrica('A',75),escalacaoAdversariaHistoria:simetrica('B',75),
  pilotoPosseF3:false,planosTaticosF4:null};
 const parcela=(estado,cache)=>{
  let segundos=0;
  for(let minuto=1;minuto<=90;minuto++)segundos+=simularPosseMinutoF3(estado,minuto,cache).linha[1];
  return segundos/5400;
 };
 const anterior=[],atual=[],favorecido=[];
 for(let i=0;i<96;i++){
  const contexto={...equilibradas,semente:equilibradas.semente+'|'+i};
  const novo=decidirSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,contexto),{tipo:'piloto-f3-f4',ativo:true});
  const forte=decidirSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,{
   ...contexto,escalacao:simetrica('A',84),escalacaoAdversariaHistoria:simetrica('B',66)
  }),{tipo:'piloto-f3-f4',ativo:true});
  anterior.push(parcela({...novo.estado,versaoCalibracaoF3:4},new Map()));
  atual.push(parcela(novo.estado,new Map()));
  favorecido.push(parcela(forte.estado,new Map()));
 }
 const media=valores=>valores.reduce((total,valor)=>total+valor,0)/valores.length;
 const desigualdade=valores=>media(valores.map(posse=>Math.abs(posse-.5)));
 assert.ok(desigualdade(atual)>desigualdade(anterior)+.04);
 assert.ok(Math.abs(media(atual)-.5)<.03, String(media(atual)));
 assert.ok(media(favorecido)>media(atual)+.08);
});
