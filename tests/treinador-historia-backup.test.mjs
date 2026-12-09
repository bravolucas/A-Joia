import test from 'node:test';import assert from 'node:assert/strict';import {analisarBackupHistoria,validarBackupHistoria} from '../src/simulacao/validarBackupHistoria.js';
const base={etapa:'tecnico',c:{nome:'Teste',codigo:'BACKUP-1',tecnico:{modalidade:'historia',motorTecnicoVersao:2,origem:'treinador-independente',ano:2026,anoInicio:2026,fase:'pretemporada',temporadas:[]}}};
test('classifica origem, preserva todos os campos e rejeita incompatibilidade',()=>{
 const texto=JSON.stringify(base),r=analisarBackupHistoria(texto);assert.deepEqual(r.valor,base);assert.equal(r.resumo.chave,'ajoia_treinador_v1');
 const c=structuredClone(base);c.c.tecnico.origem='historia-jogador';assert.equal(validarBackupHistoria(c).chave,'ajoia_rapido_v1');
 for(const x of [{arquivoMundo:1},{...base,etapa:'criacao'}, {...base,c:{...base.c,tecnico:{...base.c.tecnico,motorTecnicoVersao:1}}},{...base,c:{...base.c,tecnico:{...base.c.tecnico,fase:'calendario'}}},{...base,c:{...base.c,universo:{arquivoSeparado:'slot::universo'}}}])assert.throws(()=>validarBackupHistoria(x));
 assert.throws(()=>analisarBackupHistoria('{'));
 assert.throws(()=>analisarBackupHistoria(texto.slice(0,-1)+',"__proto__":{}}'));
});
