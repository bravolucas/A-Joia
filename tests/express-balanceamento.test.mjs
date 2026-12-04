import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
test('Express: 60 carreiras completas com três estratégias de mercado e raridade de premiações',()=>{
 let temporadas=0,mercados=0,vencedores=0,premios=0,geracionais=0;
 for(let i=0;i<60;i++){
  let s=criarCarreiraExpress({codigo:'validacao-express-dez-'+i,nome:'Atleta',nac:['BRA','ENG','POR','ARG','JAP','FRA'][i%6],posicao:POSICOES[i%POSICOES.length].id},cat);
  const classe=s.perfil.classe;
  if(classe==='generacional')geracionais++;
  s=avancarCarreiraExpress(s,{tipo:'clube',clube:s.ofertas[i%3].clube},cat);
  let bolas=0;
  for(let j=0;j<24;j++){
   s=avancarCarreiraExpress(s,{tipo:'simular',treino:['equilibrio','evolucao','ataque','preservar'][i%4]},cat);
   temporadas++;
   assert.equal(s.etapa,'resumo');assert.equal(s.temporadas.length,j+1);
   assert.equal(s.perfil.idade,17+j);assert.ok(s.perfil.ovr<=s.perfil.potencial);
   const c=s.temporadas.at(-1);
   assert.equal(c.jogos,c.porCompeticao.reduce((n,p)=>n+p.jogos,0));assert.ok(c.cleanSheets<=c.jogos);
   for(const t of c.titulos)assert.ok(c.porCompeticao.some(p=>p.nome===t.nome&&p.jogos>0),'Título pessoal exige participação na competição');
   const vagas=Object.values(s.vagas).flat();
   assert.equal(vagas.length,140);assert.equal(new Set(vagas).size,140);
   const premio=c.premios.some(p=>p.nome==='Bola de Ouro');
   if(premio){assert.equal(c.bolaOuro.posicao,1);bolas++;}
   s=avancarCarreiraExpress(s,{tipo:'continuar'},cat);
   if(j===23){assert.equal(s.etapa,'fim');continue;}
   mercados++;assert.equal(s.etapa,'mercado');assert.ok(s.ofertas.length>=1&&s.ofertas.length<=3);
   let destino=s.clube;
   if(i%3===1)destino=s.ofertas.reduce((a,b)=>b.forca>a.forca?b:a).clube;
   else if(i%3===2){
    const atual=CLUBES.find(c=>c.nome===s.clube);
    const melhor=s.ofertas.find(o=>Math.abs(o.forca-s.perfil.ovr+1)<Math.abs(atual.forca-s.perfil.ovr+1));
    if(melhor)destino=melhor.clube;
   }
   if(destino===s.clube&&s.renovacao?.obrigatorio)destino=s.ofertas[0].clube;
   s=avancarCarreiraExpress(s,{tipo:'clube',clube:destino},cat);
   assert.equal(s.clube,destino);
  }
  if(bolas)vencedores++;
  premios+=bolas;
  assert.equal(s.perfil.idade,40);
  assert.equal(s.totais.jogos,s.temporadas.reduce((n,c)=>n+c.jogos,0));
 }
 assert.equal(temporadas,1440);assert.equal(mercados,1380);
 // Limites amplos para detectar premiação impossível ou banal, sem congelar resultados exatos.
 assert.ok(geracionais>=1);
 assert.ok(vencedores>=1&&vencedores<=15,'A Bola de Ouro deve ser alcançável, mas rara.');
 assert.ok(premios<=60,'Evitar concentração excessiva de prêmios.');
});
