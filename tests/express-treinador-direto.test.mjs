import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarTreinadorExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {DILEMAS_TECNICO,dilemaTecnicoExpress} from '../src/jogador/express/dilemasTecnico.js';
import {registrarAcervoExpress,lerAcervoExpress} from '../src/jogador/express/acervo.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2027,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
test('treinador direto: carreiras completas, dilemas espaçados e acervo',()=>{
 let dilemas=0,anos=0,demissoes=0;const reps=[],vistos=new Set();
 for(let k=0;k<8;k++){
  let s=criarTreinadorExpress({codigo:'direto-'+k,nome:'Prancheta '+k,nac:['BRA','ENG','ARG','ESP'][k%4]},cat);
  assert.equal(s.tecnicoExpress.idade,35);assert.equal(s.tecnicoExpress.ofertas.length,3);assert.ok(s.tecnicoExpress.ofertas.every(o=>o.forca<80));assert.equal(s.temporadas.length,0);
  while(s.tecnicoExpress.idade<85){
   const t=s.tecnicoExpress,d=dilemaTecnicoExpress(s),plano=['equilibrio','preparacao','continuidade'][s.ano%3];
   if(d){
    assert.ok(!t.temporadas.at(-1).dilema,'nunca em anos seguidos');vistos.add(d.id);
    const a={tipo:'dilema-tecnico',opcao:d.opcoes[(k+s.ano)%2].id,plano},n=agir(s,a);
    assert.deepEqual(agir(s,a),n);assert.equal(n.tecnicoExpress.temporadas.length,t.temporadas.length+1);
    const c=n.tecnicoExpress.temporadas.at(-1);assert.equal(c.clube,t.clube);if(t.ofertas.length)assert.equal(agir(s,{...a,clube:t.ofertas[0].clube}).tecnicoExpress.temporadas.at(-1).clube,t.ofertas[0].clube);assert.equal(c.dilema.id,d.id);assert.equal(c.reputacaoAntes,t.reputacao);
    dilemas++;s=n;
   }else if(t.clube)s=agir(agir(s,{tipo:'clube-tecnico',clube:t.ofertas.length&&s.ano%5===0?t.ofertas[0].clube:t.clube}),{tipo:'simular-tecnico',plano});
   else if(t.ofertas.length)s=agir(agir(s,{tipo:'clube-tecnico',clube:t.ofertas[0].clube}),{tipo:'simular-tecnico',plano});
   else s=agir(s,{tipo:'aguardar-tecnico'});
   anos++;if(s.tecnicoExpress.demitido)demissoes++;
  }
  s=agir(s,{tipo:'aposentar-tecnico'});assert.equal(s.tecnicoExpress.fase,'fim');reps.push(Math.max(...s.tecnicoExpress.temporadas.map(a=>a.reputacaoDepois)));
  const m=new Map(),storage={getItem:x=>m.get(x)??null,setItem:(x,v)=>m.set(x,v)};
  const r=registrarAcervoExpress(s,storage);assert.equal(r.soloTecnico,true);assert.equal(r.encerrada,true);assert.equal(r.cartas.length,0);assert.ok(r.tecnico.cartas.length>0);assert.equal(lerAcervoExpress(storage).carreiras.length,1);
 }
 console.log('BANCO dilemas/carreira',dilemas/8,'tipos',vistos.size,'demissoes/carreira',demissoes/8,'rep maxima',reps.join(' '));
 assert.ok(dilemas/anos>.12&&dilemas/anos<.5);assert.ok(vistos.size>=8);
});
test('dilemas do banco: sempre duas opções e chances que somam 1',()=>{
 for(const d of DILEMAS_TECNICO){assert.equal(d.opcoes.length,2);for(const o of d.opcoes)if(o.resultados.length>1)assert.ok(Math.abs(o.resultados.reduce((n,r)=>n+r.p,0)-1)<1e-9);}
 const s=criarTreinadorExpress({codigo:'x',nome:'X',nac:'BRA'},cat);assert.equal(agir(s,{tipo:'dilema-tecnico',opcao:'enquadrar',plano:'equilibrio'}),s);
});
