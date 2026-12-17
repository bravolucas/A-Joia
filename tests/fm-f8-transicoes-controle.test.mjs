import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticarTransicoesF8} from './helpers/diagnosticar-transicoes-f8.mjs';
const clube=(clube,controlado,profissionais)=>({clube,controlado,profissionais,baseApta:10,margem:40});
const foto=(etapa,ano,clubes,rastreio=[])=>({etapa,ano,clubes,rastreio});
test('separa carência herdada, pré-temporada e recuperação da IA',()=>{
 const r={concluido:true,fotografias:[foto('fechamento',2028,[clube('A',true,4),clube('B',false,22)],[{de:'A',causa:'fim-contrato'},{de:'A',causa:'fim-contrato-recontratacao-livre'},{de:'B',causa:'transferencia'}]),foto('pretemporada',2029,[clube('A',false,4),clube('B',true,22)]),foto('fechamento',2029,[clube('A',false,12),clube('B',true,20)])]};
 const antes=JSON.stringify(r),d=diagnosticarTransicoesF8(r);
 assert.equal(d.total,1);assert.equal(d.criticosHerdados,1);assert.equal(d.criticosPre,1);assert.equal(d.recuperados,1);assert.equal(d.eventos[0].profissionaisFim,12);
 assert.deepEqual(d.eventos[0].causasSaidasFechamentoAnterior,{'fim-contrato':1,'fim-contrato-recontratacao-livre':1});assert.equal(JSON.stringify(r),antes);
});
test('não inventa troca de controle, recuperação ou anos faltantes',()=>{
 const r={fotografias:[foto('fechamento',2028,[clube('A',true,20)]),foto('pretemporada',2029,[clube('A',true,10)]),foto('fechamento',2029,[clube('A',true,8)]),foto('pretemporada',2030,[clube('A',false,8)]),foto('fechamento',2030,[clube('A',true,20)]),foto('pretemporada',2032,[clube('A',false,5)])]};
 const d=diagnosticarTransicoesF8(r);assert.equal(d.total,1);assert.equal(d.recuperados,0);assert.equal(d.semDesfecho,1);
 assert.equal(d.concluido,false);assert.equal(d.eventos[0].profissionaisFim,null);
 assert.equal(diagnosticarTransicoesF8({fotografias:[foto('fechamento',2028,[clube('A',true,8)]),foto('pretemporada',2029,[])]}).lacunas.length,1);
});
