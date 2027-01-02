import {normalizarAparencia,TONS_PELE} from './aparenciaCinematica.js';
import {grauGrisalho} from './cabeloCinematico.js';
import {pixelProtegidoCentral} from './marcasCentral.js';
import {linhaCabeloCentral,limiteCabeloCentral,acessorioCentral,protegeAcessorioCentral} from './mascarasCentral.js';

// Limite inferior conservador do núcleo de cabelo medido nos 120 retratos.
// Ordem: cruzados, cintura, sorriso, pensativo, punho, decepção, munhequeira,
// bola, capitão, costas, treino, contrato. Não muda corte, feições ou geometria.
const ORDEM=['bracos-cruzados','maos-na-cintura','sorriso','pensativo','punho-no-peito','decepcao','munhequeira','bola','capitao','sobre-o-ombro','treinamento','contrato'];
const PROFUNDIDADE=Object.freeze({
 'modelo-01':[51,48,48,53,46,87,63,50,43,57,43,43],
 'modelo-02':[75,72,84,81,68,104,82,74,68,88,72,80],
 'modelo-03':[70,68,72,82,68,112,98,58,105,80,68,85],
 'modelo-04':[47,48,52,55,51,86,77,43,87,62,46,47],
 'modelo-05':[65,65,68,77,68,97,90,65,61,75,58,65],
 'modelo-06':[68,65,71,78,63,104,104,55,106,77,68,73],
 'modelo-07':[52,50,54,57,48,87,80,48,88,68,46,45],
 'modelo-08':[68,69,69,76,70,99,99,70,110,73,62,69],
 'modelo-09':[52,58,61,61,49,91,84,57,87,50,49,53],
 'modelo-10':[67,65,67,76,66,108,90,65,83,82,68,69]
});
const PIGMENTO={preto:[33,32,33],castanho:[105,70,47],loiro:[155,125,78],ruivo:[155,72,35]};
const QUENTE=new Set(['modelo-05','modelo-08']);

const clamp=(v,min=0,max=255)=>Math.max(min,Math.min(max,v));
const suave=(a,b,v)=>clamp((v-a)/(b-a),0,1);

export function calibrarPersonalizacaoCentral(modelo,pose,cal){
 const idx=ORDEM.indexOf(pose?.replace(/^central-/,'')),depth=PROFUNDIDADE[modelo]?.[idx];
 if(!depth||!cal?.cabelo)return null;
 const [x0,y0,x1]=cal.cabelo;
 return {cabelo:[Math.max(0,x0-15),y0,Math.min(719,x1+15),Math.min(767,y0+depth)],pele:true,corCabelo:true,modelo,linha:linhaCabeloCentral(modelo,idx,cal),acessorio:acessorioCentral(modelo,pose)};
}
export function permitePersonalizacaoCentral(visual,idade,regiao){
 const v=normalizarAparencia(visual);
 const grau=grauGrisalho(idade);
 return !!regiao&&(v.tom==='original'||regiao.pele)&&(!v.cabelo||regiao.corCabelo)&&((!v.cabelo&&!grau)||!!regiao.cabelo);
}
export function pesoCabeloCentral(r,g,b,a,x,y,regiao,limiteColuna){
 if(!regiao?.cabelo||a<220)return 0;
 const [x0,y0,x1,y1]=regiao.cabelo;
 const ruivo=regiao.modelo==='modelo-08';
 const limite=regiao.linha?(limiteColuna??limiteCabeloCentral(regiao.linha,x))-(ruivo?5:0):y1;
 if(x<x0-8||x>x1+8||y<y0||y>=limite)return 0;
 const lum=.2126*r+.7152*g+.0722*b,quente=QUENTE.has(regiao.modelo);
 if(lum<12||b>r+7)return 0;
 if(quente?(lum>205||r-g>80||g-b>65||r-b>130):(lum>110||r-g>36||g-b>30||(r-g>19&&lum>76)))return 0;
 const lateral=Math.min(suave(x0,x0+12,x),suave(x1,x1-12,x));
 const fundo=suave(limite,limite-(regiao.linha?12:24),y);
 const intensidade=regiao.modelo==='modelo-09'?.38:regiao.modelo==='modelo-07'?.7:quente ? .96 : 1;
 // No ruivo, a transição por luminosidade preserva a pele clara mesmo
 // onde a linha geométrica passa perto de uma mecha irregular.
 const transicao=ruivo?1-suave(95,152,lum)*suave(limite-30,limite-4,y):1;
 return lateral*fundo*intensidade*transicao;
}
export function pesoPeleCentral(r,g,b,a,x,y,regiao,cal,limiteColuna){
 if(!regiao?.pele||a<205||pixelProtegidoCentral(cal,x,y))return 0;
 if(protegeAcessorioCentral(regiao.acessorio,x,y))return 0;
 // Nunca escurecer o cabelo da testa ou o núcleo superior, inclusive nas
 // identidades loiras/ruivas. Borda suave evita uma linha de cor no rosto.
 const fim=regiao.linha?Math.max(regiao.cabelo[1]+20,(limiteColuna??limiteCabeloCentral(regiao.linha,x))-(regiao.modelo==='modelo-08'?7:0)):regiao.cabelo[3];
 if(y<(regiao.linha?fim-12:fim))return 0;
 // Peso contínuo, incluindo sombras da pele e lábios sem transformar
 // pixels azulados/neutros. Evita manchas de limiares binários nos tons escuros.
 const calor=Math.min(suave(1,14,r-b),suave(-1,8,r-g),Math.max(suave(-4,5,g-b),suave(12,30,r-g)*suave(4,18,r-b)));
 const luminosidade=suave(15,40,r);
 return calor*luminosidade*(regiao.linha?suave(fim-12,fim+2,y):suave(fim,fim+12,y));
}
// Camada calculada sobre os pixels originais antes da troca de uniforme.
// Mantém o alfa exato e não escreve em tecido, bola, olhos, acessórios neutros.
export function camadaPersonalizacaoCentral(p,w,h,visual,idade,regiao,cal){
 const out=new Uint8ClampedArray(p.length);
 const v=normalizarAparencia(visual),grau=grauGrisalho(idade);
 const fator=TONS_PELE.find(t=>t.id===v.tom).fator,cor=regiao?.corCabelo?PIGMENTO[v.cabelo]:null;
 if(!regiao||(!cor&&!grau&&fator===1))return out;
 // A linha capilar depende somente de x: calcula uma vez por coluna.
 const limites=regiao.linha?Float64Array.from({length:w},(_,x)=>limiteCabeloCentral(regiao.linha,x*720/w)):null;
 for(let i=0;i<p.length;i+=4){
  const r=p[i],g=p[i+1],b=p[i+2],a=p[i+3];if(a<205)continue;
  const pos=i/4,col=pos%w,x=col*720/w,y=Math.floor(pos/w)*768/h,limite=limites?.[col];
  const cabelo=(cor||grau)?pesoCabeloCentral(r,g,b,a,x,y,regiao,limite):0;
  const peso=fator!==1?pesoPeleCentral(r,g,b,a,x,y,regiao,cal,limite):0;
  const intensidade=fator<1?fator:1+(fator-1)*(1-r/255);
  if(cabelo){
   const lum=.2126*r+.7152*g+.0722*b;
   const luz=clamp(lum/(QUENTE.has(regiao.modelo)?115:65),.22,1.6);
   const grisalho=grau/5*.56,prata=Math.min(225,lum*.72+95);
   for(let k=0;k<3;k++){
    const origem=p[i+k],pigmento=cor?Math.min(255,cor[k]*luz):origem,misto=pigmento*(1-grisalho)+prata*grisalho;
    const base=origem*(1+(intensidade-1)*peso*(1-cabelo));
    out[i+k]=Math.round(clamp(base+(misto-base)*cabelo));
   }
   out[i+3]=a;continue;
  }
  if(!peso)continue;
  for(let k=0;k<3;k++)out[i+k]=Math.round(clamp(p[i+k]*(1+(intensidade-1)*peso)));
  out[i+3]=a;
 }
 return out;
}
