import test from 'node:test';
import assert from 'node:assert/strict';
import {simularDinamicaHistoria,criarEstadoDinamicoHistoria,taxasDinamicasHistoria,PARAMETROS_DISCIPLINA_HISTORIA as PADRAO} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {nomearFinalizacoes} from '../src/simulacao/finalizacoesHistoria.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {registrarPartidaHistoria} from '../src/treinador/registroPartidaHistoria.js';
import {compactarJogos,jogosDaEdicao,registrarMundoVivo,historicoAtleta} from '../src/simulacao/mundoVivo.js';
import {estatisticasDasPartidas} from '../src/simulacao/estatisticasMundo.js';
const SEM_CARTOES={...PADRAO,amareloPorMinuto:0,vermelhoPorMinuto:0};
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'];
const elenco=[...vagas,'ATA','MC','ZAG'].map((posicao,id)=>({id:String(id),nome:`Atleta ${id}`,posicao,clubeNome:'A',ovr:70,carreira:{}}));
const folha={clube:'A',titulares:elenco.slice(0,11).map(jogador=>({vaga:jogador.posicao,jogador})),banco:elenco.slice(11)};
const ctx=(semente,escalacao=folha)=>({semente:String(semente),pro:'A',contra:'B',escalacao});
const taxas={pro:1.6,contra:1.3};
function jogar(seed,escalacao=folha){const s=simularDinamicaHistoria(taxas,geradorTecnico(`gols|${seed}`),ctx(seed,escalacao));return registrarPartidaHistoria({casa:'A',fora:'B',golsCasa:s.pro,golsFora:s.contra,escalacao,finalizacoes:nomearFinalizacoes(s.finalizacoes,'A','B'),dinamicaHistoria:s.dinamicaHistoria},['teste',seed]);}

test('trocas alteram a taxa somente depois da entrada e conforme o setor',()=>{
 for(const [posicao,setor]of [['ATA','ataque'],['ZAG','defesa']]){
  const f={...folha,banco:[{id:'reserva',nome:'Reserva',posicao,ovr:90}]};
  const r=simularDinamicaHistoria(taxas,geradorTecnico('gols'),ctx(setor,f),{disciplina:SEM_CARTOES});
  const troca=r.dinamicaHistoria.substituicoes[0],periodos=r.dinamicaHistoria.periodos;
  assert.equal(periodos[0].fim,troca.minuto-1);assert.deepEqual(periodos[0].taxas,taxas);
  assert.ok(periodos[1].taxas.pro>taxas.pro);assert.ok(periodos[1].taxas.contra<taxas.contra);
  const pior=simularDinamicaHistoria(taxas,geradorTecnico('gols'),ctx(setor,{...f,banco:[{...f.banco[0],ovr:40}]}),{disciplina:SEM_CARTOES});
  assert.ok(pior.dinamicaHistoria.periodos[1].taxas.pro<taxas.pro);
 }
});

test('expulsão reduz criação e aumenta exposição a partir do minuto, simetricamente',()=>{
 for(const equipe of ['pro','contra']){
  const e=criarEstadoDinamicoHistoria(ctx('expulsao'));e.disciplina=[{tipo:'vermelho',equipe,minuto:30}];
  assert.deepEqual(taxasDinamicasHistoria(taxas,e,29),taxas);
  const depois=taxasDinamicasHistoria(taxas,e,30);
  assert.ok(depois[equipe]<taxas[equipe]);assert.ok(depois[equipe==='pro'?'contra':'pro']>taxas[equipe==='pro'?'contra':'pro']);
 }
});

test('cartões pertencem a quem estava em campo, segundo amarelo expulsa e não há lances após saída',()=>{
 let diretos=0,segundos=0,canceladas=0;
 for(let seed=0;seed<180;seed++){
  const j=jogar(seed),d=j.dinamicaHistoria;
  for(const e of d.disciplina.filter(e=>e.equipe==='pro')){
   const p=d.participantes.find(p=>p.id===e.atleta.id);assert.ok(p.inicio<=e.minuto&&p.fim+1>=e.minuto);
   if(e.tipo==='vermelho'){
    e.segundoAmarelo?segundos++:diretos++;
    assert.equal(p.fim,e.minuto-1);assert.equal(p.expulso,true);
    assert.ok(!j.cronologia.some(g=>g.autor?.id===p.id&&g.minuto>=e.minuto));
    assert.ok(!j.cronologia.some(g=>g.assistencia?.id===p.id&&g.minuto>=e.minuto));
    assert.ok(!d.substituicoes.some(t=>t.sai.id===p.id&&t.minuto>=e.minuto));
    if(d.plano.some(t=>t.sai.id===p.id&&t.minuto>=e.minuto))canceladas++;
    if(e.segundoAmarelo)assert.equal(d.disciplina.filter(a=>a.tipo==='amarelo'&&a.atleta?.id===p.id).length,2);
   }
  }
  assert.equal(j.cronologia.filter(e=>e.tipo==='gol').length,j.golsCasa+j.golsFora);
  const faltantes=d.disciplina.filter(e=>e.equipe==='pro'&&e.tipo==='vermelho').reduce((s,e)=>s+91-e.minuto,0);
  assert.equal(j.lancesAtletas[0].minutos.reduce((s,n)=>s+n,0),d.periodos.reduce((s,p)=>s+(p.fim-p.inicio+1)*p.jogadores.pro,0));
 }
 assert.ok(diretos>0&&segundos>0&&canceladas>0);
});

test('prorrogação preserva cartões e expulsos, prolonga só ativos e bloqueia período duplicado',()=>{
 let r;
 for(let s=0;s<100;s++){r=simularDinamicaHistoria(taxas,geradorTecnico(s),ctx(s));if(r.dinamicaHistoria.disciplina.some(e=>e.tipo==='vermelho'&&e.equipe==='pro'))break;}
 const antes=JSON.parse(JSON.stringify(r.dinamicaHistoria));
 const extra=simularDinamicaHistoria(taxas,geradorTecnico('extra'),{estado:antes},{inicio:90,duracao:30,fator:.9});
 assert.deepEqual(r.dinamicaHistoria,antes);
 assert.deepEqual(extra.dinamicaHistoria.disciplina.slice(0,antes.disciplina.length),antes.disciplina);
 for(const p of antes.participantes.filter(p=>p.expulso))assert.equal(extra.dinamicaHistoria.participantes.find(x=>x.id===p.id).fim,p.fim);
 assert.ok(extra.finalizacoes.every(f=>f.minuto>90&&f.minuto<=120));
 assert.equal(extra.dinamicaHistoria.ate,120);
 assert.throws(()=>simularDinamicaHistoria(taxas,()=>.5,{estado:extra.dinamicaHistoria},{inicio:90,duracao:30}));
});

test('sem folha, disciplina e placar continuam ordenados sem inventar nome de atleta',()=>{
 const j=jogar('sem-elenco',null);assert.ok(j.cronologia.every((e,i)=>!i||e.minuto>=j.cronologia[i-1].minuto));
 assert.ok(j.dinamicaHistoria.disciplina.every(e=>e.atleta===null));
 if(j.cronologia.length){assert.equal(j.cronologia.at(-1).golsCasa,j.golsCasa);assert.equal(j.cronologia.at(-1).golsFora,j.golsFora);}
 assert.deepEqual(JSON.parse(JSON.stringify(j)),j);
});

test('arquivo mantém dinâmica, cartões individuais, expulsão e minutos sem reconstruir partida',()=>{
 const j={...jogar(9),rodada:1};const edicao={jogos:compactarJogos([j],{arquivarSumulas:true})};
 const [lido]=jogosDaEdicao(JSON.parse(JSON.stringify(edicao)));
 for(const k of ['dinamicaHistoria','cronologia','lancesAtletas','participantesHistoria'])assert.deepEqual(lido[k],j[k]);
 assert.equal(registrarPartidaHistoria(lido,['nova']),lido);
});

test('fechamento anual soma cartões do clube controlado e arquivo do atleta preserva contagem por competição',()=>{
 const j=jogar(12),antes={jogadores:elenco},card={ano:2030,clube:'A',posicao:1,liga:'brasileirao',confrontos:[{rodada:1,registroPartida:j}],classificacoesMundo:{brasileirao:{jogos:[],classificacao:[]}}};
 const mundo=estatisticasDasPartidas(structuredClone(antes),antes,card,'teste',{arquivarLances:true,zerarSemPartidas:true});
 for(const p of mundo.jogadores){const f=j.lancesAtletas[0];if(!f.ids.includes(p.id))continue;assert.equal(p.amarelos,f.cartoes.amarelos.filter(id=>id===p.id).length);assert.equal(p.vermelhos,f.cartoes.vermelhos.filter(id=>id===p.id).length);}
 const c={nome:'Treinador',tecnico:{fase:'resultado'},mundo};registrarMundoVivo(c,card,{antesMundo:antes});const salvo=c.tecnico.universo;
 for(const p of mundo.jogadores){const h=historicoAtleta(salvo.atletas[p.id]);if(!p.porCompeticao?.length)continue;assert.equal(h[0].porCompeticao[0].amarelos,p.porCompeticao[0].amarelos);}
});

test('qualidade do banco muda as chances posteriores sem reescrever os lances anteriores à troca',()=>{
 let diferentes=0;
 for(let seed=0;seed<100;seed++){
  const jogo=ovr=>simularDinamicaHistoria(taxas,geradorTecnico(`comparar|${seed}`),ctx(seed,{...folha,banco:folha.banco.map(p=>({...p,ovr}))}),{disciplina:SEM_CARTOES});
  const forte=jogo(99),fraco=jogo(30),inicio=forte.dinamicaHistoria.substituicoes[0].minuto;
  assert.deepEqual(forte.finalizacoes.filter(f=>f.minuto<inicio),fraco.finalizacoes.filter(f=>f.minuto<inicio));
  if(JSON.stringify(forte.finalizacoes)!==JSON.stringify(fraco.finalizacoes))diferentes++;
 }
 assert.ok(diferentes>20,'as taxas alteradas precisam chegar ao sorteio das chances');
});

test('cartões da partida trazem motivo, sem mudar os demais sorteios',async()=>{
 const {motivoCartaoHistoria,MOTIVOS_CARTAO_HISTORIA}=await import('../src/simulacao/dinamicaPartidaHistoria.js');
 const a=motivoCartaoHistoria('s1',30,'pro','amarelo'),b=motivoCartaoHistoria('s1',30,'pro','amarelo');
 assert.equal(a,b);assert.ok(MOTIVOS_CARTAO_HISTORIA.amarelo.includes(a));
 for(let m=1;m<=90;m++){
  assert.notEqual(motivoCartaoHistoria('g',m,'contra','amarelo','GOL'),'simulação');
  assert.notEqual(motivoCartaoHistoria('g',m,'contra','vermelho','GOL'),'mão na linha do gol');
 }
 assert.equal(motivoCartaoHistoria('s',1,'pro','azul'),null);
});
