import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarSessaoPartidaHistoria as iniciar,avancarSessaoPartidaHistoria as avancar,decidirSessaoPartidaHistoria as decidir,resultadoSessaoPartidaHistoria as resultado,painelSessaoPartidaHistoria as painel} from '../src/treinador/sessaoPartidaHistoria.js';
import {PARAMETROS_DISCIPLINA_HISTORIA as D,taxasDinamicasHistoria,criarEstadoDinamicoHistoria} from '../src/simulacao/dinamicaPartidaHistoria.js';
const sem={...D,amareloPorMinuto:0,vermelhoPorMinuto:0,lesaoPorMinuto:0};
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'];
const titulares=vagas.map((vaga,i)=>({vaga,jogador:{id:String(i),nome:'Titular '+i,posicao:vaga,ovr:70,condicaoHistoria:100}}));
const banco=['ATA','MC','ZAG','LE','LD','GOL'].map((posicao,i)=>({id:'r'+i,nome:'Reserva '+i,posicao,ovr:85,condicaoHistoria:100}));
const contexto={semente:'sessao-teste',pro:'A',contra:'B',escalacao:{clube:'A',titulares,banco}};
const taxas={pro:1.6,contra:1.3};
test('segmentação e recarga não alteram a simulação sem novas decisões',()=>{
 const s=iniciar(taxas,contexto),unica=avancar(s,90,sem);
 const meio=avancar(s,45,sem);
 const duas=avancar(JSON.parse(JSON.stringify(meio)),90,sem);
 assert.deepEqual(resultado(duas),resultado(unica));assert.equal(s.estado.ate,0);
 assert.throws(()=>resultado(meio));assert.throws(()=>avancar(meio,45,sem));
});
test('troca manual muda somente o futuro e não usa jogador inapto',()=>{
 const meio=avancar(iniciar(taxas,contexto),45,sem);
 assert.throws(()=>decidir(meio,{tipo:'troca',sai:'9',entra:'r1'}));
 const com=decidir(meio,{tipo:'troca',sai:'9',entra:'r0'});
 assert.equal(painel(com).trocasRestantes,4);
 assert.throws(()=>decidir(com,{tipo:'troca',sai:'10',entra:'r0'}));
 const fim=avancar(com,90,sem);
 assert.deepEqual(fim.finalizacoes.filter(f=>f.minuto<=45),meio.finalizacoes);
 assert.equal(fim.estado.participantes.find(p=>p.id==='9').fim,45);
 assert.equal(fim.estado.participantes.find(p=>p.id==='r0').inicio,46);
 assert.equal(fim.estado.substituicoes.length,1);
});
test('mudança tática vale apenas a partir do minuto seguinte',()=>{
 const meio=avancar(iniciar(taxas,contexto),30,sem);
 const com=decidir(meio,{tipo:'tatica',estilo:'atacar'});
 assert.deepEqual(taxasDinamicasHistoria(taxas,com.estado,30),taxasDinamicasHistoria(taxas,meio.estado,30));
 assert.ok(taxasDinamicasHistoria(taxas,com.estado,31).pro>taxasDinamicasHistoria(taxas,meio.estado,31).pro);
 assert.throws(()=>decidir(meio,{tipo:'tatica',estilo:'invalido'}));
});
test('desgaste durante o jogo afeta a capacidade sem modificar OVR',()=>{
 const s=criarEstadoDinamicoHistoria(contexto);
 assert.deepEqual(taxasDinamicasHistoria(taxas,s,1),taxas);
 const fim=taxasDinamicasHistoria(taxas,s,90);
 assert.ok(fim.pro<taxas.pro);assert.ok(fim.contra>taxas.contra);
 assert.ok(s.participantes.every(p=>p.ovr===70));
 const meio=avancar(iniciar(taxas,contexto),45,sem);assert.ok(painel(meio).campo.every(p=>p.condicaoAtual<100));
});
test('cinco trocas e três janelas, sem retorno de substituído',()=>{
 let s=iniciar(taxas,contexto);
 for(const [sai,entra] of [['9','r0'],['6','r1']])s=decidir(s,{tipo:'troca',sai,entra});
 s=avancar(s,20,sem);s=decidir(s,{tipo:'troca',sai:'2',entra:'r2'});
 s=avancar(s,40,sem);s=decidir(s,{tipo:'troca',sai:'4',entra:'r3'});s=decidir(s,{tipo:'troca',sai:'1',entra:'r4'});
 s=avancar(s,60,sem);
 assert.equal(painel(s).trocasRestantes,0);assert.equal(painel(s).janelasRestantes,0);
 assert.throws(()=>decidir(s,{tipo:'troca',sai:'0',entra:'r5'}));
 assert.equal(avancar(s,90,sem).estado.substituicoes.length,5);
});

import {vagaEmMinutoHistoria,fichaGoleirosHistoria} from '../src/simulacao/papeisPartidaHistoria.js';
test('troca de goleiro preserva os intervalos e reparte as defesas',()=>{
 let s=avancar(iniciar(taxas,contexto),45,sem);
 s=decidir(s,{tipo:'troca',sai:'0',entra:'r5'});
 s=avancar(s,90,sem);
 const ps=s.estado.participantes;
 assert.equal(ps.find(p=>p.id==='0').fim,45);assert.equal(ps.find(p=>p.id==='r5').inicio,46);
 const f=fichaGoleirosHistoria(ps,[{time:'B',minuto:30,desfecho:'defesa'},{time:'B',minuto:70,desfecho:'defesa'},{time:'B',minuto:80,desfecho:'gol'}],'A',90);
 assert.deepEqual(f,[['0',1,0,0],['r5',1,0,1]]);
});
test('goleiro expulso: reserva entra no lugar de atleta de linha, sem restaurar onze',()=>{
 const s=avancar(iniciar(taxas,contexto),1,{...sem,vermelhoPorMinuto:1,cartaoGoleiro:1});
 const e=s.estado,expulso=e.participantes.find(p=>p.id==='0');
 assert.ok(expulso.expulso);assert.equal(expulso.fim,0);
 assert.equal(e.substituicoes.length,1);assert.equal(e.substituicoes[0].entra.id,'r5');
 assert.equal(e.periodos[0].jogadores.pro,10);
 assert.equal(painel(s).trocasRestantes,4);
 assert.equal(e.participantes.filter(p=>p.inicio<=1&&p.fim>=1&&vagaEmMinutoHistoria(p,1)==='GOL').length,1);
});
test('sem goleiro reserva, improvisação não cria atleta nem recupera expulso',()=>{
 const ctx={...contexto,escalacao:{...contexto.escalacao,banco:[]}};
 const s=avancar(iniciar(taxas,ctx),1,{...sem,vermelhoPorMinuto:1,cartaoGoleiro:1});
 assert.equal(s.estado.participantes.length,11);assert.equal(s.estado.substituicoes.length,0);
 assert.ok(s.estado.participantes.some(p=>p.goleiroDesde===1));
 assert.equal(s.estado.periodos[0].jogadores.pro,10);
 const n=avancar(JSON.parse(JSON.stringify(s)),15,sem);
 assert.equal(n.estado.participantes.find(p=>p.id==='0').fim,0);
});
test('lesão encerra participação e não reativa atleta na próxima etapa',()=>{
 const ctx={...contexto,escalacao:{...contexto.escalacao,banco:[]}};
 let s=avancar(iniciar(taxas,ctx),1,sem);
 s=avancar(s,2,{...sem,lesaoPorMinuto:1});
 const p=s.estado.participantes.find(p=>p.lesionado);
 assert.ok(p);assert.equal(p.fim,1);assert.equal(s.estado.emergencias.filter(e=>e.tipo==='lesao').length,1);
 assert.equal(s.estado.periodos.at(-1).jogadores.pro,10);
 s=avancar(JSON.parse(JSON.stringify(s)),15,sem);
 assert.equal(s.estado.participantes.find(x=>x.id===p.id).fim,1);
});

const comAuxiliar=()=>{
 const ctx=structuredClone(contexto);
 ctx.escalacao.titulares.forEach(t=>{if(t.vaga!=='GOL')t.jogador.condicaoHistoria=65;});
 const s=iniciar(taxas,ctx);
 return {...s,estado:{...s.estado,auxiliarTrocasHistoria:{responsavel:'aux-1',politica:'desgaste-prudente',ativo:true}}};
};
test('trocas delegadas respeitam minuto, posição, limite e recarga',()=>{
 const s=comAuxiliar(),meio=avancar(s,45,sem),fim=avancar(meio,90,sem),inteira=avancar(s,90,sem);
 assert.equal(meio.estado.substituicoes.length,0);
 assert.ok(fim.estado.substituicoes.length>=1&&fim.estado.substituicoes.length<=3);
 assert.ok(fim.estado.substituicoes.every(t=>t.delegada&&[46,61,76].includes(t.minuto)));
 assert.deepEqual(resultado(fim),resultado(inteira));
 assert.deepEqual(resultado(avancar(JSON.parse(JSON.stringify(meio)),90,sem)),resultado(fim));
 assert.deepEqual(fim.finalizacoes.filter(f=>f.minuto<=45),meio.finalizacoes);
 assert.ok(painel(fim).trocasRestantes>=1);
 assert.equal(s.estado.substituicoes.length,0);
});
test('treinador pode suspender delegação e suas trocas têm prioridade',()=>{
 const meio=avancar(comAuxiliar(),45,sem),pausa=decidir(meio,{tipo:'delegacao-trocas',ativo:false});
 assert.equal(avancar(pausa,90,sem).estado.substituicoes.length,0);
 const manual=decidir(meio,{tipo:'troca',sai:'9',entra:'r0'}),r=avancar(manual,60,sem);
 assert.equal(r.estado.substituicoes.length,1);assert.equal(r.estado.substituicoes[0].manual,true);
 assert.equal(avancar(decidir(pausa,{tipo:'delegacao-trocas',ativo:true}),60,sem).estado.substituicoes[0].delegada,true);
});
