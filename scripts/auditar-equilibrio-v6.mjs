// Comparação pareada: mesma identidade, clube inicial e estratégia, com/sem ciclos.
import {CLUBES,LIGAS,POSICOES,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {simularLigaExpress} from '../src/jogador/express/motorAnual.js';
import {fasesClubesExpress,aplicarFasesClubesExpress} from '../src/jogador/express/fasesClubes.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const media=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(3);
const resultados=[];
for(const versao of [1,2]){
 const carreiras=[];
 for(let i=0;i<12;i++){
  let e=criarCarreiraExpress({codigo:'comparativo-v6-'+i,nome:'Atleta '+i,nac:['BRA','ENG','ARG','POR'][i%4],posicao:['ATA','MC','ZAG','GOL'][Math.floor(i/3)]},cat);
  e=avancarCarreiraExpress({...e,equilibrioVersao:versao},{tipo:'clube',clube:e.ofertas[i%3].clube},cat);
  let janelasVazias=0;
  for(let j=0;j<24;j++){
   e=avancarCarreiraExpress(e,{tipo:'simular',treino:'equilibrio'},cat);
   if(e.temporadas.length!==j+1)throw Error('Temporada duplicada ou perdida');
   const m=avancarCarreiraExpress(e,{tipo:'continuar'},cat);
   if(j===23){if(m.etapa!=='fim')throw Error('Fim inválido');break;}
   if(!m.ofertas.length)janelasVazias++;
   const destino=i%3===0?e.clube:i%3===1?(m.ofertas.reduce((a,b)=>!a||b.forca>a.forca?b:a,null)?.clube||e.clube):(m.ofertas.find(o=>o.forca<=e.perfil.ovr+2)?.clube||e.clube);
   e=avancarCarreiraExpress(e,{tipo:'clube',clube:destino},cat);
  }
  carreiras.push({titulos:e.temporadas.reduce((a,t)=>a+t.titulos.length,0),pico:e.perfil.pico,final:e.perfil.ovr,jogos:e.totais.jogos,bolas:e.temporadas.filter(t=>t.premios.some(p=>p.nome==='Bola de Ouro')).length,janelasVazias});
 }
 const ligas=[];
 for(const id of ['brasileirao','espanha','alemanha','franca']){
  const clubes=CLUBES.filter(c=>c.liga===id),campeoes={};let fases={};
  for(let j=0;j<200;j++){
   const seed='auditoria-'+id+'-'+j;
   if(versao===2)fases=fasesClubesExpress({clubes,anterior:fases,semente:seed});
   const r=simularLigaExpress({clubes:versao===2?aplicarFasesClubesExpress(clubes,fases):clubes,semente:seed});
   campeoes[r.campeao]=(campeoes[r.campeao]||0)+1;
  }
  ligas.push({id,campeoesDistintos:Object.keys(campeoes).length,maisFrequentes:Object.entries(campeoes).sort((a,b)=>b[1]-a[1]).slice(0,5)});
 }
 resultados.push({versao,carreiras:12,temporadas:288,titulosMedios:media(carreiras.map(c=>c.titulos)),semTitulos:carreiras.filter(c=>!c.titulos).length,picoMedio:media(carreiras.map(c=>c.pico)),ovrFinalMedio:media(carreiras.map(c=>c.final)),janelasVazias:carreiras.reduce((s,c)=>s+c.janelasVazias,0),bolas:carreiras.reduce((s,c)=>s+c.bolas,0),ligas});
}
console.log(JSON.stringify(resultados,null,2));
