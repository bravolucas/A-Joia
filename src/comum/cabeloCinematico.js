// Regiões conservadoras do topo do cabelo, em coordenadas do WebP 720 × 768.
// Não desenha novos penteados nem altera a geometria do rosto.
const TOPO=Object.freeze({
 'aplausos':[292,18,370,55],'apresentacao-camisa':[325,17,395,49],
 'bola-ouro-a':[327,20,390,51],'conducao-bola':[255,17,330,55],
 'conducao-capitao':[302,17,391,56],'corrida-comemoracao':[266,16,342,54],
 'derrota':[328,17,407,63],'despedida-chuteiras':[310,78,384,110],
 'determinacao':[302,17,377,56],'drible-lateral':[263,17,344,60],
 'gala-aceno':[340,20,405,54],'gala-aplausos':[302,21,368,52],
 'gala-confianca':[310,20,381,55],'gala-decepcao':[336,17,410,60],
 'gala-gratidao':[301,19,369,55],'gala-neutro':[303,19,373,51],
 'gala-segundo-lugar':[320,20,392,60],'gol-deslizando':[396,18,510,70],
 'jogador-neutro':[310,19,380,54],'mao-no-peito':[300,20,367,55],
 'reabilitacao':[309,18,388,54],'saudacao-agasalho':[334,19,408,56],
 'silencio':[305,19,372,54],'treinador-prancheta':[310,19,374,53],
 'treino-concentracao':[310,19,377,53],'vitoria-ajoelhado':[270,20,390,80],
 'vitoria':[312,18,383,54]
});
const COR={preto:[33,32,33],castanho:[105,70,47],loiro:[155,125,78],ruivo:[155,72,35]};
export function grauGrisalho(idade){
 const n=Number(idade);return Number.isFinite(n)?Math.max(0,Math.min(5,Math.floor((n-35)/8))):0;
}
// Âncora do cabelo usada também para enquadrar retratos, sem mudar o recorte original.
export function ancoraCabecaCinematica(id){const r=TOPO[id];return r?{x:(r[0]+r[2])/2,y:r[1],largura:r[2]-r[0]}:null;}
export function cabeloAdaptavel(id){return Object.hasOwn(TOPO,id);}
export function camadaCabelo(p,w,h,id,visual,grau=0,regiao){
 if(regiao&&/^modelo-(0[2-9]|10)$/.test(visual?.modelo||''))return camadaCabeloNovo(p,w,h,visual,grau,regiao);
 const out=new Uint8ClampedArray(p.length),rect=regiao||TOPO[id],cor=COR[visual?.cabelo];
 grau=Math.max(0,Math.min(5,Number(grau)||0));
 if(!rect||(!cor&&!grau))return out;
 const [x0,y0,x1,y1]=rect;
 for(let y=Math.max(0,Math.floor(y0*h/768));y<Math.min(h,Math.ceil(y1*h/768));y++)for(let x=Math.max(0,Math.floor(x0*w/720));x<Math.min(w,Math.ceil(x1*w/720));x++){
  const i=(y*w+x)*4,r=p[i],g=p[i+1],b=p[i+2],alpha=p[i+3];
  const lum=(r*.2126+g*.7152+b*.0722);
  // Somente tons escuros/neutros/quentes no topo; pele iluminada e azul excluídos.
  if(alpha<200||lum<12||lum>98||b>r+7||r-g>34||g-b>27||r-g>17&&lum>68)continue;
  const nx=(x*720/w-(x0+x1)/2)/((x1-x0)/2),ny=(y*768/h-(y0+y1)/2)/((y1-y0)/2);
  const peso=Math.max(0,Math.min(1,(1-nx*nx-ny*ny)*3));if(peso<=0)continue;
  const grisalho=grau/5*.58*(.65+.35*Math.abs(nx)),luz=Math.max(.28,Math.min(1.35,lum/65));
  for(let k=0;k<3;k++){
   const origem=p[i+k],pigmento=cor?cor[k]*luz:origem;
   const misto=pigmento*(1-grisalho)+(lum*.65+105)*grisalho;
   out[i+k]=Math.max(0,Math.min(255,Math.round(origem+(misto-origem)*peso)));
  }out[i+3]=alpha;
 }
 return out;
}

// V5: pigmentação e grisalhamento apenas no núcleo superior calibrado.
// Máscara cromática aproximada: não é segmentação anatômica, não altera feições.
const LIMITES_CAPILARES_NOVOS=Object.freeze({'modelo-02':.48,'modelo-03':.57,'modelo-04':.55,'modelo-05':.65,'modelo-06':.72,'modelo-07':.55,'modelo-08':.65,'modelo-09':.72,'modelo-10':.55});
function camadaCabeloNovo(p,w,h,visual,grau,rect){
 const out=new Uint8ClampedArray(p.length),cor=COR[visual.cabelo];
 grau=Math.max(0,Math.min(5,Number(grau)||0));
 if(!cor&&!grau)return out;
 const [x0,y0,x1,y1]=rect,limite=LIMITES_CAPILARES_NOVOS[visual.modelo],quente=['modelo-05','modelo-08'].includes(visual.modelo);
 const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
 for(let y=Math.max(0,Math.floor(y0*h/768));y<Math.min(h,Math.ceil((y0+limite*(y1-y0))*h/768));y++)for(let x=Math.max(0,Math.floor(x0*w/720));x<Math.min(w,Math.ceil(x1*w/720));x++){
  const i=(y*w+x)*4,r=p[i],g=p[i+1],b=p[i+2],alpha=p[i+3],lum=r*.2126+g*.7152+b*.0722;
  if(alpha<220||lum<12||b>r+5)continue;
  if(quente?(lum>200||r-g>78||g-b>65||r-b>130):(lum>98||r-g>34||g-b>27||(r-g>17&&lum>68)))continue;
  const nx=(x*720/w-(x0+x1)/2)/((x1-x0)/2),relY=(y*768/h-y0)/(y1-y0),ny=relY*2-1;
  if(relY<0||relY>=limite)continue;
  const intensidade=visual.modelo==='modelo-09'?.28:visual.modelo==='modelo-07'?.65:1;
  const peso=intensidade*Math.max(0,Math.min(1,(1-nx*nx-ny*ny)*3,(limite-relY)*6));if(peso<=0)continue;
  // Grisalho progressivo por faixa de idade, com variação determinística e preservação de sombras.
  const ruido=(Math.sin(x*12.9898+y*78.233)*43758.5453)%1, textura=Math.abs(ruido);
  const grisalho=grau/5*(.44+.18*textura+.10*Math.abs(nx));
  const luz=Math.max(.22,Math.min(1.6,lum/(quente?115:65)));
  const prata=Math.min(225,lum*.72+95);
  for(let k=0;k<3;k++){
   const origem=p[i+k],pigmento=cor?Math.min(255,cor[k]*luz):origem,misto=pigmento*(1-grisalho)+prata*grisalho;
   out[i+k]=clamp(origem+(misto-origem)*peso);
  }out[i+3]=alpha;
 }
 return out;
}
