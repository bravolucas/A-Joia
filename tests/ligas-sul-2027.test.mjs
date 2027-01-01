import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,POSICOES} from '../src/dados/data.js';
import {LIGAS_SUL_2027,REBAIXADOS_SUL_2026} from '../src/dados/ligasSul2027.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {criarTreinadorExpress,criarCarreiraExpress,clubesAtuais,avancarCarreiraExpress,vagasExpress} from '../src/jogador/express/carreira.js';
import {snapshotInicioReal2027} from '../src/competicoes/regrasCopasRapidas.js';
import {classificacaoInternacionalSul,extrasSulDoAno,paisClubeSul,ligaEstrangeiraSimulada,participantesInternacionaisEdicao} from '../src/competicoes/clubesInternacionais.js';
const cat={anoInicio:2027,clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES};
const criar=(nac,base=cat)=>criarCarreiraExpress({nome:'Atleta Sul',nac,posicao:'ATA',codigo:'sul-'+nac,fluxoDireto:true,experiencia:3},base);
function validar(vagas){
 const lib=vagas.Libertadores,sula=vagas['Copa Sul-Americana'];
 assert.equal(lib.length,32);assert.equal(sula.length,32);
 assert.equal(new Set([...lib,...sula]).size,64);
}
test('carreira anterior conserva catálogo de 519 mesmo ao chegar em 2027',()=>{
 const s=criar('URU',{...cat,anoInicio:2026});
 s.ano++;
 const legados=clubesAtuais(s,cat);
 assert.equal(legados.length,519);assert.equal(legados.filter(c=>c.liga==='sulamericano').length,13);
 assert.equal(new Set(CLUBES_EXPRESS.map(c=>c.nome)).size,633);
 assert.equal(CLUBES_EXPRESS.filter(c=>c.liga==='sulamericano').length,0);
 assert.equal(CLUBES.find(c=>c.nome==='Peñarol').liga,'sulamericano');
 assert.equal(extrasSulDoAno(2026).length,58);
});
for(const [id,{pais,nac,vagas,copa,nome}] of Object.entries(LIGAS_SUL_2027)){
 const n=({colombia:20,paraguai:12,peru:17,venezuela:14})[id]||16;
 test(pais+' no Express tem três ofertas locais, liga, copa e save reproduzível',()=>{
  const s=criar(nac);
  assert.equal(s.ofertas.length,3);assert.equal(new Set(s.ofertas.map(x=>x.clube)).size,3);
  assert.ok(s.ofertas.every(x=>x.ligaId===id));
  validar(s.vagas);
  assert.ok(vagas.slice(0,2).every(x=>s.vagas.Libertadores.includes(x)));
  for(const i of [4,6])assert.equal(vagas.slice(i,i+2).filter(n=>s.vagas['Copa Sul-Americana'].includes(n)).length,1);
  const jogar=x=>avancarCarreiraExpress(x,{tipo:'clube-e-simular',clube:x.ofertas[1].clube},cat);
  const a=jogar(s),b=jogar(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(a.temporadas,b.temporadas);assert.deepEqual(a.vagas,b.vagas);
  const t=a.temporadas[0];
  assert.equal(t.ligaId,id);assert.equal(t.ligaNome,nome);
  assert.ok(t.campanhas.some(x=>x.nome===copa));
  validar(a.vagas);
  assert.ok(a.vagas.Libertadores.includes(t.campanhas.find(x=>x.nome===nome).campeao));
 });
 test(pais+' externo tem tabela completa, classificação única e abertura de 2027',()=>{
  const times=[...CLUBES.filter(c=>paisClubeSul(c.nome)===pais).map(c=>({...c,pais})),...extrasSulDoAno(2027).filter(c=>c.pais===pais)];
  assert.equal(times.length,n);
  const tabela=ligaEstrangeiraSimulada(times,2027,pais);
  assert.equal(tabela.jogos.length,n*(n-1));
  const inicio=snapshotInicioReal2027().vagasInternacionaisClubes;
  for(const [i,c] of vagas.entries()){
   const comp=i<4?'libertadores':'sulamericana';
   assert.equal(inicio[c].competicao,comp);
   assert.equal(inicio[c].entrada,i===2||i===3?'pre':'principal');
   assert.ok(participantesInternacionaisEdicao(inicio,comp,2027,CLUBES).some(x=>x.nome===c));
  }
  const novas=classificacaoInternacionalSul(2027,CLUBES);
  assert.equal(novas[tabela.classificacao[0].nome].competicao,'libertadores');
  assert.equal(novas[tabela.classificacao[4].nome].competicao,'sulamericana');
  for(const c of REBAIXADOS_SUL_2026)assert.ok(!novas[c]&&!inicio[c]);
 });
}
test('campeão continental fora do G4 continua na Libertadores',()=>{
 const ranking={};
 for(const c of CLUBES_EXPRESS)(ranking[c.liga]??=[]).push(c.nome);
 const clube=ranking.chile.at(-1);
 const r=vagasExpress(ranking,CLUBES_EXPRESS,[{tipo:'continental',nome:'Copa Sul-Americana',clube}]);
 assert.ok(r.Libertadores.includes(clube));assert.equal(new Set(r.Libertadores).size,32);
});
test('mercado sem clube escolhido não aceita uma transferência vazia',()=>{
 const s={...criar('BRA'),etapa:'mercado',clube:'Santos',ofertas:[],permanencia:null};
 for(const tipo of ['clube','clube-e-simular'])assert.equal(avancarCarreiraExpress(s,{tipo},cat),s);
});
test('save do piloto de três países mantém 563 clubes e a Sul-Americana de 16',()=>{
 const piloto={...cat,clubes:clubesAtuais({ligasSul2027:true},cat)};
 const s=criar('COL',piloto);
 assert.ok(!s.conmebol2027);
 assert.equal(clubesAtuais(s,cat).length,563);
 const acao={tipo:'clube-e-simular',clube:s.ofertas[0].clube};
 const a=avancarCarreiraExpress(s,acao,cat);
 assert.deepEqual(a.vagas,avancarCarreiraExpress(s,acao,piloto).vagas);
 assert.equal(a.vagas['Copa Sul-Americana'].length,16);
});
test('abertura de 2027 mantém os brasileiros e distribui as vagas das preliminares',()=>{
 const {Libertadores:lib,'Copa Sul-Americana':sula}=criar('VEN').vagas;
 const pre=Object.values(LIGAS_SUL_2027).flatMap(l=>l.vagas.slice(2,4));
 assert.equal(pre.filter(n=>lib.includes(n)).length,2);
 assert.equal(pre.filter(n=>sula.includes(n)).length,4);
 assert.ok(['Bahia','Cruzeiro','Flamengo','Fluminense','Grêmio','Palmeiras','Athletico-PR','Santos'].every(n=>lib.includes(n)));
 assert.ok(['Atlético-MG','Bragantino','Corinthians','Coritiba','São Paulo','Vasco da Gama'].every(n=>sula.includes(n)));
});
test('treinador Express avança com duas competições de 32 clubes',()=>{
 const s=criarTreinadorExpress({codigo:'conmebol-tec',nome:'Professor',nac:'VEN'},cat);
 const inicio=avancarCarreiraExpress(s,{tipo:'clube-tecnico',clube:s.tecnicoExpress.ofertas[0].clube},cat);
 const fim=avancarCarreiraExpress(inicio,{tipo:'simular-tecnico',plano:'equilibrio'},cat);
 assert.equal(fim.tecnicoExpress.temporadas.length,1);
 validar(fim.vagas);
});
