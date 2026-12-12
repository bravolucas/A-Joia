import test from 'node:test';
import assert from 'node:assert/strict';
import {pendenciasPortalF10} from '../src/treinador/portalCarreiraF10.js';
import {relatorioCandidaturasF11} from '../src/treinador/relatorioCandidaturasF11.js';
import {diagnosticoSelecaoF12} from '../src/treinador/diagnosticoSelecaoF12.js';
const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,fase:'pretemporada'};
test('F10: pendências refletem fase e vínculo vigentes, sem ações ou duplicação de save',()=>{
 const a={...t,gestao:{clube:'A',ano:2030,ofertas:{ano:2030,itens:[{status:'pendente'},{status:'recusada'}]},elenco:[{contrato:1},{contrato:2}]}};
 const antes=JSON.stringify(a);assert.deepEqual(pendenciasPortalF10(a).map(x=>x.id),['pretemporada','ofertas','contratos']);
 assert.deepEqual(pendenciasPortalF10({...a,desempregado:true}).map(x=>x.id),['projeto']);
 assert.deepEqual(pendenciasPortalF10({...a,ano:2031}).map(x=>x.id),['pretemporada']);
 assert.deepEqual(pendenciasPortalF10({...a,modalidade:'express'}),[]);assert.equal(JSON.stringify(a),antes);
});
test('F11: histórico deduplica e distingue interesse de contratação',()=>{
 const a={...t,candidaturasTecnico:[{ano:2030,clube:'B',aceito:true},{ano:2030,clube:'B',aceito:true},{ano:2030,clube:'C',aceito:false},{ano:2029,clube:'B',aceito:false}]};
 const r=relatorioCandidaturasF11(a);assert.equal(r.total,3);assert.equal(r.aceitas,1);assert.equal(r.recusadas,2);assert.equal(r.anoAtual,2);assert.equal(r.taxaInteresse,1/3);
 assert.equal(relatorioCandidaturasF11(t).taxaInteresse,null);assert.equal(relatorioCandidaturasF11({...t,modalidade:'express'}),null);
});
test('F12: identifica divergências, duplicação e dados provisórios sem alterar convocação',()=>{
 const p={id:1,nac:'BRA',posicao:'GOL',clubeNome:'Santos'},q={id:2,nac:'BRA',posicao:'ATA',clubeNome:'Santos'},r={id:3,nac:'BRA',posicao:'MC',clubeNome:'Santos'};
 const c={tecnico:{...t,tipoEquipe:'selecao',selecao:'BRA',selecoesV2:{selecoes:{BRA:{ano:2030,convocados:[p,p,q,r]}}}},mundo:{jogadores:[{...p,nacOrigem:'provisoria'},{...q,nac:'ARG'}]}};
 const antes=JSON.stringify(c),d=diagnosticoSelecaoF12(c);
 assert.equal(d.total,3);assert.equal(d.contagem.GOL,1);assert.equal(d.goleirosInsuficientes,true);assert.equal(d.aptos.GOL,1);assert.equal(d.totalAptos,1);
 assert.deepEqual(d.alertas.map(x=>x.tipo),['nacionalidade-provisoria','duplicado','nacionalidade-divergente','cadastro-ausente']);
 assert.equal(JSON.stringify(c),antes);
});
