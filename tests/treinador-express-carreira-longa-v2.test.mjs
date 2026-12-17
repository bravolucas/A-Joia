import test from 'node:test';
import assert from 'node:assert/strict';
import {avancarCarreiraExpress as agir} from '../src/jogador/express/carreira.js';
// Catálogo sintético: teste de continuidade do orquestrador, não homologação do catálogo real.
const cat={ligas:{franca:{nome:'Liga Francesa'},franca2:{nome:'Segunda francesa'},brasileirao:{nome:'Brasileirão'},serieB:{nome:'Série B'}},clubes:[],selecoes:Array.from({length:60},(_,i)=>({nac:'N'+i,nome:'Seleção '+i,forca:55+i%37,confederacao:['UEFA','CAF','AFC','CONMEBOL','CONCACAF','OFC'][i%6]}))};
for(const [l,b] of [['franca',72],['franca2',55],['brasileirao',65],['serieB',50]])for(let i=0;i<20;i++)cat.clubes.push({nome:l+' '+i,liga:l,forca:b+i*.55});
function aposentado(seed){
 return {versao:1,etapa:'fim',ano:2046,perfil:{codigo:seed,nome:'Teste',idade:40,ovr:85,pico:95},clube:'franca 19',temporadas:[{ano:2045,clube:'franca 19',titulos:[{nome:'Liga',tipo:'liga'}]}],totais:{jogos:700,gols:200},divisoes:{},transferencias:[],vagas:{},recordes:{}};
}
for(const seed of ['longa-1','longa-2','longa-3'])test('Express: 45 anos com save anual, clubes e seleção — '+seed,()=>{
 let e=aposentado(seed);const legado=JSON.stringify([e.perfil,e.temporadas,e.totais]);let clubes=0,selecoes=0,esperas=0;
 e=agir(e,{tipo:'iniciar-tecnico'},cat);
 for(let i=0;i<45;i++){
  const t=e.tecnicoExpress,ano=e.ano,sel=t.ofertasSelecao?.[0],of=t.ofertas?.[0];
  let acao;
  if(sel&&selecoes<6&&i>1)acao={tipo:'selecao-tecnico',nac:sel.nac};
  else if(t.selecao&&selecoes<6)acao={tipo:'selecao-tecnico',nac:t.selecao};
  else if(of&&(i%3===0||!t.clube))acao={tipo:'clube-tecnico',clube:of.clube};
  else if(t.clube)acao={tipo:'clube-tecnico',clube:t.clube};
  else if(t.selecao)acao={tipo:'selecao-tecnico',nac:t.selecao};
  else acao={tipo:'aguardar-tecnico'};
  e=agir(e,acao,cat);
  if(acao.tipo!=='aguardar-tecnico'){
   assert.equal(e.tecnicoExpress.fase,'decisao');
   e=agir(e,{tipo:'simular-tecnico',plano:['equilibrio','preparacao','continuidade'][i%3]},cat);
   const a=e.tecnicoExpress.temporadas.at(-1);
   assert.equal(a.ano,ano);assert.equal(a.jogos,a.vitorias+a.empates+a.derrotas);
   if(a.tipoEquipe==='selecao')selecoes++;else clubes++;
  }else esperas++;
  assert.equal(e.ano,ano+1);assert.equal(e.tecnicoExpress.idade,41+i);
  assert.equal(JSON.stringify([e.perfil,e.temporadas,e.totais]),legado);
  const u=e.tecnicoExpress.universoCompacto,m=e.tecnicoExpress.mercadoTecnicosIA;
  assert.equal(u.edicoes.length,i+1);
  const ids=Object.values(m.postos).map(p=>p.tecnicoId).filter(Boolean);
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(e.tecnicoExpress.ofertas.every(o=>m.postos[o.clube]?.tecnicoId===null));
  assert.ok(Object.values(u.clubes).every(d=>Number.isFinite(d.caixa)&&d.caixa>=0&&d.divida>=0));
  e=JSON.parse(JSON.stringify(e));
 }
 assert.equal(clubes+selecoes+esperas,45);assert.ok(clubes>0&&selecoes>0);
 assert.equal(e.tecnicoExpress.temporadas.length,clubes+selecoes);
 assert.equal(e.tecnicoExpress.mundoSelecoes.edicoes.length,12);
 e=agir(e,{tipo:'aposentar-tecnico'},cat);assert.equal(e.tecnicoExpress.fase,'fim');
 assert.equal(agir(e,{tipo:'simular-tecnico',plano:'equilibrio'},cat),e);
});
