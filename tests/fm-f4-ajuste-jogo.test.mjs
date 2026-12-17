import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarSessaoPartidaHistoria,avancarSessaoPartidaHistoria,decidirSessaoPartidaHistoria} from '../src/treinador/sessaoPartidaHistoria.js';
import {validarAjusteTaticoF4,planoAtualF4,LIMITE_AJUSTES_F4} from '../src/treinador/planoTaticoF4.js';
const pos=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','PD','PE','ATA'];
const folha=(clube,banco=[])=>({clube,cadastroConfirmadoHistoria:true,banco,titulares:pos.map((vaga,i)=>({vaga,jogador:{id:clube+i,nome:clube+i,posicao:vaga,ovr:75}}))});
const plano=(clube,estilo='equilibrado',instrucoes={},ids=pos.map((_,i)=>clube+i))=>({estilo,comBola:pos.map((posicao,i)=>({id:ids[i],posicao})),semBola:pos.map((posicao,i)=>({id:ids[i],posicao})),instrucoes});
const ctx={semente:'f4-ajuste',pro:'A',contra:'B',escalacao:folha('A'),escalacaoAdversariaHistoria:folha('B'),pilotoPosseF3:true,planosTaticosF4:{pro:plano('A'),contra:plano('B')}};
const taxas={pro:1.5,contra:1.3},calmo={amareloPorMinuto:0,vermelhoPorMinuto:0,ataqueExpulsao:1,defesaExpulsao:1,lesaoPorMinuto:0};
test('F4.5: ajuste no intervalo não altera minutos passados e muda o futuro',()=>{
 const s=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx),45,calmo);
 const passado=structuredClone(s.estado.posseF3),gols=s.finalizacoes.length;
 const novo=plano('A','bloco-baixo',{pressao:0,ritmo:0,linha:10});
 const a=decidirSessaoPartidaHistoria(s,{tipo:'plano-f4',plano:novo});
 assert.equal(a.estado.ajustesF4.length,1);assert.equal(a.estado.ajustesF4[0].aPartirDe,46);
 const fimA=avancarSessaoPartidaHistoria(a,90,calmo),fimS=avancarSessaoPartidaHistoria(s,90,calmo);
 assert.deepEqual(fimA.estado.posseF3.slice(0,45),passado);
 assert.deepEqual(fimA.finalizacoes.slice(0,gols),s.finalizacoes);
 const posse=e=>e.posseF3.slice(45).reduce((t,l)=>t+l[1],0);
 assert.ok(posse(fimA.estado)<posse(fimS.estado),'bloco baixo sem pressão reduz posse futura');
});
test('F4.5: recarga após o ajuste reproduz o mesmo jogo',()=>{
 const s=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx),30,calmo);
 const a=decidirSessaoPartidaHistoria(s,{tipo:'plano-f4',plano:plano('A','pressao',{pressao:90})});
 const direto=avancarSessaoPartidaHistoria(a,90,calmo),recarga=avancarSessaoPartidaHistoria(JSON.parse(JSON.stringify(a)),90,calmo);
 assert.deepEqual(recarga.estado.posseF3,direto.estado.posseF3);assert.deepEqual(recarga.finalizacoes,direto.finalizacoes);
 assert.deepEqual(recarga.estado.ajustesF4,direto.estado.ajustesF4);
});
test('F4.5: valida contra quem está em campo após substituição e mantém o goleiro',()=>{
 const reserva={id:'A99',nome:'A99',posicao:'ATA',ovr:74};
 let s=iniciarSessaoPartidaHistoria(taxas,{...ctx,escalacao:folha('A',[reserva])});
 s=avancarSessaoPartidaHistoria(s,20,calmo);
 s=decidirSessaoPartidaHistoria(s,{tipo:'troca',sai:'A10',entra:'A99'});
 s=avancarSessaoPartidaHistoria(s,30,calmo);
 const ids=pos.map((_,i)=>i===10?'A99':'A'+i);
 assert.equal(validarAjusteTaticoF4(plano('A'),s.estado),null,'jogador substituído não pode constar');
 assert.ok(validarAjusteTaticoF4(plano('A','posse',{},ids),s.estado));
 const trocaGol=plano('A','posse',{},ids);trocaGol.comBola=trocaGol.comBola.map(x=>x.id==='A0'?{...x,posicao:'ZAG'}:x.id==='A2'?{...x,posicao:'GOL'}:x);trocaGol.semBola=trocaGol.comBola;
 assert.equal(validarAjusteTaticoF4(trocaGol,s.estado),null);
 const atual=planoAtualF4(s.estado);assert.ok(atual.comBola.some(x=>x.id==='A99'));assert.ok(!atual.comBola.some(x=>x.id==='A10'));
});
test('F4.5: limite de ajustes e partida encerrada',()=>{
 let s=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx),10,calmo);
 for(let i=0;i<LIMITE_AJUSTES_F4;i++)s=decidirSessaoPartidaHistoria(s,{tipo:'plano-f4',plano:plano('A','posse',{ritmo:10*i})});
 assert.throws(()=>decidirSessaoPartidaHistoria(s,{tipo:'plano-f4',plano:plano('A')}));
 const fim=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx),90,calmo);
 assert.throws(()=>decidirSessaoPartidaHistoria(fim,{tipo:'plano-f4',plano:plano('A')}));
});
