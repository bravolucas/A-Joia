import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'})),anoInicio:2026};
test('Express independente: carreiras completas e recuperação de estado sem temporadas duplicadas',()=>{
 for(let i=0;i<10;i++){
 let s=criarCarreiraExpress({codigo:'integrado-'+i,nome:'Atleta',nac:['BRA','ENG','POR','ARG','JAP'][i%5],posicao:POSICOES[i%POSICOES.length].id},cat);
 assert.equal(s.ofertas.length,3);
 s=avancarCarreiraExpress(s,{tipo:'clube',clube:s.ofertas[i%3].clube},cat);
 for(let j=0;j<24;j++){
 const acao={tipo:'simular',treino:['equilibrio','evolucao','ataque','preservar'][i%4]};
 const a=avancarCarreiraExpress(s,acao,cat);
 assert.equal(a.etapa,'resumo');assert.equal(a.temporadas.length,j+1);assert.equal(a.ano,2027+j);assert.equal(a.perfil.idade,17+j);
 const c=a.temporadas.at(-1);
 assert.equal(c.jogos,c.porCompeticao.reduce((x,y)=>x+y.jogos,0));
 for(const t of c.titulos)if(t.tipo!=='selecao')assert.ok(c.campanhas.some(x=>x.nome===t.nome&&x.campeao===c.clube));
 assert.equal(avancarCarreiraExpress(a,acao,cat),a);
 if(i===0)assert.deepEqual(a,avancarCarreiraExpress(JSON.parse(JSON.stringify(s)),acao,cat));
 s=avancarCarreiraExpress(JSON.parse(JSON.stringify(a)),{tipo:'continuar'},cat);
 if(j<23){
 assert.equal(s.etapa,'mercado');assert.ok(s.ofertas.length>=1&&s.ofertas.length<=3);
 const anterior=s.clube, escolha=i%2===0?anterior:s.ofertas[i%s.ofertas.length].clube;
 s=avancarCarreiraExpress(s,{tipo:'clube',clube:escolha},cat);
 assert.equal(s.clube,escolha);assert.equal(s.etapa,'decisao');
 }

 }
 assert.equal(s.etapa,'fim');assert.equal(s.perfil.idade,40);
 assert.equal(s.totais.jogos,s.temporadas.reduce((sum,c)=>sum+c.jogos,0));
 }
});
test('Express rejeita escolha não oferecida e não permite aposentar aos 16',()=>{
 const s=criarCarreiraExpress({codigo:'guardas',nome:'Atleta',nac:'BRA',posicao:'ATA'},cat);
 assert.equal(avancarCarreiraExpress(s,{tipo:'clube',clube:'Não oferecido'},cat),s);
 const d=avancarCarreiraExpress(s,{tipo:'clube',clube:s.ofertas[0].clube},cat);
 assert.equal(avancarCarreiraExpress(d,{tipo:'aposentar'},cat),d);
});
