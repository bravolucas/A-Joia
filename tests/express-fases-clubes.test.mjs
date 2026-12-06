import test from 'node:test';import assert from 'node:assert/strict';
import {fasesClubesExpress,aplicarFasesClubesExpress} from '../src/jogador/express/fasesClubes.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {CLUBES,LIGAS,POSICOES} from '../src/dados/data.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026};
test('fases esportivas são independentes da ordem e preservam força base',()=>{
 const clubes=[{nome:'A',forca:99},{nome:'B',forca:10},{nome:'C',forca:70}];
 const a=fasesClubesExpress({clubes,semente:'2030'});
 assert.deepEqual(a,fasesClubesExpress({clubes:[...clubes].reverse(),semente:'2030'}));
 assert.notDeepEqual(a,fasesClubesExpress({clubes,semente:'2031'}));
 assert.deepEqual(clubes.map(c=>c.forca),[99,10,70]);
 assert.ok(aplicarFasesClubesExpress(clubes,{A:8,B:-8,C:5}).every(c=>c.forca>=10&&c.forca<=99));
});
test('ciclos persistem de uma temporada à outra, sem crescimento ilimitado',()=>{
 const clubes=CLUBES.filter(c=>c.liga==='brasileirao');
 let anterior={},total=0,soma=0;
 for(let ano=0;ano<1000;ano++){
  const a=fasesClubesExpress({clubes,anterior,semente:'auditoria-'+ano});
  for(const v of Object.values(a)){assert.ok(Math.abs(v)<=8);soma+=v;total++;}
  anterior=a;
 }
 assert.ok(Math.abs(soma/total)<.5);
});
test('carreira com fase dinâmica salva a força utilizada e reproduz o ano ao recarregar',()=>{
 const a=criarCarreiraExpress({codigo:'ciclos-v6',nome:'Atleta',nac:'BRA',posicao:'ATA'},cat);
 const d=avancarCarreiraExpress(a,{tipo:'clube',clube:a.ofertas[0].clube},cat);
 assert.equal(d.equilibrioVersao,2);
 const acao={tipo:'simular',treino:'equilibrio'},r=avancarCarreiraExpress(d,acao,cat);
 assert.deepEqual(JSON.parse(JSON.stringify(r)),JSON.parse(JSON.stringify(avancarCarreiraExpress(JSON.parse(JSON.stringify(d)),acao,cat))));
 const t=r.temporadas.at(-1),base=CLUBES.find(c=>c.nome===t.clube).forca;
 assert.ok(Math.abs(t.forcaClube-base)<=8);assert.equal(t.faseClube,r.fasesClubes[t.clube]);
 const legado=avancarCarreiraExpress({...d,equilibrioVersao:1},acao,cat);
 assert.equal(legado.fasesClubes,undefined);assert.equal(legado.temporadas.at(-1).forcaClube,undefined);
});
