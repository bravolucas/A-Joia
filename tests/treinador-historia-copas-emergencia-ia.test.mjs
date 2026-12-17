import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararPartidasCopaIAHistoria} from '../src/treinador/copasEmergenciaIAHistoria.js';
import {avancarCopaAutomatica} from '../src/treinador/copasEscolha.js';
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'];
const equipe=(nome,n)=>vagas.slice(0,n).map((posicao,i)=>({id:nome+i,nome:nome+i,clubeNome:nome,posicao,ovr:70,idade:25}));
const fixture=(a,b,extras=[],jovens=[])=>({tecnico:{clube:'X',modalidade:'historia',motorTecnicoVersao:2},mundo:{elencosCompletos:true,jogadores:[...equipe('A',a),...equipe('B',b),...extras],academiasV2:{A:{candidatos:jovens},B:{candidatos:[]}}}});
const campanha=(nome='Copa do Brasil',tamanho=2,ordem=['A','B'])=>({nome,tipo:'copa',ano:2030,motorTecnicoVersao:2,regrasMataMataVersao:1,seed:'teste-emergencia-copa',fase:'mata',tamanho,etapa:0,rodada:0,agendaIA:true,usuario:'X',pool:ordem.map(nome=>({nome,forca:70})),forcas:Object.fromEntries(ordem.map(nome=>[nome,70])),pendenteIA:{ordem,playoff:false},fases:[],eliminados:[]});
test('final automática com W.O. simples ou bilateral não sorteia pênaltis fictícios',()=>{
 for(const [a,b] of [[6,11],[6,6]]){
  const c=fixture(a,b),cp=campanha(),original=JSON.stringify(cp);
  const r=avancarCopaAutomatica(cp,prepararPartidasCopaIAHistoria(c,cp)),j=r.fases[0].jogos[0];
  assert.equal(JSON.stringify(cp),original);assert.equal(r.fase,'fim');
  assert.ok(['A','B'].includes(r.campeao));assert.equal(j.sumula[0].woInicialHistoria,true);
  assert.equal(j.penaltis,undefined);assert.equal(j.lancesAtletas,undefined);
  assert.deepEqual(j.sumula[0].minutos,[]);assert.deepEqual(j.sumula[1].minutos,[]);
  if(a===b){assert.equal(j.desempateAdministrativo,true);assert.deepEqual([j.golsCasa,j.golsFora],[0,0]);}
  else {assert.equal(r.campeao,'B');assert.deepEqual([j.golsCasa,j.golsFora],[0,3]);}
 }
});
test('ida e volta automática mantém resultado administrativo das duas pernas sem repetir partidas',()=>{
 const c=fixture(6,11,[...equipe('C',11),...equipe('D',11)]),cp=campanha('Copa do Brasil',4,['A','B','C','D']);
 const ida=avancarCopaAutomatica(cp,prepararPartidasCopaIAHistoria(c,cp));assert.equal(ida.idaIA.length,2);
 const antes=JSON.stringify(ida.idaIA),volta=avancarCopaAutomatica(ida,prepararPartidasCopaIAHistoria(c,ida));
 const duelo=volta.fases[0].jogos.find(j=>[j.casa,j.fora].includes('A'));
 assert.equal(duelo.vencedor,'B');assert.equal(duelo.partidas.length,2);
 assert.deepEqual(duelo.partidas.map(j=>j.sumula.find(f=>f?.woInicialHistoria).minutos),[[],[]]);
 assert.equal(JSON.stringify(ida.idaIA),antes);
});
test('base temporária evita W.O. na copa, e modo Express não recebe adaptador',()=>{
 const c=fixture(6,11,[],[{id:'base',nome:'Jovem',clubeNome:'A',posicao:'ATA',ovr:55,idade:17}]),cp=campanha();
 const jogar=prepararPartidasCopaIAHistoria(c,cp);
 const j=jogar({nome:'A',forca:70},{nome:'B',forca:70},()=>({golsCasa:0,golsFora:1,vencedor:'B'}));
 assert.equal(j.sumula[0].titulares,7);assert.ok(j.sumula[0].minutos.includes('base'));assert.equal(j.sumula[0].woInicialHistoria,undefined);
 assert.equal(prepararPartidasCopaIAHistoria({...c,tecnico:{...c.tecnico,modalidade:'express'}},cp),undefined);
});
