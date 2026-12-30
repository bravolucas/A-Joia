import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,POSICOES,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
import {criarCarreiraExpress,criarTreinadorExpress,avancarCarreiraExpress,propostaTecnicoExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES,anoInicio:2027,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
const atleta=(codigo,clube)=>{const s=criarCarreiraExpress({codigo,nome:'Queda',nac:'BRA',posicao:'ZAG',fluxoDireto:true,experiencia:3},cat);return agir({...s,ofertas:[{clube}]},{tipo:'clube-e-simular',clube});};
const divisoes=s=>{const n={};for(const c of CLUBES_EXPRESS){const l=s.divisoes[c.nome]||c.liga;n[l]=(n[l]||0)+1;}return n;};
test('terceiras divisões são só do Express e não repetem clubes do jogo',()=>{
 assert.equal(new Set(CLUBES_EXPRESS.map(c=>c.nome)).size,CLUBES_EXPRESS.length);assert.ok(CLUBES_EXPRESS.length>CLUBES.length);assert.equal(LIGAS.inglaterra3,undefined);
});
for(const [liga,vagas,abaixo] of [['serieB',4,'serieC'],['serieC',4,'serieD'],['inglaterra2',3,'inglaterra3'],['espanha2',4,'espanha3'],['italia2',3,'italia3'],['alemanha2',2,'alemanha3'],['franca2',2,'franca3'],['portugal2',2,'portugal3']])test('quem termina no fim da tabela cai: '+LIGAS_EXPRESS[liga].nome,()=>{
 const base=criarCarreiraExpress({codigo:'x',nome:'X',nac:'BRA',posicao:'ZAG',fluxoDireto:true,experiencia:3},cat),fracos=CLUBES_EXPRESS.filter(c=>(base.divisoes[c.nome]||c.liga)===liga).sort((a,b)=>a.forca-b.forca).slice(0,2);
 let quedas=0;
 for(let k=0;k<12;k++){
  const antes=divisoes(base),clube=fracos[k%2].nome,s=atleta('queda-'+liga+k,clube),t=s.temporadas[0],n=antes[liga];
  assert.equal(t.acesso==='Rebaixamento',t.posLiga>n-vagas,clube+' '+t.posLiga+'º de '+n);
  assert.deepEqual(divisoes(s),antes);
  if(t.acesso==='Rebaixamento'){quedas++;assert.equal(s.divisoes[clube],abaixo);const depois=agir(s,{tipo:'clube-e-simular',clube});if(depois!==s&&depois.temporadas.length===2){assert.equal(depois.temporadas[1].ligaId,abaixo);assert.ok(depois.temporadas[1].posLiga>=1);}}
 }
 if(liga!=='serieC')assert.ok(quedas>0,'nenhuma queda na amostra de '+liga);
});
test('técnico que cai continua podendo treinar o clube na divisão de baixo',()=>{
 for(const [clube,liga] of [['Londrina','serieC'],['Altos','serieD'],['Lincoln City','inglaterra3']]){
  let s=criarTreinadorExpress({codigo:'tec-queda-'+clube,nome:'Prof',nac:'BRA'},cat);
  const m=structuredClone(s.tecnicoExpress.mercadoTecnicosIA);m.postos[clube]={tecnicoId:'usuario',desde:2027};
  s={...s,divisoes:{...s.divisoes,[clube]:liga},tecnicoExpress:{...s.tecnicoExpress,clube,fase:'resumo',mercadoTecnicosIA:m}};
  for(let i=0;i<2&&s.tecnicoExpress.clube===clube;i++){const n=agir(agir(s,{tipo:'clube-tecnico',clube}),{tipo:'simular-tecnico'});assert.equal(n.tecnicoExpress.temporadas.length,i+1,clube);s=JSON.parse(JSON.stringify(n));}
  assert.equal(s.tecnicoExpress.temporadas[0].ligaId,liga);
 }
});
test('convite para o banco: só no fim da carreira, e leva direto à primeira temporada de técnico',()=>{
 let convites=0;
 for(let k=0;k<12;k++){
  const s=atleta('convite-'+k,'Goiás');assert.equal(propostaTecnicoExpress(s,cat),null);
  const v={...s,perfil:{...s.perfil,idade:33+k%7}},o=propostaTecnicoExpress(v,cat);if(!o)continue;convites++;
  const n=[{tipo:'aposentar'},{tipo:'iniciar-tecnico'},{tipo:'clube-tecnico',clube:o.clube},{tipo:'simular-tecnico'}].reduce(agir,v);
  assert.equal(n.etapa,'tecnico');assert.deepEqual(n.temporadas,s.temporadas);assert.equal(n.tecnicoExpress.temporadas[0].clube,o.clube);assert.equal(n.tecnicoExpress.temporadas[0].ano,s.ano);assert.equal(n.tecnicoExpress.temporadas[0].idade,v.perfil.idade);
 }
 assert.ok(convites>=4);
});
test('carreira de técnico com o catálogo completo: queda, espera, seleção e save sem as reservas',()=>{
 let quedas=0,selecao=0,esperas=0;
 for(let k=0;k<3;k++){
  let s=criarTreinadorExpress({codigo:'banco-'+k,nome:'Prof',nac:['BRA','ENG','ESP'][k]},cat);
  for(let i=0;i<14;i++){
   const t=s.tecnicoExpress,sel=t.selecao||(i>6&&t.ofertasSelecao?.[0]?.nac),clube=t.clube||t.ofertas[0]?.clube;
   const n=i===2&&!t.clube||!sel&&!clube?agir(s,{tipo:'aguardar-tecnico'}):agir(agir(s,sel?{tipo:'selecao-tecnico',nac:sel}:{tipo:'clube-tecnico',clube}),{tipo:'simular-tecnico'});
   assert.equal(n.ano,s.ano+1);s=JSON.parse(JSON.stringify(n));
   if(s.tecnicoExpress.temporadas.length===t.temporadas.length)esperas++;else{const a=s.tecnicoExpress.temporadas.at(-1);quedas+=a.acesso==='Rebaixamento';selecao+=a.tipoEquipe==='selecao';if(a.tipoEquipe==='selecao')assert.ok(a.campanhas.length>=1);}
  }
  s=agir({...s,tecnicoExpress:{...s.tecnicoExpress,clube:null,selecao:null,fase:'clube'}},{tipo:'aguardar-tecnico'});
  const guardados=Object.keys(s.tecnicoExpress.universoCompacto.clubes),reservas=new Set(CLUBES_EXPRESS.filter(c=>c.reserva).map(c=>c.nome));
  assert.ok(guardados.filter(n=>reservas.has(n)).every(n=>s.divisoes[n]));
 }
 console.log(JSON.stringify({quedas,selecao,esperas}));assert.ok(quedas>0);
});
