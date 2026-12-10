import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJovemBaseV2} from '../src/treinador/baseFormacaoV2.js';
const media=(clube)=>{let s=0;for(let i=0;i<3000;i++)s+=criarJovemBaseV2(clube,2030,'ATA','f13-'+i,'base',{historia:true,estrutura:60}).potencial;return s/3000;};
test('F13.1: no História, o alcance institucional desloca o potencial da base de forma limitada',()=>{
 const grande=media({nome:'G',liga:'brasileirao',forcaInstitucional:93}),medio=media({nome:'M',liga:'brasileirao',forcaInstitucional:68}),pequeno=media({nome:'P',liga:'brasileirao',forcaInstitucional:50});
 assert.ok(grande>medio&&medio>pequeno);
 assert.ok(grande-medio<=5.01&&medio-pequeno<=3.01,'deslocamento limitado a +5/−3');
 // Mesma semente e mesma estrutura: só o alcance institucional muda.
 const a=criarJovemBaseV2({nome:'G',liga:'brasileirao',forcaInstitucional:93},2030,'ATA','x','base',{historia:true,estrutura:60});
 const b=criarJovemBaseV2({nome:'G',liga:'brasileirao',forcaInstitucional:68},2030,'ATA','x','base',{historia:true,estrutura:60});
 assert.equal(a.potencial-b.potencial,5);
});
