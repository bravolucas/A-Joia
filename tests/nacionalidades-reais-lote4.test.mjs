import test from 'node:test';
import assert from 'node:assert/strict';
import {JOGADORES_REAIS_BASE,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {NACIONALIDADES_VERIFICADAS_LOTE4,NACIONALIDADES_VERIFICADAS_LOTE5,NACIONALIDADES_VERIFICADAS_LOTE6,NACIONALIDADES_FORA_CATALOGO_VERIFICADAS,nacionalidadeVerificadaLote4} from '../src/dados/nacionalidadesVerificadasLote4.js';
import {corrigirNacionalidadesReais} from '../src/dados/corrigirNacionalidadeAtletasReais.js';
test('lote 4: 39 identidades exatas, códigos válidos e nacionalidade invariável em duas seeds',()=>{
 assert.equal(NACIONALIDADES_VERIFICADAS_LOTE4.length,39);
 const mundos=['a','b'].map(seed=>gerarMundoJogadores(geradorTecnico('lote4-'+seed)));
 for(const [clube,nome,nac] of NACIONALIDADES_VERIFICADAS_LOTE4){
  assert.equal(JOGADORES_REAIS_BASE.filter(j=>j.time===clube&&j.nome===nome).length,1,nome);
  assert.ok(NACIONALIDADES.some(n=>n.id===nac),nac);
  for(const m of mundos){const p=m.jogadores.find(j=>j.nome===nome&&j.clubeOrigem===clube);assert.equal(p?.nac,nac,nome);assert.equal(p?.nacOrigem,'verificada');}
 }
 for(const m of mundos){assert.equal(m.jogadores.find(j=>j.nome==='Alan Franco'&&j.clubeOrigem==='São Paulo')?.nac,'ARG');assert.equal(m.jogadores.find(j=>j.nome==='Mycael'&&j.clubeOrigem==='Athletico-PR')?.nacOrigem,'verificada');} // Auditoria de 1.775 atletas (docs/NACIONALIDADES_ATLETAS_REAIS.csv) confirmou o antigo caso provisório.
 assert.equal(nacionalidadeVerificadaLote4('Alan Franco','São Paulo'),null);
});
test('migração preserva histórico, transferência, nomes iguais e universos compartilhados',()=>{
 const j={id:4,nome:'Alan Franco',clubeOrigem:'Atlético-MG',clubeNome:'Milan',nac:'ARG',ovr:78,carreira:{jogos:123}};
 const outro={id:5,nome:'Alan Franco',clubeOrigem:'São Paulo',nac:'ARG'};
 const jovem={id:6,nome:'Alan Franco',clubeOrigem:'Atlético-MG',nac:'BRA',daBase:true};
 const u={atletas:{'4':{id:'4',nome:j.nome,nac:'ARG',historico:[[2030,'Milan',20]]}},edicoes:[{ano:2030}]};
 const c={mundo:{jogadores:[j,outro,jovem]},universo:u,elenco:[{id:'m4',nome:j.nome,nac:'ARG'},{id:4,nome:'Outro',nac:'BRA'}],tecnico:{universo:u,gestao:{elenco:[{mundoId:4,nome:j.nome,nac:'ARG'}]}}};
 const antes=JSON.stringify(c),r=corrigirNacionalidadesReais(c);
 assert.equal(r.mundo.jogadores[0].nac,'EQU');assert.equal(r.mundo.jogadores[0].clubeNome,'Milan');assert.equal(r.mundo.jogadores[0].carreira,j.carreira);
 assert.equal(r.mundo.jogadores[1].nac,'ARG');assert.equal(r.mundo.jogadores[2],jovem);
 assert.equal(r.elenco[0].nac,'EQU');assert.equal(r.elenco[1],c.elenco[1]);assert.equal(r.tecnico.gestao.elenco[0].nac,'EQU');
 assert.equal(r.universo.atletas['4'].nac,'EQU');assert.equal(r.universo,r.tecnico.universo);assert.equal(r.universo.edicoes,u.edicoes);assert.equal(r.universo.atletas['4'].historico,u.atletas['4'].historico);
 assert.equal(JSON.stringify(c),antes);assert.equal(corrigirNacionalidadesReais(r),r);
});

test('lote 5: 37 identidades adicionais verificadas sem colisão, em novos mundos e saves antigos',()=>{
 const lotes=[...NACIONALIDADES_VERIFICADAS_LOTE4,...NACIONALIDADES_VERIFICADAS_LOTE5];
 assert.equal(NACIONALIDADES_VERIFICADAS_LOTE5.length,37);
 assert.equal(new Set(lotes.map(([clube,nome])=>JSON.stringify([clube,nome]))).size,lotes.length);
 const mundos=['a','b'].map(seed=>gerarMundoJogadores(geradorTecnico('lote5-'+seed)));
 for(const [clube,nome,nac] of NACIONALIDADES_VERIFICADAS_LOTE5){
  assert.equal(JOGADORES_REAIS_BASE.filter(j=>j.time===clube&&j.nome===nome).length,1,nome);
  assert.ok(NACIONALIDADES.some(n=>n.id===nac),nac);
  assert.equal(nacionalidadeVerificadaLote4(nome,clube),nac);
  for(const m of mundos){const p=m.jogadores.find(j=>j.nome===nome&&j.clubeOrigem===clube);assert.equal(p?.nac,nac,nome);assert.equal(p?.nacOrigem,'verificada');}
 }
 const jogadores=NACIONALIDADES_VERIFICADAS_LOTE5.map(([clube,nome,nac],id)=>({id:id+1,nome,clubeOrigem:clube,clubeNome:'Outro clube',nac:nac==='BRA'?'ENG':'BRA',ovr:80,carreira:{jogos:2}}));
 const c={mundo:{jogadores}},r=corrigirNacionalidadesReais(c);
 for(const [i,[,nome,nac]] of NACIONALIDADES_VERIFICADAS_LOTE5.entries()){
  assert.equal(r.mundo.jogadores[i].nac,nac,nome);
  assert.equal(r.mundo.jogadores[i].clubeNome,'Outro clube');
  assert.equal(r.mundo.jogadores[i].carreira,jogadores[i].carreira);
 }
 assert.equal(corrigirNacionalidadesReais(r),r);
 for(const {iso,clube,nome} of NACIONALIDADES_FORA_CATALOGO_VERIFICADAS){
  assert.equal(NACIONALIDADES.some(n=>n.id===iso),false,iso);
  assert.equal(nacionalidadeVerificadaLote4(nome,clube),null);
 }
});

test('lote 6: novos países entram no catálogo, nas convocações e eliminatórias sem reescrever o histórico',async()=>{
 const {SELECOES_TECNICO}=await import('../src/treinador/selecoesTecnico.js');
 const {convocarSelecaoV2,atualizarSelecoesDinamicasV2}=await import('../src/treinador/selecoesDinamicasV2.js');
 const {classificadosCopaDoMundo,participantesContinentalSelecoes}=await import('../src/competicoes/copaDoMundo.js');
 const {origemNomes}=await import('../src/simulacao/nomesRegionais.js');
 const {existsSync}=await import('node:fs');
 const mundo=gerarMundoJogadores(geradorTecnico('lote6'));
 const confs={UKR:'UEFA',GEO:'UEFA',UZB:'AFC'};
 assert.equal(NACIONALIDADES.length,86);
 assert.equal(NACIONALIDADES_FORA_CATALOGO_VERIFICADAS.length,0);
 for(const [clube,nome,nac] of NACIONALIDADES_VERIFICADAS_LOTE6){
  assert.equal(JOGADORES_REAIS_BASE.filter(j=>j.time===clube&&j.nome===nome).length,1,nome);
  assert.equal(CONFEDERACAO_POR_NACAO[nac],confs[nac]);
  assert.equal(origemNomes(nac),nac);
  assert.ok(existsSync(new URL('../arte/bandeiras/'+nac+'.svg',import.meta.url)));
  assert.ok(SELECOES_TECNICO.some(n=>n.nac===nac&&n.confederacao===confs[nac]));
  assert.ok(participantesContinentalSelecoes(confs[nac]).some(n=>n.nac===nac));
  const p=mundo.jogadores.find(j=>j.nome===nome&&j.clubeOrigem===clube);
  assert.equal(p?.nac,nac,nome);assert.equal(p?.nacOrigem,'verificada');
  assert.ok(convocarSelecaoV2([p],nac).some(j=>j.id===p.id));
  const c={mundo:{jogadores:[{...p,nac:'BRA'}]},universo:{edicoes:[{ano:2026}]}};
  const r=corrigirNacionalidadesReais(c);
  assert.equal(r.mundo.jogadores[0].nac,nac);
  assert.equal(r.universo,c.universo);
 }
 const estado=atualizarSelecoesDinamicasV2({jogadores:mundo.jogadores,catalogo:SELECOES_TECNICO,ano:2030});
 for(const nac of Object.keys(confs))assert.ok(estado.selecoes[nac]);
 for(const ano of [2030,2034,2038]){
  const copa=classificadosCopaDoMundo(ano,{semente:'lote6'});
  assert.equal(copa.classificadas.length,48);
  assert.equal(new Set(copa.classificadas.map(n=>n.nac)).size,48);
 }
});
