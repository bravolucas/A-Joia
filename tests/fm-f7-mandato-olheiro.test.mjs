import test from 'node:test';
import assert from 'node:assert/strict';
import {agirScoutingHistoria,planejarMissaoScoutingF7,estadoScoutingHistoria} from '../src/treinador/scoutingHistoria.js';
import {configurarDelegacaoScoutingHistoria,delegacaoScoutingHistoria} from '../src/treinador/delegacaoHistoria.js';
const alvos=[1,2,3,4].map(i=>({id:String(i),nome:'Alvo '+i,clubeNome:'B',liga:'br',posicao:'ATA',idade:20,ovr:70+i}));
const carreira=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',gestao:{clube:'A',ano:2030,comissao:[{id:'olheiro',profissionalId:'p9',ano:2030,salario:1}]}},mundo:{jogadores:alvos}});
const ctx={clube:'A',ano:2030};
const filtros={posicao:'ATA',idadeMax:23,liga:'br',limite:3,delegada:true};
const missao=(c,f=filtros)=>{const p=planejarMissaoScoutingF7(c,f);return p?agirScoutingHistoria(c,{tipo:'missao-f7',clube:'A',ano:2030,filtros:f,chaveMissao:p.chave}):c;};
test('F7: mandato do olheiro respeita o limite próprio e registra o responsável',()=>{
 const c=configurarDelegacaoScoutingHistoria(carreira(),'olheiro',{...ctx,limite:2});
 assert.equal(delegacaoScoutingHistoria(c.tecnico).responsavel,'p9');
 const p=planejarMissaoScoutingF7(c,filtros);
 assert.equal(p.restantes,2);assert.equal(p.alvos.length,2);assert.equal(p.responsavel,'p9');
 const n=missao(c),s=estadoScoutingHistoria(n);
 assert.equal(s.gastos,2);assert.equal(s.gastosDelegados,2);assert.equal(s.missoesF7[0].responsavel,'p9');
 // Limite delegado esgotado: nada é executado, mas o treinador ainda pode agir manualmente.
 assert.equal(planejarMissaoScoutingF7(n,filtros).alvos.length,0);assert.strictEqual(missao(n),n);
 const m=missao(n,{...filtros,delegada:false,limite:1}),sm=estadoScoutingHistoria(m);
 assert.equal(sm.gastos,3);assert.equal(sm.gastosDelegados,2);assert.equal(sm.missoesF7[0].responsavel,'treinador');
 assert.strictEqual(m.mundo,c.mundo);
});
test('F7: mandato revogado, expirado ou sem olheiro vigente não executa',()=>{
 assert.throws(()=>configurarDelegacaoScoutingHistoria(carreira(),'olheiro',{...ctx,limite:7}));
 assert.throws(()=>configurarDelegacaoScoutingHistoria(carreira(),'olheiro',{clube:'A',ano:2029,limite:2}));
 const c=configurarDelegacaoScoutingHistoria(carreira(),'olheiro',{...ctx,limite:2});
 const revogado=configurarDelegacaoScoutingHistoria(c,'manual',ctx);
 assert.equal(planejarMissaoScoutingF7(revogado,filtros),null);
 const semOlheiro={...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,comissao:[]}}};
 assert.equal(planejarMissaoScoutingF7(semOlheiro,filtros),null);
 const outro={...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,comissao:[{id:'olheiro',profissionalId:'p10',ano:2030,salario:1}]}}};
 assert.equal(delegacaoScoutingHistoria(outro.tecnico),null);
 const emJogo={...c,tecnico:{...c.tecnico,partidaManualHistoria:{}}};
 assert.equal(planejarMissaoScoutingF7(emJogo,filtros),null);
});
