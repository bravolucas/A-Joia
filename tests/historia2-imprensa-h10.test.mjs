import test from 'node:test';
import assert from 'node:assert/strict';
import {simularCarreiraAutomatica,ovrDe} from '../src/jogador/rapido.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';
import {VEICULOS_H10,desempenhoH10,efeitoRelacaoH10,rotuloRelacaoH10,relacoesImprensaH10,coberturaPartidasH10} from '../src/jogador/historia2/coberturaImprensaH10.js';
import {projetarCentralHistoria2} from '../src/jogador/historia2/central.js';
import {SAVE_HISTORIA} from '../src/simulacao/chavesCarreira.js';

const ficha=(nota,gols=0,assistencias=0)=>({jogou:true,titular:true,minutos:90,nota,gols,assistencias});
const partida=(i,f,{casa='Clube A',fora='Clube B'}={})=>({id:JSON.stringify([2026,'liga',i]),competicao:'liga',casa,fora,golsCasa:1,golsFora:0,ficha:f});
const atleta=partidas=>({nome:'Teste Imprensa',museuId:'h10',temporadas:[{ano:2026,clube:'Clube A',livroH6:{versao:1,atletaId:'h10',ano:2026,clube:'Clube A',partidas}}]});

test('H10 desempenho e efeitos por viés',()=>{
 assert.equal(desempenhoH10({jogou:false}),null);
 assert.equal(desempenhoH10(ficha(8.6)),2);assert.equal(desempenhoH10(ficha(5.0)),-2);assert.equal(desempenhoH10(ficha(6.8)),0);
 assert.equal(desempenhoH10(ficha(7.5,2)),2,'dois gols elevam a atuação');
 assert.ok(efeitoRelacaoH10('sensacionalista',ficha(8.6))>efeitoRelacaoH10('tecnico',ficha(8.6)));
 assert.ok(efeitoRelacaoH10('critico',ficha(8.6))<efeitoRelacaoH10('tecnico',ficha(8.6)),'o crítico elogia pouco');
 assert.ok(efeitoRelacaoH10('torcedor',ficha(6.8,1))>0,'gol agrada a rádio da torcida');
 assert.deepEqual([90,70,50,30,10].map(rotuloRelacaoH10),['Aliado','Simpático','Neutro','Crítico','Desafeto']);
});

test('H10 relação acumula partida a partida e a cobertura é determinística',()=>{
 const boas=atleta(Array.from({length:12},(_,i)=>partida(i,ficha(8.5,1))));
 const ruins=atleta(Array.from({length:12},(_,i)=>partida(i,ficha(5.0))));
 const rb=Object.fromEntries(relacoesImprensaH10(boas).map(v=>[v.id,v])),rr=Object.fromEntries(relacoesImprensaH10(ruins).map(v=>[v.id,v]));
 for(const v of VEICULOS_H10){assert.ok(rb[v.id].relacao>rr[v.id].relacao,v.id);}
 assert.equal(rb.portal.rotulo,'Aliado');assert.equal(rr.portal.rotulo,'Desafeto');
 const a=coberturaPartidasH10(boas),b=coberturaPartidasH10(structuredClone(boas));
 assert.deepEqual(a,b,'mesmo save, mesma cobertura');
 assert.equal(a.length,12);assert.equal(a[0].id,'h10:'+JSON.stringify([2026,'liga',11]),'mais recente primeiro');
 for(const x of a){assert.ok(x.titulo.includes('Teste'));assert.ok(x.detalhe.includes('Clube B'));assert.ok(!/\{|\}/.test(x.titulo));}
 assert.ok(coberturaPartidasH10(ruins).every(x=>x.tom<=0),'atuações ruins não viram elogio');
 assert.deepEqual(coberturaPartidasH10({temporadas:[]}),[]);
 assert.equal(coberturaPartidasH10(boas,null,{limite:3}).length,3);
});

test('H10 ignora livro de outro atleta e partidas sem participação',()=>{
 const c=atleta([partida(1,ficha(8)),partida(2,{jogou:false})]);
 c.temporadas.push({ano:2027,clube:'X',livroH6:{atletaId:'outro',ano:2027,clube:'X',partidas:[partida(3,ficha(9))]}});
 assert.equal(coberturaPartidasH10(c).length,1);
});

test('H10 numa temporada real do motor ativo aparece na Central',{timeout:300000},()=>{
 const FLAGS={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1,motorMercado:1};
 const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));
 let fim=null;
 try{simularCarreiraAutomatica({nome:'Imprensa Real',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',ritmo:'normal',codigo:'H10-REAL',pe:'destro',numero:9,simulacaoLiga:'jogo-a-jogo'},undefined,undefined,{
  motorAtivo:FLAGS,prepararCard,aoFechar:x=>{fim=x;throw Object.assign(Error('p'),{parar:true});}});}catch(e){if(!e.parar)throw e;}
 const jogos=fim.temporadas.at(-1).livroH6.partidas.filter(p=>p.ficha?.jogou).length;
 const cob=coberturaPartidasH10(fim,null,{limite:999});
 assert.equal(cob.length,jogos,'uma manchete por partida jogada');
 const central=projetarCentralHistoria2({v:1,etapa:'evento',c:fim},SAVE_HISTORIA,{preview:true});
 assert.equal(central.narrativa.veiculos.length,VEICULOS_H10.length);
 assert.ok(central.narrativa.cobertura.length>0||jogos===0);
});

import {ajustesColetivaH10,registrarColetivaH10,veiculoColetivaH10} from '../src/jogador/historia2/coberturaImprensaH10.js';
import {gerarColetiva,responderColetiva,criarJogador} from '../src/jogador/rapido.js';
test('H10 coletiva: tom mexe na relação por viés, quem perguntou sente mais, e o ano não duplica',()=>{
 const ag=Object.fromEntries(ajustesColetivaH10('agressivo','portal').map(x=>[x.veiculoId,x.delta]));
 assert.ok(ag.portal>0&&ag.canal<0,'provocação agrada o sensacionalista e irrita o crítico');
 assert.equal(ag.portal,12,'quem perguntou sente 1,5×');
 assert.deepEqual(ajustesColetivaH10('inexistente','portal'),[]);
 const c=atleta(Array.from({length:4},(_,i)=>partida(i,ficha(6.8))));
 const antes=Object.fromEntries(relacoesImprensaH10(c).map(v=>[v.id,v.relacao]));
 const c1=registrarColetivaH10(c,{ano:2026,tom:'humilde',veiculoId:'canal'});
 const depois=Object.fromEntries(relacoesImprensaH10(c1).map(v=>[v.id,v.relacao]));
 assert.ok(depois.canal>antes.canal&&depois.gazeta>antes.gazeta);
 const c2=registrarColetivaH10(c1,{ano:2026,tom:'agressivo',veiculoId:'canal'});
 assert.equal(c2.imprensaH10.ajustes.filter(a=>a.ano===2026).every(a=>a.tom==='agressivo'),true,'resposta do mesmo ano substitui, não acumula');
 assert.equal(veiculoColetivaH10('X',2027).id,veiculoColetivaH10('X',2027).id);
});
test('H10 coletiva no motor ativo usa veículo H10 e devolve a repercussão; legado não muda',()=>{
 const base=criarJogador({nome:'Coletiva',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'H10-COL'});
 base.clubeNome='Santos';base.museuId='h10-col';
 const card={titulos:[],nota:7,jogos:20,rival:null};
 const ativo={...structuredClone(base),historia2:{versao:1,ativo:true,motorEstatisticas:1}};
 const q=gerarColetiva(ativo,card);
 assert.ok(q.veiculoId&&q.veiculo);
 const r=responderColetiva(ativo,q,q.opcoes[0].id);
 assert.ok(Array.isArray(r.resultado.imprensa));assert.ok(r.c.imprensaH10?.versao===1);
 const ql=gerarColetiva(structuredClone(base),card);
 assert.equal(ql.veiculoId,undefined);
 const rl=responderColetiva(structuredClone(base),ql,ql.opcoes[0].id);
 assert.equal(rl.c.imprensaH10,undefined);assert.equal(rl.resultado.imprensa,undefined);
});
