import test from 'node:test';
import assert from 'node:assert/strict';
import {geradorPenalti,ZONAS_PENALTI,resolverCobranca,iniciarDisputa,avancarDisputa} from '../src/competicoes/disputaPenaltis.js';
import {centroZonaPenalti,visualCobrancaPenalti} from '../src/treinador/trajetoriaPenalti.js';
test('seis alvos x seis mergulhos x três resultados: a defesa nunca redireciona a bola',()=>{
 for(const alvo of ZONAS_PENALTI)for(const mergulho of ZONAS_PENALTI)for(const resultado of ['gol','defesa','fora']){
  const b={alvo,mergulho,resultado},antes=JSON.stringify(b),v=visualCobrancaPenalti(b),[x,y]=v.destino;
  assert.equal(JSON.stringify(b),antes);
  if(resultado==='fora')assert.ok(x<44.8||x>595.2||y<46.08||y>236.16);
  else assert.deepEqual(v.destino,centroZonaPenalti(alvo));
  assert.equal(v.movimento,resultado==='defesa'?alvo:mergulho);
 }
});
test('centros pertencem às seis regiões clicáveis, com orientação da tela',()=>{
 const centros=ZONAS_PENALTI.map(centroZonaPenalti);
 assert.equal(new Set(centros.map(x=>x.join(','))).size,6);
 for(let i=0;i<6;i++){
  const [x,y]=centros[i];assert.equal(Math.floor((x-44.8)/(550.4/3)),i%3);assert.equal(Math.floor((y-46.08)/(190.08/2)),Math.floor(i/3));
 }
});
test('a escolha do usuário permanece no save e não modifica placar nem sorteio',()=>{
 for(const alvo of ZONAS_PENALTI){
  const p=avancarDisputa(iniciarDisputa({seed:'trajetoria-'+alvo,usuario:'A',adversario:'B',ordem:1}));
  const f=avancarDisputa(p,alvo),b=f.batidas.find(x=>x.proprio);assert.equal(b.alvo,alvo);
  const antes=JSON.stringify(f);visualCobrancaPenalti(b);assert.equal(JSON.stringify(f),antes);
 }
});

test('regra de duas escolhas: seis defesas exatas e trinta gols, sem segundo sorteio',()=>{
 let gols=0,defesas=0;
 for(const alvo of ZONAS_PENALTI)for(let i=0;i<6;i++){
  let chamadas=0;
  const b=resolverCobranca({alvo,forca:20,goleiro:99,pressao:true,rng:()=>{chamadas++;return (i+.5)/6;}});
  assert.equal(chamadas,1);assert.equal(b.alvo,alvo);assert.equal(b.mergulho,ZONAS_PENALTI[i]);
  assert.equal(b.resultado,alvo===b.mergulho?'defesa':'gol');
  if(b.resultado==='gol')gols++;else defesas++;
 }
 assert.equal(gols,30);assert.equal(defesas,6);
});
test('novas séries respeitam a igualdade das zonas em todas as cobranças, inclusive IA',()=>{
 for(let i=0;i<100;i++){
  const p=avancarDisputa(iniciarDisputa({seed:'regra-'+i,usuario:'A',adversario:'B',ordem:1}));
  const f=avancarDisputa(p,ZONAS_PENALTI[i%6]);
  assert.equal(f.status,'concluida');
  for(const b of f.batidas)assert.equal(b.resultado,b.alvo===b.mergulho?'defesa':'gol');
 }
});
test('resultados históricos concluídos não são recalculados, inclusive cobranças para fora',()=>{
 const p={status:'concluida',batidas:[{alvo:'meio_cima',mergulho:'direita_baixo',resultado:'fora'}]};
 assert.equal(avancarDisputa(p,'meio_cima'),p);
});

test('sorteios locais reproduzíveis sem correlação excessiva entre cobranças consecutivas',()=>{
 const contagem=Array(6).fill(0);
 let anteriorDefesa=0,posteriorDefesa=0,anteriorGol=0,posteriorGol=0;
 for(let i=0;i<1000;i++){
  let anterior=null;
  for(let j=0;j<20;j++){
   const seed='auditoria-final-'+i,ra=geradorPenalti(seed+'|alvo|'+j),rg=geradorPenalti(seed+'|cobranca|'+j);
   const alvo=ZONAS_PENALTI[Math.floor(ra()*6)],b=resolverCobranca({alvo,rng:rg});
   contagem[ZONAS_PENALTI.indexOf(b.mergulho)]++;
   const defesa=b.resultado==='defesa';
   if(anterior===true){anteriorDefesa++;posteriorDefesa+=Number(defesa);}
   if(anterior===false){anteriorGol++;posteriorGol+=Number(defesa);}
   anterior=defesa;
  }
 }
 for(const n of contagem)assert.ok(Math.abs(n/20000-1/6)<.015);
 assert.ok(Math.abs(posteriorDefesa/anteriorDefesa-1/6)<.025);
 assert.ok(Math.abs(posteriorGol/anteriorGol-1/6)<.025);
 const a=geradorPenalti('save'),b=geradorPenalti('save');
 for(let i=0;i<50;i++)assert.equal(a(),b());
});
