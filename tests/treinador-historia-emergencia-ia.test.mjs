import test from 'node:test';
import assert from 'node:assert/strict';
import {elencosParaLigasRapidas,prepararPartidasLigasRapidas} from '../src/jogador/escalacoesLigasRapido.js';
import {planejarReforcosTreinadorIA} from '../src/treinador/planejamentoElencosIA.js';
import {compactarJogos,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
import {estatisticasDasPartidas} from '../src/simulacao/estatisticasMundo.js';
const vagas=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'];
const p=(id,clubeNome,posicao,ovr=75)=>({id,nome:id,clubeNome,posicao,ovr,idade:25,liga:'brasileirao',contrato:clubeNome?3:0,salario:clubeNome?10:0,carreira:{jogos:0,gols:0}});
const equipe=(nome,n=11)=>vagas.slice(0,n).map((pos,i)=>p(nome+i,nome,pos));
const a={nome:'A',liga:'brasileirao',elenco:75},b={...a,nome:'B'};
const proj=lista=>elencosParaLigasRapidas(lista,{atributosHistoria:true});
function jogar(profissionais,jovens=[],emergenciaHistoria=true){
 const elencos={A:[],B:[],...proj(profissionais)},baseTemporaria=proj(jovens);
 const partidas=prepararPartidasLigasRapidas(elencos,'emergencia-ia',{}, {A:{formacao:'4-4-2'},B:{formacao:'4-4-2'}},null,{emergenciaHistoria,baseTemporaria});
 let simulou=false;
 const jogo=partidas.jogar(a,b,1,1,()=>{simulou=true;return {golsCasa:1,golsFora:0};});
 return {...jogo,casa:'A',fora:'B',simulou};
}
test('IA improvisa profissionais antes de chamar a academia',()=>{
 const profissionais=[...equipe('A').filter(x=>x.posicao!=='LE'),p('reserva','A','ZAG'),...equipe('B')],jovens=[p('base','A','LE',60)];
 const j=jogar(profissionais,jovens);assert.equal(j.simulou,true);
 assert.ok(j.sumula[0].minutos.includes('reserva'));assert.ok(!j.sumula[0].minutos.includes('base'));
 assert.equal(j.sumula[0].titulares,11);
});
test('IA utiliza base temporária até atingir sete e não fabrica atletas',()=>{
 const profissionais=[...equipe('A',6),...equipe('B')],jovens=[p('base','A','ATA',60)];
 const j=jogar(profissionais,jovens);assert.equal(j.simulou,true);assert.equal(j.sumula[0].titulares,7);assert.ok(j.sumula[0].minutos.includes('base'));
 assert.ok(!profissionais.some(p=>p.id==='base'));
});
test('W.O. de IA sobrevive à compactação e não produz estatísticas fictícias',()=>{
 const profissionais=[...equipe('A',6),...equipe('B')];
 const j=jogar(profissionais);assert.equal(j.simulou,false);assert.deepEqual([j.golsCasa,j.golsFora],[0,3]);
 assert.equal(j.sumula[0].woInicialHistoria,true);assert.deepEqual(j.sumula[1].minutos,[]);assert.equal(j.lancesAtletas,undefined);
 const [r]=jogosDaEdicao({jogos:compactarJogos([j],{arquivarSumulas:true})});assert.equal(r.sumula[0].woInicialHistoria,true);
 const mundo={temporada:1,jogadores:profissionais},card={ano:2030,clube:'C',liga:'brasileirao',classificacoesMundo:{brasileirao:{jogos:[r]}}};
 const n=estatisticasDasPartidas(mundo,mundo,card,'teste',{separarClubesHistoria:true});
 assert.ok(n.jogadores.every(p=>p.jogos===0&&p.gols===0&&p.carreira.jogos===0));
 assert.equal(jogar(profissionais,[],false).simulou,true);
});
test('agentes livres reais de qualquer posição evitam insuficiência; sem salário disponível não assinam',()=>{
 const executar=(teto,controlado=null)=>{
  const jogadores=[...equipe('A',6),...equipe('B'),...Array.from({length:5},(_,i)=>p('livre'+i,null,'MC',40+i))],caixa={A:0,B:0},projetos={A:{teto},B:{teto:0}};
  const n=jogadores.length;
  const negocios=planejarReforcosTreinadorIA({jogadores,clubes:[{...a,forca:75},{...b,forca:75}],caixa,projetos,clubeControlado:controlado,ano:2030,temporada:1,historia:true,mover:(p,c)=>{p.clubeNome=c.nome;p.contrato=3;}});
  assert.equal(jogadores.length,n);assert.equal(caixa.A,0);return {negocios,jogadores};
 };
 const r=executar(100000);assert.equal(r.negocios.length,5);assert.ok(r.negocios.every(x=>x.motivo==='emergencia-numerica'&&x.valor===0));assert.equal(r.jogadores.filter(p=>p.clubeNome==='A').length,11);
 assert.equal(executar(1).negocios.length,0);assert.equal(executar(100000,'A').negocios.length,0);
});