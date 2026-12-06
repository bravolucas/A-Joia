import test from 'node:test';
import assert from 'node:assert/strict';
import {evoluirExpress} from '../src/jogador/express/atleta.js';
const criar=(codigo,posicao,idade=29)=>({codigo,nome:'Veterano',posicao,idade,ovr:95,potencial:95,pico:95,forma:0,moral:65});
function passo(perfil,treino='equilibrio',lesao=false){return evoluirExpress({perfil,jogos:35,nota:7,treino,lesao,semente:perfil.codigo+'|'+perfil.idade});}
function carreira(codigo,posicao,treino){let p=criar(codigo,posicao);while(p.idade<40){const antes=p;p=passo(p,treino);assert.equal(p.idade,antes.idade+1);assert.ok(p.ovr>=40&&p.ovr<=95);assert.equal(p.pico,95);if(antes.idade>(posicao==='GOL'?32:posicao==='ZAG'?30:28))assert.ok(p.ovr<=antes.ovr);}return p.ovr;}
test('longevidade varia entre atletas, sem mutar nem quebrar saves antigos',()=>{
 const valores=Array.from({length:64},(_,i)=>carreira('veterano-'+i,'ATA','equilibrio'));
 assert.ok(new Set(valores).size>=4);
 const p=criar('legado','ATA',35),original=JSON.stringify(p);
 assert.deepEqual(passo(p),passo(JSON.parse(original)));
 assert.equal(JSON.stringify(p),original);
});
test('preservação física ajuda e goleiros envelhecem mais lentamente no conjunto',()=>{
 let ataques=0,goleiros=0;
 for(let i=0;i<64;i++){
 const codigo='idade-'+i,a=carreira(codigo,'ATA','equilibrio'),b=carreira(codigo,'ATA','preservar');
 assert.ok(b>=a);ataques+=a;goleiros+=carreira(codigo,'GOL','equilibrio');
 }
 assert.ok(goleiros>ataques);
});
test('lesão não melhora evolução de veterano',()=>{
 for(let i=0;i<64;i++){const p=criar('lesao-'+i,'ATA',35);assert.ok(passo(p,'equilibrio',true).ovr<=passo(p).ovr);}
});
