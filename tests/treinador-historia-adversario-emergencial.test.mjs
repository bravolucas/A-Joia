import test from 'node:test';
import assert from 'node:assert/strict';
import {folhaEmergencialAdversarioHistoria,totalElegiveisAdversarioHistoria} from '../src/treinador/adversarioEmergencialHistoria.js';
import {iniciarSessaoPartidaHistoria,avancarSessaoPartidaHistoria,resultadoSessaoPartidaHistoria} from '../src/treinador/sessaoPartidaHistoria.js';
import {PARAMETROS_DISCIPLINA_HISTORIA as D,criarEstadoDinamicoHistoria,taxasDinamicasHistoria} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {atualizarAcademiasV2} from '../src/treinador/baseFormacaoV2.js';
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'];
const p=(id,clubeNome,posicao,idade=25)=>({id,nome:id,clubeNome,posicao,ovr:75,potencial:85,idade,liga:'brasileirao',contrato:3,salario:10});
const tecnico={clube:'A',liga:'brasileirao',modalidade:'historia',motorTecnicoVersao:2,ano:2030};
const equipe=(nome,n)=>vagas.slice(0,n).map((pos,i)=>p(nome+i,nome,pos));
const fixture=(a,b,base=[])=>({tecnico,mundo:{elencosCompletos:true,jogadores:[...equipe('A',a),...equipe('B',b)],academiasV2:{A:{candidatos:[]},B:{candidatos:base}}}});
const sem={...D,amareloPorMinuto:0,vermelhoPorMinuto:0,lesaoPorMinuto:0};
const contexto=c=>({escalacao:folhaEmergencialAdversarioHistoria(c,'A'),escalacaoAdversariaHistoria:folhaEmergencialAdversarioHistoria(c,'B'),pro:'A',contra:'B',semente:'teste'});
test('W.O. de ambos os lados e proteção de cadastro legado',()=>{
 for(const [a,b,pro,contra] of [[11,6,3,0],[6,11,0,3],[6,6,0,0],[11,0,3,0]]){
  const c=fixture(a,b),s=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria({pro:0,contra:0},contexto(c)),15,sem);
  const r=resultadoSessaoPartidaHistoria(s);
  assert.deepEqual([r.pro,r.contra],[pro,contra]);assert.equal(s.estado.ate,0);assert.deepEqual(r.finalizacoes,[]);
 }
 const c=fixture(11,2);assert.equal(folhaEmergencialAdversarioHistoria({...c,mundo:{...c.mundo,elencosCompletos:false}},'B'),null);
});
test('base torna adversário elegível e desvantagem numérica é simétrica',()=>{
 const c=fixture(11,6,[p('base','B','ATA',17)]),ctx=contexto(c);
 assert.equal(totalElegiveisAdversarioHistoria(ctx.escalacaoAdversariaHistoria),7);
 const s=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria({pro:0,contra:0},ctx),90,sem);
 assert.equal(s.estado.ate,90);assert.equal(s.estado.encerramento,undefined);assert.equal(s.estado.oponentes.length,7);
 const taxas={pro:1.2,contra:1.2},plenas=taxasDinamicasHistoria(taxas,criarEstadoDinamicoHistoria(contexto(fixture(11,11))),1,sem);
 const reduzidas=taxasDinamicasHistoria(taxas,criarEstadoDinamicoHistoria(ctx),1,sem);
 assert.ok(reduzidas.pro>plenas.pro);assert.ok(reduzidas.contra<plenas.contra);
});
test('academia História não inventa profissionais para posições vazias; mérito IA respeita orçamento',()=>{
 const clube={nome:'B',liga:'brasileirao',forca:70};
 const base=p('base','B','ATA',19);
 const args={jogadores:equipe('B',5),clubes:[clube],academias:{B:{estrutura:65,ultimoAno:2029,candidatos:[base],promocoes:[]}},ano:2030,historia:true};
 const semPromocao=atualizarAcademiasV2(args);
 assert.equal(semPromocao.jogadores.length,5);assert.ok(semPromocao.academias.B.candidatos.some(p=>p.id==='base'));
 const travado=atualizarAcademiasV2({...args,promocaoMeritoIA:{caixa:{B:0},tetos:{B:1}}});
 assert.equal(travado.jogadores.length,5);
 const merito=atualizarAcademiasV2({...args,promocaoMeritoIA:{caixa:{B:10000},tetos:{B:100000}}});
 assert.ok(merito.jogadores.some(p=>p.id==='base'));assert.ok(merito.academias.B.promocoes.some(p=>p.id==='base'&&p.merito));
 const usuario=atualizarAcademiasV2({...args,promocaoMeritoIA:{clubeControlado:'B',caixa:{B:10000},tetos:{B:100000}}});
 assert.equal(usuario.jogadores.length,5);
});
