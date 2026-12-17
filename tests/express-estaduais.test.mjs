import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO,ESTADUAIS} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {estadualExpress} from '../src/jogador/express/competicoes.js';
import {participantesEstadual} from '../src/competicoes/estaduaisRapidos.js';
import {painelCarreiraExpress} from '../src/jogador/express/painelCarreira.js';
import {registrarAcervoExpress,lerAcervoExpress} from '../src/jogador/express/acervo.js';
import {gravarPersistente,lerPersistente} from '../src/simulacao/armazenamentoMundo.js';
import {SAVE_EXPRESS_ANUAL,SAVE_HISTORIA,SAVE_EXPRESS,SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
import {svgDaTaca,competicaoDoTitulo} from '../src/comum/tacas.js';

const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'})),anoInicio:2026};
const memoria=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const nomes=['Palmeiras','Ponte Preta','Flamengo','Atlético-MG','Grêmio','Athletico-PR','Bahia','Ceará','Sport Recife','Goiás'];
const partida=(nome,i)=>{
 const s=criarCarreiraExpress({codigo:'estadual-'+nome+'-'+i,nome:'Atleta Teste',nac:'BRA',posicao:'ATA',fluxoDireto:true},cat);
 // Cenário controlado: oferta do clube real, não alterar o motor nem forçar resultados.
 return {...s,ofertas:[{clube:nome}]};
};
test('100 temporadas Express anuais: campanha, campeão, troféu, histórico e save coerentes',()=>{
 let vitorias=0,vice=0,eliminacoes=0;const porEstado={};
 for(const nome of nomes)for(let i=0;i<10;i++){
  const estado=partida(nome,i),acao={tipo:'clube-e-simular',clube:nome};
  const anterior=JSON.stringify(estado),s=avancarCarreiraExpress(estado,acao,cat),card=s.temporadas[0];
  assert.equal(JSON.stringify(estado),anterior);assert.equal(s.etapa,'resumo');assert.equal(s.temporadas.length,1);
  const uf=CLUBES.find(c=>c.nome===nome).estado,competicao=ESTADUAIS[uf];
  const campanhas=card.campanhas.filter(c=>c.tipo==='estadual'),titulos=card.titulos.filter(t=>t.tipo==='estadual');
  assert.equal(campanhas.length,1);const c=campanhas[0];assert.equal(c.nome,competicao);assert.notEqual(c.campeao,c.vice);
  const ganhou=c.campeao===nome;assert.equal(titulos.length,Number(ganhou));assert.equal(c.resultado==='Campeão',ganhou);
  if(ganhou){vitorias++;assert.equal(titulos[0].nome,competicao);assert.equal(competicaoDoTitulo(competicao).tipo,'estadual');assert.match(svgDaTaca('estadual',competicao),/<svg /);}
  else if(c.vice===nome){vice++;assert.equal(c.resultado,'Vice-campeão');}else eliminacoes++;
  assert.deepEqual(card.campeoes.filter(t=>t.tipo==='estadual'),[{tipo:'estadual',nome:competicao,clube:c.campeao}]);
  assert.equal(card.porCompeticao.filter(t=>t.nome===competicao).length,1);
  assert.equal(card.jogos,card.porCompeticao.reduce((a,b)=>a+b.jogos,0));
  const armazenamento=memoria();
  for(const k of [SAVE_HISTORIA,SAVE_EXPRESS,SAVE_TREINADOR])armazenamento.setItem(k,'sentinela');
  assert.equal(gravarPersistente(SAVE_EXPRESS_ANUAL,s,armazenamento).ok,true);
  const reaberto=lerPersistente(SAVE_EXPRESS_ANUAL,armazenamento);
  assert.deepEqual(reaberto.temporadas,s.temporadas);
  assert.equal(avancarCarreiraExpress(reaberto,{tipo:'simular',treino:'equilibrio'},cat),reaberto);
  assert.deepEqual(painelCarreiraExpress(reaberto.temporadas).anos[0].titulos,card.titulos);
  registrarAcervoExpress(reaberto,armazenamento);registrarAcervoExpress(reaberto,armazenamento);
  assert.equal(lerAcervoExpress(armazenamento).carreiras.length,1);
  assert.equal(lerAcervoExpress(armazenamento).carreiras[0].titulos,card.titulos.length);
  for(const k of [SAVE_HISTORIA,SAVE_EXPRESS,SAVE_TREINADOR])assert.equal(armazenamento.getItem(k),'sentinela');
  const p=porEstado[uf]??={temporadas:0,titulos:0};p.temporadas++;p.titulos+=Number(ganhou);
 }
 assert.ok(vitorias>0&&vice>0&&eliminacoes>0);
 console.log(JSON.stringify({temporadas:100,vitorias,vice,eliminacoes,porEstado}));
});
test('Paulista: 16 participantes, oito rodadas, final em dois jogos e nenhum campeão eliminado',()=>{
 const regional=participantesEstadual(CLUBES.find(c=>c.nome==='Palmeiras'));
 for(let i=0;i<20;i++){
  const r=estadualExpress({equipes:regional.clubes,semente:'sp-'+i,usuario:'Palmeiras',nome:regional.nome,estado:'SP',ano:2026});
  assert.equal(r.participantes.length,16);assert.deepEqual(r.fases.map(f=>f.tamanho),[8,4,2]);
  assert.equal(r.estatisticas[r.campeao].jogos,12);assert.equal(r.estatisticas[r.vice].jogos,12);
  assert.ok(Object.values(r.estatisticas).every(e=>e.jogos>=8&&e.jogos<=12));
  assert.ok(!r.fases.flatMap(f=>f.eliminados).includes(r.campeao));
 }
});
test('Clube estrangeiro não disputa estadual; temporada anterior não é reescrita',()=>{
 const e=partida('Manchester City',0),s=avancarCarreiraExpress(e,{tipo:'clube-e-simular',clube:'Manchester City'},cat);
 assert.ok(!s.temporadas[0].campanhas.some(c=>c.tipo==='estadual'));
 const base=avancarCarreiraExpress(partida('Palmeiras',0),{tipo:'clube-e-simular',clube:'Palmeiras'},cat);
 const antigo={...base.temporadas[0],titulos:base.temporadas[0].titulos.filter(t=>t.tipo!=='estadual'),campanhas:base.temporadas[0].campanhas.filter(t=>t.tipo!=='estadual')};
 const legado={...base,temporadas:[antigo]};const janela=avancarCarreiraExpress(legado,{tipo:'continuar'},cat);
 const clube=janela.permanencia?legado.clube:janela.ofertas[0].clube;
 const novo=avancarCarreiraExpress(janela,{tipo:'clube-e-simular',clube},cat);
 assert.deepEqual(novo.temporadas[0],antigo);assert.equal(novo.temporadas.length,2);
});
