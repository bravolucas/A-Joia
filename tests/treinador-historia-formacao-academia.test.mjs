import test from 'node:test';
import assert from 'node:assert/strict';
import {potencialNewgenHistoria,atualizarAcademiasV2} from '../src/treinador/baseFormacaoV2.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {prepararGestaoTecnico,negociarElencoTecnico,consultarPromocaoBaseHistoria,consultarInvestimentoBaseHistoria} from '../src/treinador/mercadoTecnico.js';
test('distribuição equilibrada preserva raridade e respeita as cinco faixas aprovadas',()=>{
 for(const estrutura of [30,55,95]){
  const rng=geradorTecnico('amostra-'+estrutura),f=(estrutura-30)/65;
  const raro=.003+.007*f,destaque=.03+.045*f,bom=.175+.185*f,util=.385+.06*f;
  const esperado=[1-raro-destaque-bom-util,util,bom,destaque,raro],contagem=[0,0,0,0,0],n=30000;
  for(let i=0;i<n;i++){
   const p=potencialNewgenHistoria(rng,estrutura);assert.ok(p>=44&&p<=99);
   contagem[p<=61?0:p<=70?1:p<=81?2:p<=91?3:4]++;
  }
  assert.ok(contagem[4]>=40&&contagem[4]<=400,'raridade original violada');
  for(let i=0;i<5;i++){
   const e=esperado[i],sigma=Math.sqrt(e*(1-e)/n);
   assert.ok(Math.abs(contagem[i]/n-e)<=5*sigma+.001,'faixa '+i+' estrutura '+estrutura+': '+contagem[i]/n+' vs '+e);
  }
  assert.ok(contagem[0]+contagem[1]>n*.5,'maioria deve permanecer em potencial até 70');
 }
});
const pronto=()=>prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
test('promoção mantém identidade e contrato; repetição não duplica atleta',()=>{
 const c=pronto(),a=c.mundo.academiasV2.Avaí,p=a.candidatos[0],q=consultarPromocaoBaseHistoria(c,p.id);assert.equal(q.status,'negociavel',q.motivo);
 const r=negociarElencoTecnico(c,'promocao-base-historia',p.id,{cotacao:q});assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(r.mundo.jogadores.filter(j=>j.id===p.id).length,1);assert.equal(r.mundo.jogadores.find(j=>j.id===p.id).contrato,3);assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo);
 assert.ok(!r.mundo.academiasV2.Avaí.candidatos.some(j=>j.id===p.id));assert.ok(r.mundo.academiasV2.Avaí.promocoes.some(j=>j.id===p.id&&j.manual));assert.equal(negociarElencoTecnico(r,'promocao-base-historia',p.id,{cotacao:q}).tecnico.avisoGestao.erro,true);
});
test('investimento descontado uma vez e estrutura só muda no ano seguinte',()=>{
 let c=pronto();const q0=consultarInvestimentoBaseHistoria(c);assert.ok(Number.isFinite(q0.custo));
 c={...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,saldo:q0.custo+500}}};const q=consultarInvestimentoBaseHistoria(c);assert.equal(q.status,'negociavel');
 const r=negociarElencoTecnico(c,'investimento-base-historia','estrutura',{cotacao:q});assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(r.tecnico.gestao.saldo,500);assert.equal(r.mundo.academiasV2.Avaí.estrutura,q.estrutura);
 assert.equal(negociarElencoTecnico(r,'investimento-base-historia','estrutura',{cotacao:q}).tecnico.avisoGestao.erro,true);
 const args={jogadores:r.mundo.jogadores,academias:r.mundo.academiasV2,clubes:[{nome:'Avaí',liga:'brasileirao',forca:65}],historia:true};
 const antes=atualizarAcademiasV2({...args,ano:2030});assert.equal(antes.academias.Avaí.estrutura,q.estrutura);
 const depois=atualizarAcademiasV2({...args,ano:2031});assert.equal(depois.academias.Avaí.estrutura,q.alvo);assert.equal(depois.academias.Avaí.projetoEstrutura,null);
});
