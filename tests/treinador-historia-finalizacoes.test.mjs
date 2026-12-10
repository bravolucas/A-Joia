import test from 'node:test';
import assert from 'node:assert/strict';
import {simularFinalizacoesHistoria,placarFinalizacoesHistoria,nomearFinalizacoes,estatisticasFinalizacoes,cronologiaDasFinalizacoes} from '../src/simulacao/finalizacoesHistoria.js';
import {probabilidadesMotorTecnico,taxasPartidaTecnico} from '../src/simulacao/motorPartidaTecnico.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {registrarPartidaHistoria} from '../src/treinador/registroPartidaHistoria.js';
import {compactarJogos,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
import {estatisticasDasPartidas} from '../src/simulacao/estatisticasMundo.js';
import {criarCampanhaCopa,decisaoCopa,escolherCopa,continuarCopa} from '../src/treinador/copasEscolha.js';
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'];
export const jogadores=[...vagas,'ATA','MC','ZAG','GOL','PD'].map((posicao,i)=>({id:String(i),nome:`Atleta ${i}`,posicao,ovr:70,clubeNome:'A',carreira:{}}));
export const folha={clube:'A',titulares:jogadores.slice(0,11).map(jogador=>({vaga:jogador.posicao,jogador})),banco:jogadores.slice(11)};
function exemplo(extra=false,fora=false){
 const rng=geradorTecnico('partida-completa'),normal=simularFinalizacoesHistoria({pro:2,contra:1.6},rng);
 const prorrogacao=extra?simularFinalizacoesHistoria({pro:2,contra:1.6},rng,{duracao:30,inicio:90,fator:.9}):null;
 const pro=normal.pro+(prorrogacao?.pro||0),contra=normal.contra+(prorrogacao?.contra||0);
 return registrarPartidaHistoria({casa:fora?'B':'A',fora:fora?'A':'B',golsCasa:fora?contra:pro,golsFora:fora?pro:contra,escalacao:folha,
  finalizacoes:nomearFinalizacoes([...normal.finalizacoes,...(prorrogacao?.finalizacoes||[])],'A','B'),
  ...(extra?{prorrogacao:{golsCasa:fora?prorrogacao.contra:prorrogacao.pro,golsFora:fora?prorrogacao.pro:prorrogacao.contra}}:{})},['completa',extra,fora]);
}

test('placar é a soma das finalizações convertidas, sem gols adicionados depois',()=>{
 for(let seed=0;seed<100;seed++){
  const r=simularFinalizacoesHistoria({pro:1.4,contra:1.1},geradorTecnico(seed));
  for(const lado of ['pro','contra'])assert.equal(r[lado],r.finalizacoes.filter(f=>f.lado===lado&&f.desfecho==='gol').length);
  assert.ok(r.finalizacoes.every(f=>f.minuto>=1&&f.minuto<=90&&[.06,.16,.32].includes(f.xg)));
  assert.deepEqual(r,simularFinalizacoesHistoria({pro:1.4,contra:1.1},geradorTecnico(seed)));
 }
});

test('amostra de 24000 jogos por perfil conserva médias e probabilidades do modelo pré-jogo',()=>{
 for(const [a,b,mando]of [[{forca:70},{forca:70},0],[{forca:85,estilo:'ofensivo'},{forca:65},.13],[{forca:60},{forca:80,estilo:'defensivo'},-.13]]){
  const taxas=taxasPartidaTecnico(a,b,mando),odds=probabilidadesMotorTecnico(a,b,mando),n=24000;
  const total={pro:0,contra:0,V:0,E:0,D:0,xg:0};
  const rng=geradorTecnico(`benchmark|${a.forca}|${b.forca}`);
  for(let i=0;i<n;i++){const j=placarFinalizacoesHistoria(a,b,mando,rng);total.pro+=j.pro;total.contra+=j.contra;total[j.resultado]++;total.xg+=j.finalizacoes.filter(f=>f.lado==='pro').reduce((s,f)=>s+f.xg,0);}
  assert.ok(Math.abs(total.pro/n-taxas.pro)<.045);assert.ok(Math.abs(total.contra/n-taxas.contra)<.045);assert.ok(Math.abs(total.xg/n-taxas.pro)<.04);
  for(const [r,p]of [['V','vitoria'],['E','empate'],['D','derrota']])assert.ok(Math.abs(total[r]/n-odds[p])<.017,`${r} ${total[r]/n} ${odds[p]}`);
 }
});

test('substituições mantêm 11 em campo, somam minutos e restringem autoria em 90/120 minutos',()=>{
 for(const extra of [false,true])for(const fora of [false,true]){
  const j=exemplo(extra,fora),duracao=extra?120:90,ficha=j.lancesAtletas[fora?1:0];
  assert.equal(j.substituicoes.length,3);assert.equal(j.participantesHistoria.length,14);
  assert.equal(ficha.minutos.reduce((a,b)=>a+b,0),11*duracao);
  for(let minuto=1;minuto<=duracao;minuto++)assert.equal(j.participantesHistoria.filter(p=>p.inicio<=minuto&&p.fim>=minuto).length,11);
  for(const e of j.cronologia.filter(e=>e.autor))for(const ator of [e.autor,e.assistencia].filter(Boolean)){
   const p=j.participantesHistoria.find(p=>p.id===ator.id);assert.ok(e.minuto>=p.inicio&&e.minuto<=p.fim);assert.notEqual(p.vaga,'GOL');
  }
  assert.equal(j.cronologia.filter(e=>e.tipo==='gol').length,j.golsCasa+j.golsFora);
  assert.deepEqual(JSON.parse(JSON.stringify(j)),j);
  assert.equal(registrarPartidaHistoria(j,['novo']),j);
 }
});

test('banco sem aptidão, duplicado ou sem reserva não inventa substituições',()=>{
 const j=exemplo(),{partidaId,...novo}=j;
 for(const banco of [[],[jogadores[14],jogadores[15]],[jogadores[9]]]){
  const r=registrarPartidaHistoria({...novo,escalacao:{...folha,banco}},['sem-banco']);
  assert.equal(r.substituicoes.length,0);assert.equal(r.participantesHistoria.length,11);
 }
 const r=registrarPartidaHistoria({...novo,escalacao:{...folha,banco:[jogadores[11],jogadores[11]]}},['duplicado']);
 assert.equal(r.substituicoes.length,1);
});

test('aptidão secundária explícita permite troca; posição não declarada não permite',()=>{
 const {partidaId,...j}=exemplo();
 const reserva={...jogadores[15],posicoesSecundarias:[{posicao:'MC',apto:true}]};
 const r=registrarPartidaHistoria({...j,escalacao:{...folha,banco:[reserva]}},['polivalente']);
 assert.equal(r.substituicoes.length,1);assert.equal(r.participantesHistoria.at(-1).vaga,'MC');
});

test('xG, chutes no alvo e defesas correspondem às finalizações, incluindo prorrogação',()=>{
 const j=exemplo(true),stats=estatisticasFinalizacoes(j),ficha=j.lancesAtletas[0];
 for(const s of stats){const fs=j.finalizacoes.filter(f=>f.time===s.time);assert.equal(s.finalizacoes,fs.length);assert.equal(s.noAlvo,fs.filter(f=>f.desfecho!=='fora').length);assert.equal(s.xg,Math.round(fs.reduce((n,f)=>n+f.xg,0)*100)/100);}
 assert.equal(ficha.goleiro[1],j.finalizacoes.filter(f=>f.time==='B'&&f.desfecho==='defesa').length);
 assert.equal(ficha.goleiro[2],j.golsFora===0?1:0);
 assert.ok(j.finalizacoes.some(f=>f.minuto>90));
 assert.equal(cronologiaDasFinalizacoes({...j,golsCasa:999}),null);
});

test('arquivo compacto reabre chances, nomes, trocas, notas e minutos; leitura leve não carrega detalhes',()=>{
 const j={...exemplo(true),rodada:1};
 const arquivo=compactarJogos([j],{arquivarSumulas:true});
 const [r]=jogosDaEdicao({jogos:JSON.parse(JSON.stringify(arquivo))});
 for(const k of ['cronologia','finalizacoes','escalacao','substituicoes','participantesHistoria','lancesAtletas'])assert.deepEqual(r[k],j[k]);
 assert.equal(jogosDaEdicao({jogos:arquivo},{incluirSumulas:false})[0].finalizacoes,undefined);
 const antigo={casa:'A',fora:'B',golsCasa:0,golsFora:0};assert.equal(jogosDaEdicao({jogos:compactarJogos([antigo])})[0].cronologia,undefined);
});

test('fechamento anual conserva gols, assistências, defesas e presenças dos reservas utilizados',()=>{
 const j=exemplo(),antes={jogadores},card={ano:2030,clube:'A',posicao:1,liga:'brasileirao',confrontos:[{rodada:1,registroPartida:j}],classificacoesMundo:{brasileirao:{jogos:[]}}};
 const r=estatisticasDasPartidas(structuredClone(antes),antes,card,'seed',{arquivarLances:true,zerarSemPartidas:true});
 for(const p of r.jogadores){const f=j.lancesAtletas[0];assert.equal(p.jogos,f.ids.includes(p.id)?1:0);assert.equal(p.gols,f.gols.filter(g=>g[0]===p.id).length);assert.equal(p.assist,f.gols.filter(g=>g[1]===p.id).length);}
 assert.equal(r.jogadores[0].defesas,j.lancesAtletas[0].goleiro[1]);
});

test('copa com ida e volta registra finalizações orientadas, preserva a ida e não refaz gols nos pênaltis',()=>{
 const cfg={nome:'UEFA Champions League',tipo:'continental',usuario:'A',forcaUsuario:75,clubes:[{nome:'A',forca:75},{nome:'B',forca:75},{nome:'C',forca:75},{nome:'D',forca:75}],ano:2030,formato:'mata',seed:'chance-copa',motorTecnicoVersao:2};
 let c=criarCampanhaCopa(cfg),ida=null,viuIda=false,viuVolta=false;
 for(let i=0;i<20;i++){
  if(c.resultado&&!c.resultado.penaltisPendentes){c=continuarCopa(c);continue;}
  const d=decisaoCopa(c);if(!d)break;
  if(c.resultado&&!d.penaltis){c=continuarCopa(c);continue;}
  const n=escolherCopa(c,d.chave,d.penaltis?'canto':'controlar',undefined,{registroHistoria:true,escalacao:folha});
  const j=n.resultado?.jogo;if(j&&!j.agregado){assert.equal(j.finalizacoes.filter(f=>f.desfecho==='gol'&&f.time===j.casa).length,j.golsCasa);assert.equal(j.finalizacoes.filter(f=>f.desfecho==='gol'&&f.time===j.fora).length,j.golsFora);}
  if(d.perna==='ida'){ida=structuredClone(n.pernaIda);viuIda=true;}
  if(d.perna==='volta'){viuVolta=true;assert.deepEqual(n.resultado.jogo.partidas[0].cronologia,ida.cronologia);}
  if(d.penaltis)assert.deepEqual(n.resultado.jogo.finalizacoes,c.resultado.jogo.finalizacoes);
  c=n;
 }
 assert.ok(viuIda&&viuVolta);
});

test('final única contabiliza chances da prorrogação e preserva todo o registro ao decidir pênaltis',()=>{
 let prorrogacoes=0,penaltis=0;
 for(let seed=0;seed<50;seed++){
  const c=criarCampanhaCopa({nome:'UEFA Champions League',tipo:'continental',usuario:'A',forcaUsuario:75,clubes:[{nome:'A',forca:75},{nome:'B',forca:75}],ano:2030,formato:'mata',seed:`extra-${seed}`,motorTecnicoVersao:2});
  const d=decisaoCopa(c),n=escolherCopa(c,d.chave,'controlar',undefined,{registroHistoria:true,escalacao:folha}),j=n.resultado.jogo;
  if(j.prorrogacao){prorrogacoes++;for(const lado of ['Casa','Fora'])assert.equal(j.finalizacoes.filter(f=>f.minuto>90&&f.desfecho==='gol'&&f.time===j[lado.toLowerCase()]).length,j.prorrogacao[`gols${lado}`]);}
  if(n.resultado.penaltisPendentes){
   penaltis++;const p=decisaoCopa(n),r=escolherCopa(JSON.parse(JSON.stringify(n)),p.chave,'canto',undefined,{registroHistoria:true,escalacao:folha}).resultado.jogo;
   for(const k of ['finalizacoes','cronologia','lancesAtletas','substituicoes'])assert.deepEqual(r[k],j[k]);
   assert.equal(r.golsCasa,j.golsCasa);assert.equal(r.golsFora,j.golsFora);
  }
 }
 assert.ok(prorrogacoes>0);assert.ok(penaltis>0);
});
