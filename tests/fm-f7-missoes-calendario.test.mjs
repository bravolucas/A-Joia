import test from 'node:test';
import assert from 'node:assert/strict';
import {agirScoutingHistoria,planejarMissaoScoutingF7,estadoScoutingHistoria,avancarMissoesScoutingF7} from '../src/treinador/scoutingHistoria.js';
import {registrarAcompanhamentoMensalF2} from '../src/treinador/acompanhamentoMensalF2.js';
import {configurarDelegacaoScoutingHistoria,podeOperarComissaoHistoria} from '../src/treinador/delegacaoHistoria.js';
import * as T from '../src/treinador/tecnico.js';
import {criarJogador} from '../src/jogador/rapido.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',gestao:{clube:'A',ano:2030,comissao:[{id:'olheiro',profissionalId:'p9',ano:2030,salario:1}]}},mundo:{jogadores:[1,2,3].map(i=>({id:String(i),nome:'Alvo '+i,clubeNome:'B',posicao:'ATA',idade:20,ovr:65+i,liga:'br'}))}};
const ctx={clube:'A',ano:2030},f={posicao:'ATA',idadeMax:23,limite:2,prazoJogos:2};
function autorizar(c,filtros=f){const p=planejarMissaoScoutingF7(c,filtros);return agirScoutingHistoria(c,{...ctx,tipo:'missao-f7',filtros:p.criterios,chaveMissao:p.chave});}
function jogo(c,id,extra={}){const j={...ctx,partidaId:id,data:1.2,casa:'A',fora:'B',golsCasa:1,golsFora:0,escalacao:{clube:'A'},...extra};return avancarMissoesScoutingF7(c,{...c,tecnico:registrarAcompanhamentoMensalF2(c.tecnico,j)},j);}
test('F7 reserva, não revela relatório até prazo, não duplica e sobrevive reload',()=>{
 const a=autorizar(c),s=estadoScoutingHistoria(a);assert.equal(s.gastos,2);assert.equal(s.relatorios.length,0);assert.equal(s.filaF7[0].restam,2);assert.strictEqual(a.mundo,c.mundo);
 assert.strictEqual(agirScoutingHistoria(a,{...ctx,tipo:'relatorio',id:s.filaF7[0].alvos[0].id}),a);
 assert.equal(planejarMissaoScoutingF7(a,f).alvos.length,1);
 const b=jogo(a,'1');assert.equal(estadoScoutingHistoria(b).filaF7[0].restam,1);
 const dup=jogo(b,'1');assert.deepEqual(estadoScoutingHistoria(dup),estadoScoutingHistoria(b));
 const n=jogo(JSON.parse(JSON.stringify(b)),'2'),r=estadoScoutingHistoria(n);assert.equal(r.gastos,2);assert.equal(r.relatorios.length,2);assert.equal(r.filaF7,undefined);assert.equal(r.missoesF7[0].custo,2);
});
test('F7 cancelamento libera reserva, alvo transferido não é substituído',()=>{
 const a=autorizar(c),s=estadoScoutingHistoria(a),cancelado=agirScoutingHistoria(a,{...ctx,tipo:'cancelar-missao-f7',chaveMissao:s.filaF7[0].chave});assert.equal(estadoScoutingHistoria(cancelado).gastos,0);assert.equal(estadoScoutingHistoria(cancelado).filaF7,undefined);
 const id=s.filaF7[0].alvos[0].id,b={...a,mundo:{jogadores:a.mundo.jogadores.map(p=>p.id===id?{...p,clubeNome:'C'}:p)}};
 const n=jogo(jogo(b,'1'),'2'),r=estadoScoutingHistoria(n);assert.equal(r.gastos,1);assert.equal(r.relatorios.length,1);assert.equal(r.missoesF7[0].devolvidos,1);
});
test('F7 revogação cancela missão delegada e restitui créditos compartilhados',()=>{
 const d=configurarDelegacaoScoutingHistoria(c,'olheiro',{...ctx,limite:2}),a=autorizar(d,{...f,delegada:true});assert.equal(estadoScoutingHistoria(a).gastosDelegados,2);
 const rev=configurarDelegacaoScoutingHistoria(a,'manual',ctx),n=jogo(rev,'1'),s=estadoScoutingHistoria(n);
 assert.equal(s.gastos,0);assert.equal(s.gastosDelegados??0,0);assert.equal(s.filaF7,undefined);assert.equal(s.relatorios.length,0);
});

test('F7 comissão: marco futuro de liga permite operação, decisão atual ou confronto em andamento não',()=>{
 const t={...c.tecnico,temporadaPausada:{tipo:'calendario',indice:0,calendario:[{nome:'B'}],datas:[8.2]},copasEmJogo:{calendarioVersao:1,clube:'A',ano:2030,indice:-1,dataAtual:12.05,pausa:{tipo:'liga',id:'fim',data:12.05},campeonatos:[]}};
 assert.equal(podeOperarComissaoHistoria(t),true);
 const n=autorizar({...c,tecnico:t});assert.equal(estadoScoutingHistoria(n).filaF7.length,1);
 for(const x of [
 {...t,temporadaPausada:{...t.temporadaPausada,datas:[12.05]}},
 {...t,temporadaPausada:{...t.temporadaPausada,datas:[]}},
 {...t,copasEmJogo:{...t.copasEmJogo,pausa:{...t.copasEmJogo.pausa,tipo:'externo'}}},
 {...t,copasEmJogo:{...t.copasEmJogo,campeonatos:[{pernaIda:{}}]}},
 {...t,partidaManualHistoria:{}},{...t,resultadoLigaPendente:{}}
 ]){assert.equal(podeOperarComissaoHistoria(x),false);assert.equal(planejarMissaoScoutingF7({...c,tecnico:x},f),null);}
});
test('F7 missão real: fechamento canônico de partida entrega relatórios reservados', {timeout:180000},()=>{
 const rng=geradorTecnico('F7-MISSAO-REAL');
 const base=criarJogador({nome:'Auditoria F7',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'F7-MISSAO-REAL'});
 let a=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 a={...a,tecnico:{...a.tecnico,motorTecnicoVersao:2}};
 const o=a.tecnico.opcoesInicio?.[0];if(o)a=T.iniciarNoClubeIdolo(a,o.clube);a=T.prepararElencoTecnico(a);
 const {ano,clube}=a.tecnico,plano=planejarMissaoScoutingF7(a,{idadeMax:23,limite:2,prazoJogos:3});
 assert.ok(plano?.alvos.length===2);
 a=agirScoutingHistoria(a,{tipo:'missao-f7',ano,clube,filtros:plano.criterios,chaveMissao:plano.chave});
 assert.equal(estadoScoutingHistoria(a).filaF7[0].restam,3);
 a=T.iniciarCalendarioTecnico(a,null,rng);assert.equal(a.tecnico.fase,'calendario');
 let concluida=null,passos=0;
 for(;passos<40&&T.proximoCompromissoTecnico(a.tecnico);passos++){
  a=T.avancarCalendarioTecnico(a,{modo:'pular'},rng);
  if(passos===1)a=JSON.parse(JSON.stringify(a));
  concluida=estadoScoutingHistoria(a)?.missoesF7?.find(m=>m.chave===plano.chave);
  if(concluida)break;
 }
 assert.ok(concluida,'missão precisa terminar no calendário real');assert.equal(concluida.custo,2);assert.equal(concluida.devolvidos,0);
 const s=estadoScoutingHistoria(a);assert.equal(s.relatorios.length,2);assert.equal(s.gastos,2);assert.ok(!s.filaF7?.length);
 assert.ok(concluida.ids.every(id=>plano.alvos.some(p=>p.id===id)));assert.equal(a.tecnico.ano,ano);
});
