import test from 'node:test';
import assert from 'node:assert/strict';
import {perfilCalibracaoHistoria} from '../src/simulacao/calibracaoHistoria.js';
import {taxasPartidaTecnico,probabilidadesMotorTecnico} from '../src/simulacao/motorPartidaTecnico.js';
test('perfis v2 são restritos e preservam o motor sem perfil',()=>{
 assert.equal(perfilCalibracaoHistoria('brasileirao'),null);
 assert.equal(perfilCalibracaoHistoria('alemanha').versao,2);
 assert.equal(perfilCalibracaoHistoria('espanha').versao,2);
 const a={forca:82},b={forca:65},m=.13;
 assert.deepEqual(taxasPartidaTecnico(a,b,m),{pro:1.28*Math.exp(.025*17+m),contra:1.28*Math.exp(-.025*17-m)});
 assert.deepEqual(taxasPartidaTecnico({...a,calibracaoHistoria:'brasileirao'},b,m),taxasPartidaTecnico(a,b,m));
});
test('incremento de força é contínuo e limitado a 15 pontos',()=>{
 for(const liga of ['alemanha','espanha']){
  const p=perfilCalibracaoHistoria(liga);
  for(const d of [0,5,15,16,20]){
   const a={forca:70+d,calibracaoHistoria:liga},b={forca:70};
   const r=taxasPartidaTecnico(a,b,0);
   const esperado=.025*d+(p.coefForca-.025)*Math.min(15,d);
   assert.ok(Math.abs(r.pro-Math.min(5.5,p.baseGols*Math.exp(esperado)))<1e-10);
   assert.ok(Math.abs(r.contra-Math.max(.16,p.baseGols*Math.exp(-esperado)))<1e-10);
  }
 }
});
test('5400 combinações de força e mando mantêm simetria, limites e probabilidades válidas',()=>{
 let n=0;
 for(const liga of ['alemanha','espanha'])for(let a=10;a<=99;a+=3)for(let b=10;b<=99;b+=3)for(const mando of [-.13,0,.13]){
  const x={forca:a,calibracaoHistoria:liga},y={forca:b};
  const p=probabilidadesMotorTecnico(x,y,mando),q=probabilidadesMotorTecnico(y,x,-mando),t=taxasPartidaTecnico(x,y,mando);
  assert.ok(Object.values(p).every(Number.isFinite));
  assert.ok(Math.abs(p.vitoria+p.empate+p.derrota-1)<1e-10);
  assert.ok(Math.abs(p.vitoria-q.derrota)<1e-10);
  assert.ok(Math.abs(p.empate-q.empate)<1e-10);
  assert.ok(t.pro>=.16&&t.pro<=5.5&&t.contra>=.16&&t.contra<=5.5);
  n++;
 }
 assert.equal(n,5400);
});
