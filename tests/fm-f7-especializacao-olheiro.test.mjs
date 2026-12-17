import test from 'node:test';
import assert from 'node:assert/strict';
import {perfilOlheiroNominalF7,perfilOlheiroVigenteF7,prazoMissaoOlheiroF7} from '../src/treinador/perfilOlheiroF7.js';
import {planejarMissaoScoutingF7,agirScoutingHistoria,estadoScoutingHistoria} from '../src/treinador/scoutingHistoria.js';
import {configurarDelegacaoScoutingHistoria} from '../src/treinador/delegacaoHistoria.js';
const profissional={id:'ex-1',cargo:'olheiro',ultimoClube:'Corinthians',reputacao:62,carreiraJogador:{temporadas:20}};
const ctx={clube:'A',ano:2030};
const c={tecnico:{...ctx,modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',fase:'calendario',gestao:{...ctx,comissao:[{id:'olheiro',profissionalId:'ex-1',ano:2030,salario:1,perfilOlheiroF7:perfilOlheiroNominalF7(profissional)}]}},mundo:{jogadores:[{id:'1',nome:'Alvo',clubeNome:'B',liga:'brasileirao',posicao:'MC',idade:20,ovr:70}]}};
test('F7: perfil nominal usa histórico, não nacionalidade, e é estável',()=>{
 const p=perfilOlheiroNominalF7(profissional);assert.equal(p.regiao,'sul');assert.ok(p.conhecimento>=13&&p.conhecimento<=20);
 assert.deepEqual(perfilOlheiroNominalF7({...profissional,nac:'ENG'}),p);
 assert.equal(perfilOlheiroNominalF7({...profissional,ultimoClube:'desconhecido'}).regiao,null);
 assert.equal(perfilOlheiroNominalF7({...profissional,carreiraJogador:undefined}),null);
 assert.deepEqual(perfilOlheiroVigenteF7(JSON.parse(JSON.stringify(c))),p);
});
test('F7: especialidade regional reduz apenas prazo delegado, sem aumentar orçamento',()=>{
 const d=configurarDelegacaoScoutingHistoria(c,'olheiro',{...ctx,limite:2}),f={prazoJogos:3,delegada:true,limite:1};
 const p=planejarMissaoScoutingF7(d,f);assert.equal(p.prazo.prazo,2);assert.equal(p.custoTotal,1);
 const n=agirScoutingHistoria(d,{...ctx,tipo:'missao-f7',filtros:p.criterios,chaveMissao:p.chave}),s=estadoScoutingHistoria(n);
 assert.equal(s.filaF7[0].restam,2);assert.equal(s.gastos,1);assert.equal(s.gastosDelegados,1);assert.equal(s.relatorios.length,0);
 assert.equal(prazoMissaoOlheiroF7(d,{...f,delegada:false},p.alvos).prazo,3);
 assert.equal(prazoMissaoOlheiroF7(d,f,[...p.alvos,{liga:'inglaterra'}]).prazo,3);
 assert.equal(prazoMissaoOlheiroF7(d,{...f,prazoJogos:1},p.alvos).prazo,1);
 const generico={...d,tecnico:{...d.tecnico,gestao:{...d.tecnico.gestao,comissao:[{id:'olheiro',profissionalId:'ex-1',ano:2030}]}}};
 assert.equal(prazoMissaoOlheiroF7(generico,f,p.alvos).prazo,3);
});
