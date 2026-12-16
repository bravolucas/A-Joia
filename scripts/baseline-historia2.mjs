// H1.2 — baseline de motor (Node, não navegador/IndexedDB).
// Executar: node scripts/baseline-historia2.mjs
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {mkdirSync,writeFileSync} from 'node:fs';
import {criarJogador,jogarTemporada,fecharTemporada,ovrDe} from '../src/jogador/rapido.js';
import {habilitarHistoria2} from '../src/jogador/historia2/contratos.js';
import {projetarCentralHistoria2} from '../src/jogador/historia2/central.js';
import {SAVE_HISTORIA} from '../src/simulacao/chavesCarreira.js';

const casos=[['H2BASEGOL','GOL'],['H2BASEATA','ATA']];
const resultados=[];
for(const [codigo,posicao] of casos){
 const inicio=performance.now();
 const c=criarJogador({nome:'Baseline '+posicao,nac:'BRA',posicao,personalidade:'equilibrado',origem:'base',pe:'destro',numero:posicao==='GOL'?1:9,ritmo:'intenso',codigo});
 const envelope={v:1,etapa:'evento',c};
 assert.equal(habilitarHistoria2(envelope,SAVE_HISTORIA),envelope);
 assert.equal(projetarCentralHistoria2(envelope,SAVE_HISTORIA),null);
 const inicial={ano:c.ano,idade:c.idade,ovr:ovrDe(c)};
 const {c:simulado,card}=jogarTemporada(c);
 const fechado=fecharTemporada(simulado,card);
 assert.equal(fechado.c.ano,inicial.ano+1);
 assert.equal(fechado.c.temporadas.length,1);
 const serial=JSON.stringify(fechado.c),reaberto=JSON.parse(serial);
 const duplicado=fecharTemporada(reaberto,fechado.card);
 assert.equal(duplicado.c,reaberto);
 assert.equal(duplicado.c.temporadas.length,1);
 resultados.push({codigo,posicao,inicial,final:{ano:reaberto.ano,idade:reaberto.idade,ovr:ovrDe(reaberto),totais:reaberto.totais,titulos:reaberto.titulos},bytesJson:Buffer.byteLength(serial),duracaoMs:Math.round(performance.now()-inicio),fechamentoRepetido:'idempotente'});
}
const relatorio={escopo:'motor Node; 2 carreiras x 1 temporada; sem browser, armazenamento real ou aposentadoria',sha:process.env.GITHUB_SHA||null,resultados};
mkdirSync('resultados-auditoria',{recursive:true});
writeFileSync('resultados-auditoria/baseline-historia2.json',JSON.stringify(relatorio,null,2));
console.log(JSON.stringify(relatorio,null,2));
