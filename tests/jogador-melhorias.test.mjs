import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {TOTAL_CARREIRAS_MELHORIAS} from '../scripts/agregar-jogador-melhorias.mjs';
import { anosSeguidosNoClube, ANOS_FIDELIDADE, aplicarMomento, contextoMomento, criarJogador, aposentar, simularCarreiraAutomatica } from '../src/jogador/rapido.js';
import { extrairConquistasMuseu } from '../src/museu/museu.js';
import { iniciarCarreiraTecnico, memoriaJogadorTecnico } from '../src/treinador/tecnico.js';
import { CLASSICOS, LIGAS } from '../src/dados/data.js';
import { jogosDaEdicao, compactarJogos, resumirTabelas } from '../src/simulacao/mundoVivo.js';
import { definirRivalTecnico } from '../src/treinador/momentosTecnico.js';

test('fidelidade conta só anos seguidos no mesmo clube, sem empréstimo', () => {
  const c = { temporadas: [{ clube: 'Bahia' }, { clube: 'Santos' }, { clube: 'Santos', emprestado: true }, { clube: 'Santos' }, { clube: 'Santos' }] };
  assert.equal(anosSeguidosNoClube(c, 'Santos'), 2);
  assert.equal(anosSeguidosNoClube(c, 'Bahia'), 0);
  assert.equal(ANOS_FIDELIDADE, 4);
});

test('clássico avulso legado é descartado sem alterar títulos, estatísticas ou destaques', () => {
  for(const mini of ['penalti','passe','cabeceio','decisao']){
    const card={titulos:[],destaques:[],gols:8,assist:5,momentos:[],pendente:{tipo:'classico',mini},filaMomentos:[{tipo:'classico',mini:'passe'},{tipo:'continental',mini:'penalti'}]};
    for(const acertou of [true,false]){
      const ok=aplicarMomento(card,acertou);
      assert.deepEqual(ok,{...card,pendente:{tipo:'continental',mini:'penalti'},filaMomentos:[]});
    }
  }
});

// Depois de fechar a temporada, os placares permanecem no arquivo compacto
// do universo. A classificação resumida intencionalmente não contém jogos.
function contarTemporadasComClassico(c){
 const edicoes=new Map((c.universo?.edicoes||[]).filter(e=>e.tipo==='liga').map(e=>[JSON.stringify([e.ano,e.nome]),e]));
 return c.temporadas.filter(t=>{
  const edicao=edicoes.get(JSON.stringify([t.ano,LIGAS[t.ligaId]?.nome||t.ligaId]));
  const jogos=edicao?jogosDaEdicao(edicao,{incluirSumulas:false}):t.classificacoesMundo?.[t.ligaId]?.jogos||[];
  return jogos.some(j=>(j.casa===t.clube||j.fora===t.clube)&&CLASSICOS.some(par=>par.includes(j.casa)&&par.includes(j.fora)));
 }).length;
}

test('contagem de clássicos usa placares arquivados e não a tabela resumida',()=>{
 const [casa,fora]=CLASSICOS[0],ligaId='brasileirao',ano=2030;
 const jogos=[{casa,fora,rodada:1,golsCasa:2,golsFora:1}];
 const c={temporadas:[{ano,clube:casa,ligaId,classificacoesMundo:resumirTabelas({[ligaId]:{jogos,classificacao:[]}})}],
  universo:{edicoes:[{ano,nome:LIGAS[ligaId].nome,tipo:'liga',jogos:compactarJogos(jogos)}]}};
 assert.equal(c.temporadas[0].classificacoesMundo[ligaId].jogos,undefined);
 assert.equal(contarTemporadasComClassico(c),1);
 assert.equal(contarTemporadasComClassico({...c,universo:{edicoes:[]}}),0);
 assert.equal(contarTemporadasComClassico({...c,temporadas:[{...c.temporadas[0],ano:2031}]}),0);
 assert.equal(contarTemporadasComClassico({...c,temporadas:[{...c.temporadas[0],clube:'Clube fora do confronto'}]}),0);
});

// No CI, os índices 0..23 são repartidos por módulo. A verificação GLOBAL
// original é repetida após juntar os relatórios, nunca substituída por
// medianas ou limiares de cada partição isolada.
const PARTES=Number(process.env.A_JOIA_MELHORIAS_PARTES||1);
const PARTE=Number(process.env.A_JOIA_MELHORIAS_PARTE||1);
if(!Number.isInteger(PARTES)||!Number.isInteger(PARTE)||PARTES<1||
  TOTAL_CARREIRAS_MELHORIAS%PARTES!==0||PARTE<1||PARTE>PARTES)
  throw new Error('Partição do teste de 24 carreiras inválida.');

test('carreiras automáticas: teto suave, clássicos e fidelidade aparecem', () => {
  const picos = [],resultados=[];
  let classicos = 0, fieis = 0;
  for (let i = 0; i < TOTAL_CARREIRAS_MELHORIAS; i++) {
    if(i%PARTES!==PARTE-1)continue;
    const c = simularCarreiraAutomatica({ nome: 'T' + i, nac: 'BRA', posicao: ['ATA', 'MEI', 'ZAG', 'GOL'][i % 4], personalidade: 'equilibrado', origem: 'base', pe: 'destro', numero: 10, ritmo: 'normal', codigo: 'MELHORIAS' + i });
    const pico=Math.max(...c.temporadas.map(t=>t.ovr||0));
    assert.ok(c.temporadas.every(t=>!(t.momentos||[]).some(m=>m.tipo==='classico')),'nenhum clássico avulso na carreira automática');
    const classicosAtleta=contarTemporadasComClassico(c);
    const fieisAtleta=c.temporadas.filter(t => t.fidelidade).length;
    picos.push(pico);classicos+=classicosAtleta;fieis+=fieisAtleta;
    resultados.push({indice:i,codigo:'MELHORIAS'+i,pico,classicos:classicosAtleta,fieis:fieisAtleta});
  }
  assert.equal(resultados.length,TOTAL_CARREIRAS_MELHORIAS/PARTES);
  if(PARTES===1){
    // O teste local original continua cobrindo as mesmas 24 carreiras,
    // as mesmas métricas e os MESMOS critérios (mediana global e ambos >0).
    picos.sort((a,b)=>a-b);
    assert.ok(picos[picos.length>>1]<=90,`mediana ${picos[picos.length>>1]}`);
    assert.ok(classicos>0&&fieis>0,`${classicos} clássicos, ${fieis} anos de fidelidade`);
    return;
  }
  mkdirSync('resultados-auditoria',{recursive:true});
  writeFileSync(`resultados-auditoria/jogador-melhorias-parte-${PARTE}.json`,
    JSON.stringify({tipo:'jogador-melhorias-v1',total:TOTAL_CARREIRAS_MELHORIAS,
      parte:PARTE,partes:PARTES,resultados},null,2));
});

test('museu guarda uma camisa por clube defendido; ídolo só com torcida', () => {
  const c = { museuId: 'x', nome: 'Camisa', lista: [], torcida: { Santos: 80, Bahia: 40 }, totais: {}, titulos: {},
    temporadas: [{ clube: 'Bahia', ano: 2026, numero: 7 }, { clube: 'Santos', ano: 2027, numero: 10 }, { clube: 'Santos', ano: 2028, numero: 10 }] };
  const camisas = extrairConquistasMuseu(c).filter(r => r.categoria === 'camisas');
  assert.deepEqual(camisas.map(x => x.nome).sort(), ['Bahia', 'Santos']);
  assert.equal(camisas.find(x => x.nome === 'Santos').historia.idolo, true);
  assert.ok(!camisas.find(x => x.nome === 'Bahia').historia.idolo);
  assert.deepEqual(camisas.find(x => x.nome === 'Santos').historia.anos, [2027, 2028]);
  assert.ok(extrairConquistasMuseu(c).some(r => r.id === 'idolo'));
});

test('memória de jogador vai para o banco: auxiliar e rival de geração', () => {
  const j = { ...aposentar({ ...criarJogador({ nome: 'Memória', nac: 'BRA', posicao: 'ATA', personalidade: 'equilibrado', origem: 'base', pe: 'destro', numero: 10, ritmo: 'normal', codigo: 'MEMORIA' }), idade: 38 }) };
  j.rival = { ...(j.rival || {}), nome: 'Ivo Rival' };
  j.jornada = { ...(j.jornada || {}), duplas: [{ nome: 'Beto Parceiro', clube: 'Bahia', conexao: 3, temporadas: 4 }] };
  const m = memoriaJogadorTecnico(j);
  assert.equal(m.auxiliar.nome, 'Beto Parceiro');
  const c = iniciarCarreiraTecnico(j);
  assert.equal(c.tecnico.memoriaJogador.rival.nome, 'Ivo Rival');
  assert.equal(c.tecnico.moral, 53);
  const r = definirRivalTecnico(c.tecnico, [{ nome: 'Flamengo', elenco: 86 }, { nome: 'Bahia', elenco: 71 }]);
  assert.equal(r.nome, 'Ivo Rival');
  assert.equal(r.rivalDeGeracao, true);
});
