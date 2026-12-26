import React from 'react';
/* Fotografias reais de troféus individuais, do Wikimedia Commons (créditos e licenças em
   arte/competicoes/premios-fontes.json). O recorte é feito aqui: o contorno tira o cenário e o
   filtro transforma o fundo escuro da vitrine em transparência. Sem rede, volta à ilustração. */
const BASE='https://upload.wikimedia.org/wikipedia/commons/thumb/';
const foto=(pasta,arquivo,proporcao,contorno,filtro=true)=>({src:`${BASE}${pasta}/${arquivo}/500px-${arquivo}`,proporcao,contorno,filtro});
export const FOTOS_PREMIOS={
 'artilheiro-do-campeonato':foto('b/b8','2020_UEFA_Euro_Topscorer_Award_CR7Museum.jpg',.667,[[20,3],[46,7],[62,12],[68,8],[77,11],[75,21],[92,34],[90,39],[72,33],[64,36],[73,52],[80,59],[82,66],[90,68],[90,84],[60,89],[27,90],[24,75],[50,66],[66,64],[54,50],[42,47],[20,46],[6,44],[7,38],[20,40],[41,42],[40,30],[44,22],[20,9]]),
 'chuteira-de-ouro':foto('7/73','2011_ESM_European_Golden_Shoe_Award_CR7_Museum.jpg',1.5,[[27,62],[33,42],[48,27],[60,22],[70,17],[77,22],[78,46],[66,53],[64,66],[72,70],[72,80],[24,80],[26,68]]),
 'craque-do-campeonato':foto('f/f5','2016_FIFA_Club_World_Cup_Golden_Ball_CR7Museum.jpg',.494,[[50,5],[60,7],[67,13],[63,21],[57,24],[59,57],[72,61],[70,67],[50,68.5],[33,66],[31,61],[41,57],[41,24],[34,20],[32,12],[40,6]]),
 'selecao-do-campeonato':foto('6/66','Gran_Gal%C3%A0_del_Calcio_trophy.png',.675,[[13,4],[45,8],[50,2],[60,1],[67,7],[66,15],[68,41],[77,38],[80,29],[92,28],[99,35],[96,43],[88,51],[60,52],[57,74],[78,75],[79,79],[92,84],[94,97],[2,97],[4,80],[20,78],[21,74],[42,74],[38,48],[22,40],[22,28],[33,20],[15,14]],false),
 'craque-da-galera':foto('e/e4','Serie_A_MVP.jpg',.441,[[42,3],[64,3],[77,14],[66,24],[59,60],[59,73],[84,84],[52,90],[22,84],[38,73],[43,60],[40,26],[23,17]],false),
 'luva-de-ouro':foto('5/53','Trofeo_Zamora.jpg',.803,[[10,6],[24,7],[24,13],[30,16],[71,16],[75,8],[88,7],[85,28],[73,42],[66,48],[57,55],[58,61],[68,68],[66,74],[50,76],[38,74],[36,69],[46,61],[46,55],[32,47],[17,33],[11,18]],false),
 'rei-das-assistencias':foto('b/bb','2012-13_LFP_Award_MVP_CR7Museum.jpg',.667,[[44,24],[55,24],[56,29],[65,33],[63,50],[59,64],[72,66],[72,82],[38,84],[38,66],[48,64],[46,45]]),
 'joia-do-ano':foto('7/74','2008_UEFA_Footballer_of_the_Year_Award_CR7Museum.jpg',1.34,[[50,6],[62,9],[70,25],[69,45],[62,62],[67,88],[50,91],[31,90],[36,65],[28,45],[29,22],[38,9]])
};
export function FotoPremio({foto,size,onError}){
 const {src,proporcao,contorno,filtro}=foto,xs=contorno.map(p=>p[0]/100),ys=contorno.map(p=>p[1]/100);
 const x0=Math.min(...xs),y0=Math.min(...ys),bw=Math.max(...xs)-x0,bh=Math.max(...ys)-y0,W=size,H=size*1.2;
 const w=Math.min(W/bw,H*proporcao/bh),h=w/proporcao;
 return <span data-origem-taca="foto-commons" aria-hidden="true" className="shrink-0 inline-block select-none" style={{position:'relative',width:W,height:H,filter:'drop-shadow(0 2px 5px rgba(0,0,0,.5))'}}>
  {filtro&&<svg width="0" height="0" style={{position:'absolute'}}><filter id="recorte-vitrine" colorInterpolationFilters="sRGB"><feColorMatrix values="1.08 0 0 0 0 0 1.08 0 0 0 0 0 1.08 0 0 1.9 1.7 .5 0 -.55"/></filter></svg>}
  <img src={src} alt="" draggable="false" decoding="async" referrerPolicy="no-referrer" onError={onError} style={{position:'absolute',maxWidth:'none',width:w,height:h,left:(W-bw*w)/2-x0*w,top:H-(y0+bh)*h,clipPath:`polygon(${contorno.map(p=>p[0]+'% '+p[1]+'%').join(',')})`,...(filtro?{filter:'url(#recorte-vitrine)'}:{})}}/>
 </span>;
}
