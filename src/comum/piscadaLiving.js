// Cada olho tem origem no retrato em repouso e destino na arte de olhos
// fechados. Só o pequeno recorte da pálpebra pode alterar o retrato-base.
const olhos={
 'modelo-01':[[292,136,300,135,31,16],[360,136,361,135,24,15]],
 'modelo-02':[[304,152,300,150,34,17],[375,152,372,150,26,15]],
 'modelo-03':[[278,152,292,147,33,17],[356,152,355,148,27,16]],
 'modelo-04':[[292,140,298,136,34,17],[371,140,373,138,27,16]],
 'modelo-05':[[300,140,304,145,31,16],[363,142,371,139,26,16]],
 'modelo-06':[[334,149,330,148,31,16],[402,160,403,160,25,15]],
 'modelo-07':[[295,126,303,128,32,16],[374,128,376,129,25,15]],
 'modelo-08':[[282,137,284,140,31,16],[342,136,345,138,26,15]],
 'modelo-09':[[298,124,297,126,32,16],[370,127,370,131,25,15]],
 'modelo-10':[[288,140,291,140,31,17],[366,140,370,138,26,15]]
};
export const OLHOS_LIVING=Object.freeze(Object.fromEntries(Object.entries(olhos).map(([m,pares])=>[m,Object.freeze(pares.map(Object.freeze))])));
export function catalogarPiscadasLiving(glob){
 const resultado={};
 for(const [caminho,url] of Object.entries(glob||{})){
  const match=caminho.match(/\/living-identidades\/(modelo-(?:0[1-9]|10))\/central-piscada\.webp$/);
  if(match&&typeof url==='string'&&url)resultado[match[1]]=url;
 }
 return resultado;
}
// Coordenadas normalizadas a 720×768; os pixels de roupa, cabelo, contorno,
// escudo e todo o restante do rosto permanecem iguais aos do quadro original.
export function comporPiscadaLiving(base,fechado,w,h,modelo){
 const pares=OLHOS_LIVING[modelo],out=new Uint8ClampedArray(base);
 if(!pares||base.length!==w*h*4||fechado.length!==base.length)return out;
 for(const [x,y,sx,sy,rx,ry] of pares){
  const l=Math.max(0,Math.floor((x-rx)*w/720)),r=Math.min(w-1,Math.ceil((x+rx)*w/720)),
   t=Math.max(0,Math.floor((y-ry)*h/768)),b=Math.min(h-1,Math.ceil((y+ry)*h/768));
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
   const dx=i*720/w-x,dy=j*768/h-y,d=Math.hypot(dx/rx,dy/ry);
   if(d>=1)continue;
   const u=Math.round((sx+dx)*w/720),v=Math.round((sy+dy)*h/768);
   if(u<0||u>=w||v<0||v>=h)continue;
   const p=(j*w+i)*4,q=(v*w+u)*4;
   if(base[p+3]<240||fechado[q+3]<240)continue;
   const peso=Math.min(1,(1-d)/.25);
   for(let c=0;c<3;c++)out[p+c]=Math.round(base[p+c]*(1-peso)+fechado[q+c]*peso);
  }
 }
 return out;
}
