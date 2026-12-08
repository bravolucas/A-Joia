import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarUniversoTecnicoExpress,clubesUniversoTecnicoExpress,aplicarMomentoTecnicoExpress,atualizarUniversoTecnicoExpress,avaliarDiretoriaExpress} from '../src/jogador/express/universoTecnico.js';
const clubes=Array.from({length:12},(_,i)=>({nome:'Clube '+i,forca:65+i,liga:'franca'})),ranking={franca:clubes.map(c=>c.nome).reverse()};
test('economia compacta conserva caixa no mercado e não duplica ano',()=>{
 const u=iniciarUniversoTecnicoExpress({clubes,seed:'teste'}),antes=JSON.stringify(u),n=atualizarUniversoTecnicoExpress({universo:u,clubes,ranking,campeoes:[{nome:'Ligue 1',clube:'Clube 11'}],ano:2030,seed:'teste'});
 assert.equal(JSON.stringify(u),antes);assert.equal(n.edicoes.length,1);
 for(const d of Object.values(n.clubes)){const b=d.balanco;assert.equal(d.caixa,b.abertura+b.resultado+b.credito-b.amortizacao-b.compras+b.vendas);assert.ok(d.caixa>=0&&d.divida>=0);}
 assert.equal(Object.values(n.clubes).reduce((s,d)=>s+d.balanco.compras-d.balanco.vendas,0),0);
 assert.equal(atualizarUniversoTecnicoExpress({universo:n,clubes,ranking,ano:2030,seed:'teste'}),n);
});
test('40 temporadas com setores limitados, edições únicas e saves serializáveis',()=>{
 let u=iniciarUniversoTecnicoExpress({clubes,seed:'teste'});
 for(let ano=2030;ano<2070;ano++){u=atualizarUniversoTecnicoExpress({universo:JSON.parse(JSON.stringify(u)),clubes,ranking,ano,seed:'teste'});for(const d of Object.values(u.clubes)){assert.ok(d.forca>=d.base-12&&d.forca<=d.base+12);assert.ok(Number.isFinite(d.caixa));}}
 assert.equal(u.edicoes.length,40);assert.equal(new Set(u.edicoes.map(e=>e.ano)).size,40);
 const c=clubesUniversoTecnicoExpress(clubes,u),f=aplicarMomentoTecnicoExpress(c,{[c[0].nome]:2});assert.ok(f[0].ataque>=c[0].ataque);assert.ok(f.every(x=>x.motorTecnico===2));
});
test('rebaixamento com pressão extrema pode provocar demissão, título protege',()=>{
 const clube=clubes[0],ruim=avaliarDiretoriaExpress({clube,linha:{jogos:38,posicao:20},esperado:5,acesso:'Rebaixamento',titulos:[],dirAnterior:20});
 assert.ok(ruim.demitido);const bom=avaliarDiretoriaExpress({clube,linha:{jogos:38,posicao:1},esperado:10,titulos:[{nome:'Liga'}]});assert.ok(!bom.demitido);
});
