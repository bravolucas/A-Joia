import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {DILEMAS_EXPRESS} from '../src/jogador/express/dilemas.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
export function carreira(k,escolher,posicao=['ATA','MEI','ZAG','GOL'][k%4]){
 let s=criarCarreiraExpress({codigo:'painel-v3-'+k,nome:'Atleta',nac:['BRA','ENG','ARG','FRA'][k%4],posicao,fluxoDireto:true,experiencia:3},cat);
 const tipos=[];
 s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[escolher?0:2].clube});
 while(s.perfil.idade<40){
  const j=agir(s,{tipo:'continuar'});tipos.push(j.janela);
  let a;
  if(j.janela==='dilema')a={tipo:'dilema',opcao:j.dilema.opcoes[k%2].id};
  else if(j.janela==='emprestimo')a={tipo:'emprestimo',clube:j.ofertas[k%j.ofertas.length].clube};
  else if(j.janela==='retorno')a={tipo:'clube-e-simular',clube:j.dono||s.clube};
  else{const l=[...j.ofertas,...(j.permanencia!==null?[{clube:s.clube,forca:CLUBES.find(c=>c.nome===s.clube).forca}]:[])];
   a={tipo:'clube-e-simular',clube:(escolher?escolher(l,s):l[(s.ano+k)%l.length]).clube};}
  const n=agir(s,a);
  assert.equal(n.temporadas.length,s.temporadas.length+1,j.janela+' avança um ano');
  assert.equal(n.etapa,'resumo');assert.equal(n.perfil.idade,s.perfil.idade+1);
  assert.deepEqual(agir(s,a),n,'determinístico');
  s=JSON.parse(JSON.stringify(n));
 }
 assert.equal(s.temporadas.length,24);assert.equal(agir(s,{tipo:'continuar'}).etapa,'fim');
 return {s,tipos};
}
test('24 carreiras completas com mercado, empréstimo, retorno, fim de contrato e dilema',()=>{
 const conta={};let dil=0;const picos=[],plato=[];
 for(let k=0;k<24;k++){
  const {s,tipos}=carreira(k);
  for(const t of tipos)conta[t]=(conta[t]||0)+1;
  dil+=tipos.filter(t=>t==='dilema').length;
  for(let i=1;i<tipos.length;i++)assert.ok(!(tipos[i]==='dilema'&&tipos[i-1]==='dilema'),'dilemas não se repetem em anos seguidos');
  for(const t of s.temporadas){assert.ok(t.ovrDepois<=97&&t.ovrDepois>=40);if(t.emprestimo)assert.notEqual(t.emprestimo,t.clube);}
  for(let i=1;i<24;i++)assert.equal(s.temporadas[i].ovrAntes,s.temporadas[i-1].ovrDepois,'OVR contínuo de um ano para o outro');
  picos.push(s.temporadas.reduce((a,b)=>b.ovrDepois>a.ovrDepois?b:a).idade);
  plato.push(...s.temporadas.filter(t=>t.idade>=26&&t.idade<=31).map(t=>Math.abs(t.ovrDepois-t.ovrAntes)));
 }
 console.log('JANELAS',conta,'dilemas/carreira',(dil/24).toFixed(1),'pico',(picos.reduce((a,b)=>a+b)/24).toFixed(1),'variação no auge',(plato.reduce((a,b)=>a+b)/plato.length).toFixed(2));
 for(const t of ['mercado','emprestimo','retorno','fim','dilema'])assert.ok(conta[t]>0,'apareceu '+t);
 assert.ok(dil/24>=4&&dil/24<=10);
 assert.ok(plato.reduce((a,b)=>a+b)/plato.length<1.6);
});
test('cada dilema tem ganho e custo coerentes e probabilidades que somam 1',()=>{
 assert.equal(new Set(DILEMAS_EXPRESS.map(d=>d.id)).size,DILEMAS_EXPRESS.length);
 for(const d of DILEMAS_EXPRESS){assert.equal(d.opcoes.length,2);for(const o of d.opcoes){
  if(o.resultados.length>1)assert.ok(Math.abs(o.resultados.reduce((n,r)=>n+r.p,0)-1)<1e-9,d.id);
  if(o.sair)assert.ok(d.destino,d.id);
 }}
});
test('sem a nova experiência o motor antigo não muda de janela',()=>{
 let s=criarCarreiraExpress({codigo:'legado',nome:'Atleta',nac:'BRA',posicao:'ATA',fluxoDireto:true},cat);
 s=agir(s,{tipo:'clube-e-simular',clube:s.ofertas[2].clube});
 for(let i=0;i<8;i++){const j=agir(s,{tipo:'continuar'});assert.equal(j.janela,undefined);assert.equal(agir(s,{tipo:'dilema',opcao:'topar'}),s);s=agir(s,{tipo:'clube-e-simular',clube:j.ofertas[0].clube});}
});
