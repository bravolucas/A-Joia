import test from 'node:test';import assert from 'node:assert/strict';
import {criarJogador,jogarTemporada,fecharTemporada} from '../src/jogador/rapido.js';
import {candidatoPontoHistoria,atualizarPontoHistoria,ORIGEM_PONTO_ATLETA} from '../src/simulacao/pontoRecuperacaoHistoria.js';
import {validarBackupHistoria,analisarBackupHistoria} from '../src/simulacao/validarBackupHistoria.js';
// H1: o atleta da História usa uma temporada REAL do motor, não um save fabricado.
let fechado;
test.before(()=>{
 const c=criarJogador({nome:'Ponto Atleta',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',ritmo:'normal',codigo:'PONTO-ATLETA-1',pe:'destro',numero:9});
 const r=jogarTemporada(c,{});const f=fecharTemporada(r.c,r.card);
 fechado={v:1,etapa:'fechamento',c:f.c,card:f.card,ultimo:f.card,auto:false};
});
const H='ajoia_rapido_v1';
test('ponto do atleta só no encerramento arquivado',()=>{
 const p=candidatoPontoHistoria(H,fechado);
 assert.equal(p.origem,ORIGEM_PONTO_ATLETA);assert.equal(p.ano,fechado.card.ano);assert.equal(p.anoCarreira,fechado.c.ano);
 assert.equal(atualizarPontoHistoria(null,p),true);assert.equal(atualizarPontoHistoria(p,p),false);
 assert.ok(candidatoPontoHistoria(H,{...fechado,etapa:'evento'}));
 // Meio de temporada, card de outro ano, outro slot ou arquivo sem o ano: sem ponto.
 for(const v of [{...fechado,etapa:'momento'},{...fechado,etapa:'calendario'},{...fechado,etapa:'evento',card:{ano:fechado.c.ano}},
  {...fechado,resultadoLiga:{}},{...fechado,c:{...fechado.c,universo:{...fechado.c.universo,anos:[]}}},
  {...fechado,c:{...fechado.c,ano:fechado.card.ano}}])assert.equal(candidatoPontoHistoria(H,v),null);
 assert.equal(candidatoPontoHistoria('ajoia_treinador_v1',fechado),null);
 assert.equal(candidatoPontoHistoria('ajoia_express_anual_v1',fechado),null);
});
test('backup do atleta volta para o slot da História',()=>{
 const {valor,resumo}=analisarBackupHistoria(JSON.stringify(fechado));
 assert.equal(resumo.chave,H);assert.equal(resumo.origem,ORIGEM_PONTO_ATLETA);assert.equal(resumo.temporadas,1);
 assert.deepEqual(valor.c.temporadas.map(t=>t.ano),fechado.c.temporadas.map(t=>t.ano));
});
test('backup do atleta rejeita meio de temporada e referências externas',()=>{
 const meio=structuredClone(fechado);meio.etapa='momento';
 assert.throws(()=>validarBackupHistoria(meio),/encerramento/);
 const externo=structuredClone(fechado);externo.c.universo={arquivoSeparado:'ajoia_rapido_v1::c.universo'};
 assert.throws(()=>validarBackupHistoria(externo));
 const versao=structuredClone(fechado);versao.v=2;assert.throws(()=>validarBackupHistoria(versao),/Versão/);
 const ordem=structuredClone(fechado);ordem.c.temporadas=[...ordem.c.temporadas,{...ordem.c.temporadas[0]}];assert.throws(()=>validarBackupHistoria(ordem),/temporadas/);
});
