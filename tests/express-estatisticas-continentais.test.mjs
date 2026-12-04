import test from 'node:test';
import assert from 'node:assert/strict';
import {gruposExpress,faseLigaUefaExpress} from '../src/jogador/express/competicoes.js';
test('estatísticas continentais incluem todos os clubes sem duplicar jogos ou gols',()=>{
 for(const [nome,n,simular] of [['Libertadores',32,gruposExpress],['Champions League',36,faseLigaUefaExpress],['Conference League',36,faseLigaUefaExpress]]){
  const equipes=Array.from({length:n},(_,i)=>({nome:'Clube '+i,forca:65+i%25}));
  const usuario=equipes[0].nome;
  const r=simular({equipes,usuario,nome,semente:'premiacao-'+nome,turnos:2,pernasMata:2});
  const dados=Object.values(r.estatisticas);
  assert.equal(dados.length,n);
  assert.ok(dados.every(c=>c.nome===nome&&c.jogos>0&&c.cleanSheets<=c.jogos));
  assert.equal(dados.reduce((s,c)=>s+c.golsPro,0),dados.reduce((s,c)=>s+c.golsContra,0));
  assert.equal(dados.reduce((s,c)=>s+c.jogos,0)%2,0);
  const {nome:_,...p}=r.estatisticas[usuario];assert.deepEqual(p,r.usuario);
  assert.ok(r.estatisticas[r.campeao].jogos>=10);
 }
});
