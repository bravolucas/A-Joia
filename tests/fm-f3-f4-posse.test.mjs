import test from 'node:test';
import assert from 'node:assert/strict';
import {criarEstadoDinamicoHistoria,simularDinamicaHistoria} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {resumoPosseF3,simularPosseMinutoF3} from '../src/simulacao/posseDuelosF3.js';
import {iniciarSessaoPartidaHistoria,avancarSessaoPartidaHistoria,decidirSessaoPartidaHistoria} from '../src/treinador/sessaoPartidaHistoria.js';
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
