import test from 'node:test';
import assert from 'node:assert/strict';
import {compactarRegistroHistoria,expandirRegistroHistoria} from '../src/simulacao/codecRegistroHistoria.js';
import {compactarJogos,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
import {taxasDinamicasHistoria,PARAMETROS_DISCIPLINA_HISTORIA as D} from '../src/simulacao/dinamicaPartidaHistoria.js';
const folha={clube:'A',titulares:[{vaga:'GOL',jogador:{id:'1',nome:'Atleta',ovr:80}}],banco:[]};
const jogo={partidaId:'teste',casa:'A',fora:'B',golsCasa:1,golsFora:0,rodada:1,escalacao:folha,finalizacoes:[{time:'A',minuto:12,desfecho:'gol',xg:.16}],cronologia:[{tipo:'gol',time:'A',minuto:12}],dinamicaHistoria:{escalacao:JSON.parse(JSON.stringify(folha)),disciplina:[],participantes:[{id:'1',vaga:'GOL',inicio:1,fim:90}],ate:90},seriePenaltisHistoria:{vencedor:'A',batidas:[]}};
test('codec não altera o original e reconstrói campos duplicados',()=>{
 const original=JSON.stringify(jogo);
 const r=compactarRegistroHistoria(jogo);
 assert.equal(r.codecHistoria,1);assert.equal(r.dinamicaHistoria.escalacao,undefined);
 assert.deepEqual(expandirRegistroHistoria(JSON.parse(JSON.stringify(r))),Object.fromEntries(['partidaId','cronologia','escalacao','finalizacoes','dinamicaHistoria','seriePenaltisHistoria'].map(k=>[k,jogo[k]])));
 assert.equal(JSON.stringify(jogo),original);
});
test('arquivo preserva escalações diferentes, saves antigos e dados ausentes',()=>{
 const diferente={...jogo,dinamicaHistoria:{...jogo.dinamicaHistoria,escalacao:{...folha,banco:[{id:'r'}]}}};
 const r=compactarRegistroHistoria(diferente);assert.equal(r.codecHistoria,undefined);
 assert.deepEqual(r.dinamicaHistoria.escalacao,diferente.dinamicaHistoria.escalacao);
 const legado={partidaId:'antigo',finalizacoes:[],escalacao:folha};assert.equal(expandirRegistroHistoria(legado),legado);
 assert.equal(compactarRegistroHistoria({}),null);assert.equal(expandirRegistroHistoria(null),null);
});
test('compactação do arquivo nativo preserva histórico e leitura leve',()=>{
 const registros=compactarJogos([jogo,{casa:'B',fora:'C',golsCasa:0,golsFora:0,rodada:2}],{arquivarSumulas:true});
 const [j,b]=jogosDaEdicao({jogos:registros});
 assert.deepEqual(j.escalacao,folha);assert.deepEqual(j.dinamicaHistoria,jogo.dinamicaHistoria);
 assert.deepEqual(j.finalizacoes,jogo.finalizacoes);assert.deepEqual(j.seriePenaltisHistoria,jogo.seriePenaltisHistoria);assert.equal(b.partidaId,undefined);
 assert.equal(jogosDaEdicao({jogos:registros},{incluirSumulas:false})[0].dinamicaHistoria,undefined);
});
test('varredura de cartões, improviso e instruções mantém taxas por minuto',()=>{
 const jogadores=[{vaga:'GOL',inicio:1,fim:44,expulso:true},{vaga:'ZAG',inicio:1,fim:90,goleiroDesde:45}];
 const estado={participantes:[],genericosPro:jogadores,oponentes:[],substituicoes:[],disciplina:[{tipo:'amarelo',equipe:'contra',minuto:20},{tipo:'vermelho',equipe:'pro',minuto:45},{tipo:'vermelho',equipe:'contra',minuto:70}],intervencoes:[{minuto:30,estilo:'atacar'},{minuto:60,estilo:'proteger'}]};
 const taxas={pro:1.4,contra:1.1};
 for(let m=1;m<=90;m++){
  const meus=m>=45?1:0,deles=m>=70?1:0,ataque=m>=60?.88:m>=30?1.12:1,defesa=m>=60?.84:m>=30?1.12:1;
  const r=taxasDinamicasHistoria(taxas,estado,m);
  assert.equal(r.pro,taxas.pro*D.ataqueExpulsao**meus*D.defesaExpulsao**deles*ataque);
  assert.equal(r.contra,taxas.contra*D.ataqueExpulsao**deles*D.defesaExpulsao**meus*defesa*(m>=45?1.35:1));
 }
});
