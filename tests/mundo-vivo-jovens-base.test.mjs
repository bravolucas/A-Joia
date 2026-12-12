import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarMundoVivo,historicoAtleta} from '../src/simulacao/mundoVivo.js';
import {atletasEstatisticasPainel} from '../src/treinador/painelTecnico.js';

// Decisão de 12/12/2026: jovem da academia que jogou como profissional fica no
// arquivo, mesmo convocado temporariamente ou de volta à base depois.
const jovem=(id,ano,extra={})=>({id,nome:`Jovem ${id}`,posicao:'MEI',nac:'BRA',clubeNome:'Santos',jogos:4,gols:1,assist:2,
 historicoTemporadas:[[1,ano,'Santos','Série A',17,60,61,4,1,2,6.5]],titulosConquistados:[],...extra});

test('jovem da base que jogou como profissional entra no arquivo e não duplica',()=>{
 const c={codigo:'base-arquivo',mundo:{jogadores:[{id:1,nome:'Titular',posicao:'ATA',clubeNome:'Santos',jogos:30,gols:10,carreira:{}}],
  academiasV2:{Santos:{candidatos:[jovem('base-v2:Santos:2030:1',2030),{...jovem('base-v2:Santos:2030:2',2030),jogos:0,historicoTemporadas:[]}]}},
  historicoBaseTemporariaHistoria:{'base-v2:Santos:2029:3':jovem('base-v2:Santos:2029:3',2030,{jogos:2,gols:0,assist:0})}}};
 const a={ano:2030,clube:'Santos',torneios:[]};
 registrarMundoVivo(c,a,{antesMundo:structuredClone(c.mundo)});
 const u=c.universo||c.tecnico?.universo;
 const reg=u.atletas['base-v2:Santos:2030:1'];
 assert.ok(reg,'convocado da academia registrado');
 assert.equal(reg.historico.length,1);
 const linha=historicoAtleta(reg)[0];
 assert.equal(linha.ano,2030);assert.equal(linha.clube,'Santos');assert.equal(linha.jogos,4);assert.equal(linha.gols,1);
 assert.ok(u.atletas['base-v2:Santos:2029:3'],'dispensado com jogos também fica registrado');
 assert.equal(u.atletas['base-v2:Santos:2030:2'],undefined,'quem não jogou não entra');
 const painel=atletasEstatisticasPainel({...c,tecnico:{clube:'Santos',universo:u}},2030);
 assert.equal(painel.find(p=>p.id==='base-v2:Santos:2030:1')?.base,true,'aparece nas estatísticas do treinador com selo de base');
 assert.equal(painel.find(p=>p.id==='1')?.base??painel.find(p=>p.id===1)?.base,undefined);
 registrarMundoVivo(c,a,{antesMundo:structuredClone(c.mundo)});
 assert.equal((c.universo||c.tecnico?.universo).atletas['base-v2:Santos:2030:1'].historico.length,1);
});
