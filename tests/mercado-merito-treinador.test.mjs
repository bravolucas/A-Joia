import test from 'node:test';
import assert from 'node:assert/strict';
import {gerarPropostasTecnico,calcularOvrTecnico,atualizarPropostasCoerentesTecnico} from '../src/treinador/tecnico.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const clubes=(t,i)=>gerarPropostasTecnico(t,geradorTecnico('merito-'+i)).filter(p=>p.tipo==='clube');
const base={clube:'Londrina',clubeReferencia:'Londrina',pais:'Brasil',liga:'serieB',elenco:51,reputacao:45,ano:2027,temporadas:[{ano:2026,clube:'Londrina',liga:'serieB',posicao:6,cumpriuObjetivo:true}],vitorias:17,empates:11,derrotas:10,titulos:0};
const acesso={...base,liga:'brasileirao',ano:2028,reputacao:57,ligasMundo:{Londrina:'brasileirao'},vitorias:42,empates:18,derrotas:16,titulos:1,temporadas:[...base.temporadas,{ano:2027,clube:'Londrina',liga:'serieB',campeao:true,posicao:1,cumpriuObjetivo:true,acesso:{de:'serieB',para:'brasileirao'},titulosConquistados:['Série B']}]};
const frances={clube:'Guingamp',clubeReferencia:'Guingamp',pais:'França',liga:'franca',ligasMundo:{Guingamp:'franca'},elenco:60,reputacao:99,formacaoLoja:5,titulos:6,vitorias:220,empates:20,derrotas:20,ano:2036,temporadas:[...Array.from({length:7},(_,i)=>({ano:2028+i,clube:'Guingamp',liga:'franca',posicao:5,cumpriuObjetivo:true})),{ano:2035,clube:'Guingamp',liga:'franca',posicao:1,campeao:true,cumpriuObjetivo:true,titulosConquistados:['Ligue 1']}]};
test('Londrina: boa campanha oferece progressão; título e acesso abrem primeira divisão',()=>{
 for(let i=0;i<120;i++){
  const a=clubes(base,i),b=clubes(acesso,i);
  assert.ok(a.some(p=>p.progresso),JSON.stringify(a));
  assert.ok(b.some(p=>p.progresso),JSON.stringify(b));
  assert.ok(b.every(p=>!['serieB','serieC','serieD'].includes(p.liga)),JSON.stringify(b));
  assert.ok(b.some(p=>p.liga==='brasileirao'||p.elenco>=60));
  assert.ok(new Set(b.map(p=>p.nome)).size===b.length);
 }
});
test('Guingamp campeão francês: técnico de elite recebe primeira divisão forte, com variedade',()=>{
 assert.ok(calcularOvrTecnico(frances)>=90);
 const nomes=new Set();let exterior=0;
 for(let i=0;i<120;i++){
  const p=clubes(frances,i);assert.ok(p.length>0);
  assert.ok(p.every(x=>!['serieB','serieC','serieD'].includes(x.liga)&&!/2$/.test(x.liga)&&x.elenco>=74),JSON.stringify(p));
  assert.ok(p.some(x=>x.progresso));for(const x of p)nomes.add(x.nome);
  if(p.some(x=>x.pais!=='França'))exterior++;
 }
 assert.ok(nomes.size>=10);assert.ok(exterior>0);
});
test('janela de save anterior é recalculada uma vez sem modificar a carreira',()=>{
 const c={tecnico:{...frances,fase:'resultado',propostasCoerentesVersao:3,propostas:[{nome:'Londrina',liga:'serieB',tipo:'clube',elenco:51}]}};
 const antes=structuredClone(c),novo=atualizarPropostasCoerentesTecnico(c);
 assert.deepEqual(c,antes);assert.deepEqual(novo.tecnico.temporadas,c.tecnico.temporadas);
 assert.equal(novo.tecnico.propostasCoerentesVersao,4);
 assert.ok(novo.tecnico.propostas.filter(x=>x.tipo==='clube').every(x=>x.elenco>=74&&!/2$/.test(x.liga)&&x.liga!=='serieB'));
 assert.deepEqual(atualizarPropostasCoerentesTecnico(novo),novo);
 const contratado={tecnico:{...c.tecnico,clube:'Lyon',propostas:[]}};
 assert.deepEqual(atualizarPropostasCoerentesTecnico(contratado).tecnico.propostas,[]);
 const recusado={tecnico:{...c.tecnico,ultimaNegociacao:{aceita:false},propostas:[]}};
 assert.deepEqual(atualizarPropostasCoerentesTecnico(recusado).tecnico.propostas,[]);
});
test('iniciante sem mérito não recebe acesso automático a gigantes',()=>{
 const t={...base,reputacao:25,temporadas:[],vitorias:0,empates:0,derrotas:0};
 assert.equal(clubes(t,1).some(p=>p.elenco>=80),false);
});
