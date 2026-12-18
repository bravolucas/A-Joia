import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,POSICOES} from '../src/dados/data.js';
import {DIVISOES_BRASIL_2027,divisoesIniciaisPorAno,VAGAS_BRASIL_2027} from '../src/dados/temporadaInicial2027.js';
import {snapshotInicioReal2027,vagaJogador,vagaTecnico,calcularVagasRapidas} from '../src/competicoes/regrasCopasRapidas.js';
import {criarCarreiraExpress} from '../src/jogador/express/carreira.js';
test('fotografia real de 2027: 20 A, 20 B, 24 C, sem duplicação ou clube ausente',()=>{
 const mapa=divisoesIniciaisPorAno(2027,CLUBES);
 const nomes=Object.values(DIVISOES_BRASIL_2027).flat();
 assert.equal(new Set(nomes).size,66);
 assert.equal(Object.keys(mapa).length,66);
 for(const [liga,esperado] of [['brasileirao',20],['serieB',20],['serieC',24]])
  assert.equal(CLUBES.filter(c=>(mapa[c.nome]||c.liga)===liga).length,esperado);
 assert.equal(mapa.Botafogo,'serieB');assert.equal(mapa.Fortaleza,'brasileirao');assert.equal(mapa.Maringá,'serieB');assert.equal(mapa.ABC,'serieC');
 assert.deepEqual(divisoesIniciaisPorAno(2026,CLUBES),{});
 assert.deepEqual(divisoesIniciaisPorAno(2028,CLUBES),{});
});
test('vagas da fotografia real têm seis diretas, duas preliminares e seis Sul-Americana, sem duplicidade',()=>{
 const c=snapshotInicioReal2027();
 const v=c.vagasInternacionaisClubes;
 for(const [comp,entradas] of Object.entries(VAGAS_BRASIL_2027))
  for(const [entrada,lista] of Object.entries(entradas))
   for(const nome of lista){
    assert.deepEqual(v[nome],{competicao:comp,entrada,ano:2027,motivo:'Classificação real para 2027'});
    assert.deepEqual(vagaJogador(c,{nome}),v[nome]);
    assert.deepEqual(vagaTecnico({ano:2027,clube:nome,vagasInicio:v,vagasInicioAno:2027}),v[nome]);
   }
 assert.equal(vagaJogador(c,{nome:'Botafogo'}),null);
 assert.equal(vagaJogador(c,{nome:'Fortaleza'}),null);
 assert.ok(Object.keys(v).length>14);
 assert.ok(calcularVagasRapidas({ano:2026})['Palmeiras']);
});
test('Express usa fotografia só na criação explícita de 2027, sem alterar cadastro original',()=>{
 const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2027};
 const dados={nome:'Teste',nac:'BRA',posicao:'ATA',codigo:'real2027'};
 const s=criarCarreiraExpress(dados,cat);
 assert.equal(s.ano,2027);assert.equal(s.divisoes.Botafogo,'serieB');
 assert.equal(s.vagas.Libertadores.length,32);
 const br=CLUBES.filter(c=>['brasileirao','serieB','serieC','serieD'].includes(c.liga)).map(c=>c.nome);
 assert.deepEqual(s.vagas.Libertadores.filter(n=>br.includes(n)).sort(),[...VAGAS_BRASIL_2027.libertadores.principal,...VAGAS_BRASIL_2027.libertadores.pre].sort());
 assert.deepEqual(criarCarreiraExpress(dados,{...cat,anoInicio:2026}).divisoes,{});
 assert.equal(CLUBES.find(c=>c.nome==='Botafogo').liga,'brasileirao');
});
