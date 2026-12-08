// Capítulo 3: projeção de atributos de jogo, sem inventar medições reais.
// O OVR do cadastro permanece canônico; não consome RNG global nem cresce o save.
import {normalizarPosicao} from './profundidadeElenco.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const GRUPOS_ATRIBUTOS_HISTORIA=Object.freeze({
 tecnico:Object.freeze(['finalizacao','passe','drible','desarme','cruzamento','reflexos']),
 fisico:Object.freeze(['velocidade','resistencia','forca','agilidade']),
 mental:Object.freeze(['decisao','posicionamento','concentracao','visao','compostura'])
});
const chaves=Object.values(GRUPOS_ATRIBUTOS_HISTORIA).flat();
const pesos={
 GOL:[0,1,0,0,0,5,0,1,2,4,3,5,4,1,3],
 LD:[1,3,2,4,5,0,4,4,2,3,3,4,2,2,1],
 LE:[1,3,2,4,5,0,4,4,2,3,3,4,2,2,1],
 ZAG:[0,2,1,5,0,0,2,2,5,2,3,5,4,1,3],
 VOL:[1,4,2,5,1,0,2,4,4,2,5,5,3,4,2],
 MC:[2,5,3,3,2,0,2,4,2,3,5,3,3,5,3],
 MEI:[3,5,5,1,2,0,3,2,1,4,4,3,2,5,4],
 PD:[4,3,5,1,5,0,5,3,1,5,3,3,2,3,3],
 PE:[4,3,5,1,5,0,5,3,1,5,3,3,2,3,3],
 ATA:[5,2,3,0,1,0,4,2,4,3,4,5,2,1,5]
};
function hash(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
const nivel=v=>Number.isFinite(v)?clamp(Math.round(v),1,99):null;
export function capacidadeHistoria(p){
 const atual=nivel(p?.ovr??p?.qualidade);
 if(atual===null)return null;
 const teto=nivel(p.potencial);
 return {atual,potencial:teto===null?null:Math.max(atual,teto),lacuna:teto===null?null:Math.max(0,teto-atual)};
}
export function calcularOvrPerfilHistoria(atributos,posicao){
 const w=pesos[normalizarPosicao(posicao)];if(!w||!atributos)return null;
 let soma=0,total=0;for(let i=0;i<chaves.length;i++){if(!w[i])continue;const v=atributos[chaves[i]];if(!Number.isFinite(v)||v<1||v>99)return null;soma+=w[i]*v;total+=w[i];}
 return Math.round(soma/total);
}
export function personalidadeAtletaHistoria(p){
 const chave=String(p?.mundoId??p?.id??'');
 return {profissionalismo:Number.isFinite(p?.profissionalismo)?clamp(Math.round(p.profissionalismo),1,99):35+hash(chave+'|profissionalismo')%56,determinacao:35+hash(chave+'|determinacao')%56,adaptabilidade:35+hash(chave+'|adaptabilidade')%56};
}
export function perfilAtletaHistoria(p){
 const cap=capacidadeHistoria(p),posicao=normalizarPosicao(p?.posicao),w=pesos[posicao];
 const identidade=p?.mundoId??p?.id;if(!cap||!w||identidade==null)return null;
 const chave=String(identidade);
 const base=chaves.map((k,i)=>cap.atual+(w[i]-3)*4+(hash(chave+'|atributo|'+k)%17-8));
 const construir=offset=>Object.fromEntries(chaves.map((k,i)=>[k,clamp(Math.round(base[i]+offset),1,99)]));
 // Média ponderada monotônica, sempre alcança o OVR (todos os atributos
 // relevantes podem atingir 1 ou 99). Busca inteira, sem rerrolar atributos.
 let baixo=-140,alto=140,atributos=null;
 while(baixo<=alto){const meio=Math.floor((baixo+alto)/2),a=construir(meio),v=calcularOvrPerfilHistoria(a,posicao);if(v===cap.atual){atributos=a;break;}if(v<cap.atual)baixo=meio+1;else alto=meio-1;}
 if(!atributos)atributos=Object.fromEntries(chaves.map(k=>[k,cap.atual]));
 const personalidade=personalidadeAtletaHistoria(p);
 return {versao:1,posicao,capacidade:cap,atributos,personalidade,origem:'projecao-simulada'};
}
// O teto exato e os traços internos não são entregues à interface pública.
export function potencialObservadoHistoria(p){
 const cap=capacidadeHistoria(p);if(!cap||cap.potencial===null)return 'Não avaliado';
 return cap.potencial>=90?'Excepcional':cap.potencial>=82?'Destaque':cap.potencial>=71?'Promissor':cap.potencial>=62?'Em desenvolvimento':'Incerto';
}
