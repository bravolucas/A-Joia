import test from 'node:test';
import assert from 'node:assert/strict';
import {ordenarPromocoesMeritoF8,atualizarAcademiasV2} from '../src/treinador/baseFormacaoV2.js';
import {MINIMOS_ELENCO} from '../src/simulacao/profundidadeElenco.js';
const elenco=Object.entries(MINIMOS_ELENCO).flatMap(([posicao,n])=>Array.from({length:n-(posicao==='LE'?1:0)},(_,i)=>({id:posicao+i,posicao,clubeNome:'B',idade:25,ovr:65,contrato:3,salario:10,liga:'brasileirao'})));
const jovem=(id,posicao,ovr,potencial)=>({id,nome:id,posicao,ovr,potencial,idade:19,clubeNome:'B',liga:'brasileirao',daBase:true,contrato:3});
test('F8: prioriza cobertura entre candidatos meritórios sem duplicar posições ou alterar dados',()=>{
 const alto=jovem('alto','GOL',78,88),lateral=jovem('lateral','LE',65,80),versatil={...jovem('versatil','GOL',72,83),posicoesSecundarias:[{posicao:'LE',apto:true}]};
 const aptos=[alto,lateral,versatil],antes=JSON.stringify({aptos,elenco});
 assert.equal(ordenarPromocoesMeritoF8(aptos,elenco)[0].id,'versatil');
 assert.equal(ordenarPromocoesMeritoF8(aptos,[...elenco,lateral])[0].id,'alto');
 assert.equal(JSON.stringify({aptos,elenco}),antes);
});
test('F8: promoção real por mérito mantém orçamento e autonomia do clube humano',()=>{
 const clube={nome:'B',liga:'brasileirao',forca:70};
 const lateral=jovem('lateral','LE',65,80),alto=jovem('alto','GOL',78,88);
 const args={jogadores:elenco,clubes:[clube],academias:{B:{estrutura:65,ultimoAno:2029,candidatos:[alto,lateral],promocoes:[]}},ano:2030,historia:true};
 const bloqueado=atualizarAcademiasV2({...args,promocaoMeritoIA:{caixa:{B:0},tetos:{B:1}}});
 assert.equal(bloqueado.jogadores.length,elenco.length);
 const humano=atualizarAcademiasV2({...args,promocaoMeritoIA:{clubeControlado:'B',caixa:{B:10000},tetos:{B:100000}}});
 assert.equal(humano.jogadores.length,elenco.length);
 const r=atualizarAcademiasV2({...args,promocaoMeritoIA:{caixa:{B:10000},tetos:{B:100000}}});
 assert.equal(r.academias.B.promocoes[0].id,'lateral');
 assert.ok(r.academias.B.promocoes.length<=3);
 assert.equal(new Set(r.jogadores.map(p=>String(p.id))).size,r.jogadores.length);
 assert.ok(!r.academias.B.candidatos.some(p=>p.id==='lateral'));
});
