import test from 'node:test';
import assert from 'node:assert/strict';
import {contratoInicialTecnicoV2,propostaRenovacaoIAV2} from '../src/treinador/contratosIA_V2.js';
test('contratos iniciais têm vencimentos distribuídos e não alteram contratos registrados',()=>{
 const contratos=Array.from({length:400},(_,i)=>contratoInicialTecnicoV2({id:1000+i,clubeNome:'Clube',idade:25,posicao:'ATA'}));
 for(const ano of [1,2,3,4])assert.ok(contratos.filter(x=>x===ano).length>=70);
 assert.equal(contratoInicialTecnicoV2({id:1,contrato:5,clubeNome:'Clube'}),5);
 assert.equal(contratoInicialTecnicoV2({id:1,clubeNome:null}),0);
 assert.equal(contratoInicialTecnicoV2({id:1,clubeNome:'Clube',idade:39,posicao:'ATA'}),1);
});
test('clube acima do teto conserva jogador necessário sem elevar a folha',()=>{
 const p={ovr:75,idade:29,liga:'brasileirao',salario:80};
 const r=propostaRenovacaoIAV2(p,{folha:1500,teto:1000,necessario:true,forca:78});
 assert.ok(r.aceita);assert.ok(r.salario<=p.salario);
 assert.equal(propostaRenovacaoIAV2(p,{folha:1500,teto:1000,necessario:false,titular:true,forca:78}).aceita,false);
});
