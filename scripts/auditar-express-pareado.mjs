// Comparação pareada: mesmo atleta, clube inicial e treino; muda apenas a política de mercado.
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {evoluirExpress} from '../src/jogador/express/atleta.js';
import {writeFileSync} from 'node:fs';
const n=Number(process.argv[2]||24);
if(!Number.isInteger(n)||n<1||n>100)throw Error('Amostra inválida');
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(p=>({nome:p.label,nac:p.id,forca:p.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[p.id]||'UEFA'}))};
const politicas=['lealdade','ascensao','minutos'],nacoes=['BRA','ENG','POR','ARG','JAP','FRA'];
const media=a=>a.length?+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(3):null;
const pares=[];
for(let i=0;i<n;i++){
 const base=criarCarreiraExpress({codigo:'pareado-v1-'+i,nome:'Atleta '+i,nac:nacoes[i%6],posicao:POSICOES[i%POSICOES.length].id},cat);
 const inicial=base.ofertas[Math.floor(i/6)%base.ofertas.length];
 const inicio=avancarCarreiraExpress(base,{tipo:'clube',clube:inicial.clube},cat);
 const resultados={};
 for(const politica of politicas){
  let s=JSON.parse(JSON.stringify(inicio)),mudancas=0,subidas=0,descidas=0,janelasVazias=0;
  const anos=[];
  for(let j=0;j<24;j++){
   s=avancarCarreiraExpress(s,{tipo:'simular',treino:'equilibrio'},cat);
   const t=s.temporadas.at(-1);
   if(s.etapa!=='resumo'||s.temporadas.length!==j+1)throw Error('Temporada incompleta');
   anos.push({idade:t.idade??s.perfil.idade-1,ovr:s.perfil.ovr,clube:s.clube,jogos:t.jogos,titulos:t.titulos.length,bola:t.premios.some(p=>p.nome==='Bola de Ouro')});
   s=avancarCarreiraExpress(s,{tipo:'continuar'},cat);
   if(j===23){if(s.etapa!=='fim')throw Error('Fim inválido');break;}
   if(s.etapa!=='mercado')throw Error('Janela ausente');
   if(!s.ofertas.length)janelasVazias++;
   const atual=CLUBES.find(c=>c.nome===s.clube);
   if(!atual)throw Error('Clube não localizado');
   const forca=atual.forca;
   let destino=s.clube;
   if(politica==='ascensao'){
    const candidatas=s.ofertas.filter(o=>o.forca>forca).sort((a,b)=>b.forca-a.forca||a.clube.localeCompare(b.clube));
    if(candidatas.length)destino=candidatas[0].clube;
   }else if(politica==='minutos'){
    const dist=f=>Math.abs(f-(s.perfil.ovr+1));
    const candidatas=s.ofertas.filter(o=>dist(o.forca)<dist(forca)).sort((a,b)=>dist(a.forca)-dist(b.forca)||a.clube.localeCompare(b.clube));
    if(candidatas.length)destino=candidatas[0].clube;
   }
   if(destino!==s.clube){mudancas++;const oferta=s.ofertas.find(o=>o.clube===destino);if(oferta.forca>forca)subidas++;if(oferta.forca<forca)descidas++;}
   s=avancarCarreiraExpress(s,{tipo:'clube',clube:destino},cat);
   if(s.clube!==destino||s.etapa!=='decisao')throw Error('Escolha inválida');
  }
  resultados[politica]={pico:s.perfil.pico,ovrFinal:s.perfil.ovr,jogos:anos.reduce((a,t)=>a+t.jogos,0),titulos:anos.reduce((a,t)=>a+t.titulos,0),bolas:anos.filter(t=>t.bola).length,mudancas,subidas,descidas,janelasVazias,anos};
 }
 pares.push({codigo:base.perfil.codigo,potencial:base.perfil.potencial,classe:base.perfil.classe,posicao:base.perfil.posicao,clubeInicial:inicial.clube,resultados});
}
const campos=['pico','ovrFinal','jogos','titulos','bolas','mudancas','subidas','descidas','janelasVazias'];
const resumo=Object.fromEntries(politicas.map(p=>[p,Object.fromEntries(campos.map(k=>[k,media(pares.map(c=>c.resultados[p][k]))]))]));
const diferencas=Object.fromEntries(politicas.slice(1).map(p=>[p,Object.fromEntries(campos.map(k=>{const d=pares.map(c=>c.resultados[p][k]-c.resultados.lealdade[k]);return [k,{media:media(d),melhor:d.filter(v=>v>0).length,igual:d.filter(v=>v===0).length,menor:d.filter(v=>v<0).length}]}))]));
// Experimento controlado de envelhecimento: mesmos OVR, potencial, nota, minutos e seeds.
const envelhecimento=[];
for(const posicao of ['ATA','MC','ZAG','GOL'])for(const treino of ['equilibrio','preservar'])for(const inicial of [80,90,95]){
 const curvas=[];
 for(let i=0;i<24;i++){
  let p={codigo:'idade-'+i,nome:'Veterano',idade:29,posicao,ovr:inicial,potencial:inicial,pico:inicial,forma:0,moral:65};
  const curva=[p.ovr];
  while(p.idade<40){p=evoluirExpress({perfil:p,jogos:35,nota:7,treino,lesao:false,semente:'idade-'+i+'|'+p.idade});curva.push(p.ovr);}
  curvas.push(curva);
 }
 envelhecimento.push({posicao,treino,inicial,curva:Array.from({length:12},(_,j)=>({idade:29+j,ovr:media(curvas.map(c=>c[j]))}))});
}
const relatorio={versao:2,referencia:'https://copero.com.ar/juegos/simulador-carrera',origem:'A JOIA; sem dados medidos do Copero',pares:n,carreiras:n*3,temporadas:n*72,resumo,diferencas,envelhecimento,detalhes:pares};
writeFileSync(process.env.AJOIA_RELATORIO_PAREADO||'relatorio-express-pareado.json',JSON.stringify(relatorio,null,2));
console.log(JSON.stringify({...relatorio,detalhes:undefined},null,2));
