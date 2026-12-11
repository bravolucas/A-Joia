import test from 'node:test';
import assert from 'node:assert/strict';
import {compararAuditoriasF8} from '../scripts/comparar-auditorias-f8.mjs';
const fixture=(politica,abaixo11=1)=>({politica,origem:'direta',seed:'A',anos:1,concluido:true,fotografias:[{etapa:'inicio',ano:2026},{etapa:'fechamento',ano:2026,clubeTreinador:'A',porControle:{ia:{abaixo11:0},humano:{abaixo11}}}],acoesGestao:[]});
test('comparador preserva grupos e calcula diferença, incluindo custos e recusas',()=>{
 const a=fixture('sem-acoes'),b=fixture('renovar-vencimentos',0);
 b.acoesGestao=[{aceita:true,custo:20},{aceita:true,custo:30},{aceita:false,motivo:'Teto salarial'}];
 const r=compararAuditoriasF8(a,b);
 assert.equal(r.temporadas[0].humano.delta.abaixo11,-1);
 assert.equal(r.temporadas[0].ia.delta.abaixo11,0);
 assert.equal(r.temporadas[0].humano.delta.abaixo22,null);
 assert.deepEqual(r.renovacoes,{aceitas:2,recusadas:1,custoInicial:50,motivos:{'Teto salarial':1}});
});
test('comparador rejeita auditorias incompletas, sementes distintas ou anos desalinhados',()=>{
 const a=fixture('sem-acoes'),b=fixture('renovar-vencimentos');
 for(const mod of [{concluido:false},{seed:'B'},{fotografias:[]},{fotografias:[{etapa:'fechamento',ano:2027}]}])assert.throws(()=>compararAuditoriasF8(a,{...b,...mod}));
});
