import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarAjusteSalarialHistoria,despesaSalarialAnualHistoria} from '../src/treinador/ajustesSalariaisHistoria.js';
import {prepararFinancasClubesV2,finalizarFinancasClubesV2} from '../src/treinador/financasClubesV2.js';
const p={id:1,nome:'Atleta',clubeNome:'A',ovr:70,idade:22,liga:'brasileirao',posicao:'ATA',salario:20,contrato:3};
const ano=2030;
const base={temporada:0,jogadores:[p]};
function operar(antes,atleta,diaFiscal){const depois={...antes,jogadores:[atleta]};return {...depois,ajustesSalariaisHistoria:registrarAjusteSalarialHistoria(antes,depois,{ano,diaFiscal})};}
test('transferência na metade da edição divide custo anual sem débito duplo',()=>{
 const r=operar(base,{...p,clubeNome:'B'},168);
 assert.equal(despesaSalarialAnualHistoria(r,ano).get('A'),120);
 assert.equal(despesaSalarialAnualHistoria(r,ano).get('B'),120);
 const clubes=['A','B'].map(nome=>({nome,forca:70,liga:'brasileirao'})),fin=prepararFinancasClubesV2({mundo:r,clubes,ano});
 assert.equal(fin.balancos.A.salariosJogadores,120);assert.equal(fin.balancos.B.salariosJogadores,120);
 assert.equal(finalizarFinancasClubesV2(r,fin,r.jogadores).ajustesSalariaisHistoria,null);
 assert.equal(base.ajustesSalariaisHistoria,undefined);
});
test('empréstimo parcial e renovação posterior conservam despesas dos períodos',()=>{
 const a=operar(base,{...p,clubeNome:'B',emprestimo:{dono:'A',historiaV1:true,percentual:50}},84);
 const b=operar(a,{...a.jogadores[0],salario:40},168);
 const custos=despesaSalarialAnualHistoria(b,ano);
 assert.equal(custos.get('A'),210);assert.equal(custos.get('B'),150);
 assert.deepEqual([...despesaSalarialAnualHistoria(JSON.parse(JSON.stringify(b)),ano)],[...custos]);
 assert.throws(()=>operar(b,p,167));assert.throws(()=>despesaSalarialAnualHistoria(b,2031));
});
test('arredondamento global conservado em todas as datas de transferência',()=>{
 for(let dia=0;dia<=336;dia++){const a={...base,jogadores:[{...p,salario:21}]};const r=operar(a,{...a.jogadores[0],clubeNome:'B'},dia);const c=despesaSalarialAnualHistoria(r,ano);assert.equal([...c.values()].reduce((x,y)=>x+y,0),252);assert.ok([...c.values()].every(x=>x>=0));}
});
