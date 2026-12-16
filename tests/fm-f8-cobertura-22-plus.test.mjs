import test from 'node:test';
import assert from 'node:assert/strict';
import {ordenarPromocoesMeritoF8,atualizarAcademiasV2} from '../src/treinador/baseFormacaoV2.js';
import {MINIMOS_ELENCO,diagnosticarElenco} from '../src/simulacao/profundidadeElenco.js';

const clube={nome:'A',liga:'brasileirao',forca:70};
const adulto=(posicao,i)=>({id:'prof-'+posicao+'-'+i,clubeNome:'A',posicao,idade:26,ovr:67,contrato:3,salario:100,liga:'brasileirao'});
const jovem=(id,posicao,ovr,potencial)=>({id,nome:id,clubeNome:'A',posicao,idade:19,ovr,potencial,contrato:3,liga:'brasileirao'});
const elenco=Object.entries(MINIMOS_ELENCO).flatMap(([pos,n])=>Array.from({length:n-(pos==='LE'?1:0)},(_,i)=>adulto(pos,i)));
const extra=adulto('GOL','extra');
const alto=jovem('estrela','ATA',78,88),lateral=jovem('lateral','LE',64,80);

test('F8: elenco com 22 atletas mas carência LE prioriza lateral elegível',()=>{
 const base=[...elenco,extra];
 const antes=JSON.stringify({base,alto,lateral});
 assert.equal(base.length,22);assert.equal(diagnosticarElenco(base,{contarSecundarias:true}).faltantes.LE,1);
 assert.equal(ordenarPromocoesMeritoF8([alto,lateral],base)[0].id,'lateral');
 assert.equal(JSON.stringify({base,alto,lateral}),antes);
});
test('F8: com 23 atletas, carência ainda prioriza cobertura; sem carência prevalece mérito',()=>{
 const elenco23=[...elenco,extra,adulto('GOL','extra2')];
 assert.equal(elenco23.length,23);
 assert.equal(ordenarPromocoesMeritoF8([alto,lateral],elenco23)[0].id,'lateral');
 const completo=[...elenco,lateral,extra];
 assert.equal(diagnosticarElenco(completo,{contarSecundarias:true}).totalFaltante,0);
 assert.equal(ordenarPromocoesMeritoF8([alto,lateral],completo)[0].id,'estrela');
});
test('F8: academia aplica nova prioridade sem criar quarto promovido ou ultrapassar orçamento',()=>{
 const base=[...elenco,extra],r=atualizarAcademiasV2({
  jogadores:base,clubes:[clube],ano:2030,historia:true,
  academias:{A:{ultimoAno:2029,estrutura:70,sequencia:0,candidatos:[alto,lateral],promocoes:[]}},
  promocaoMeritoIA:{caixa:{A:10000},tetos:{A:100000},clubeControlado:null}
 });
 assert.equal(r.academias.A.promocoes[0].id,'lateral');
 assert.ok(r.academias.A.promocoes.length<=3);
 assert.equal(new Set(r.jogadores.map(x=>String(x.id))).size,r.jogadores.length);
});
