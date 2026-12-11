// Capítulo 3: projeção de atributos de jogo, sem inventar medições reais.
// O OVR do cadastro permanece canônico; evolução opcional em formato compacto.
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
// F1: conversões de apresentação e capacidade interna, sem trocar a fonte
// canônica OVR nem a codificação 1: existente. A base pode ter OVR 35–39.
// A escala de capacidade cobre integralmente 35–99; valores antigos abaixo
// de 35 saturam em 1. Não representa a fórmula interna do Football Manager.
export function capacidadeEscala200Historia(ovr){
 if(!Number.isFinite(ovr))return null;
 return 1+Math.round((clamp(ovr,35,99)-35)*199/64);
}
export function atributoEscala20Historia(valor){
 if(!Number.isFinite(valor))return null;
 return 1+Math.round((clamp(valor,1,99)-1)*19/98);
}
export function capacidadeInternaF1(p){
 const cap=capacidadeHistoria(p);if(!cap)return null;
 return {ca:capacidadeEscala200Historia(cap.atual),pa:capacidadeEscala200Historia(cap.potencial)};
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
// 15 valores inteiros em 30 caracteres ASCII; leitura tolerante de saves antigos.
// O prefixo identifica a versão e nunca é interpretado como dado de outra versão.
export function codificarAtributosHistoria(atributos){
 if(!atributos||!chaves.every(k=>Number.isInteger(atributos[k])&&atributos[k]>=1&&atributos[k]<=99))return null;
 return '1:'+chaves.map(k=>atributos[k].toString(36).padStart(2,'0')).join('');
}
export function decodificarAtributosHistoria(valor){
 if(typeof valor!=='string'||!/^1:[0-9a-z]{30}$/.test(valor))return null;
 const a=Object.fromEntries(chaves.map((k,i)=>[k,parseInt(valor.slice(2+i*2,4+i*2),36)]));
 return chaves.every(k=>a[k]>=1&&a[k]<=99)?a:null;
}
function ajustarAtributosAoOvr(base,posicao,atual){
 const w=pesos[posicao];if(!w)return null;
 const total=w.reduce((s,v)=>s+v,0);
 const nota=offset=>Math.round(base.reduce((s,v,i)=>s+w[i]*clamp(Math.round(v+offset),1,99),0)/total);
 let baixo=-140,alto=140;
 while(baixo<=alto){const meio=Math.floor((baixo+alto)/2),v=nota(meio);if(v===atual)return Object.fromEntries(chaves.map((k,i)=>[k,clamp(Math.round(base[i]+meio),1,99)]));if(v<atual)baixo=meio+1;else alto=meio-1;}
 return Object.fromEntries(chaves.map(k=>[k,atual]));
}
export function perfilAtletaHistoria(p){
 const cap=capacidadeHistoria(p),posicao=normalizarPosicao(p?.posicao),w=pesos[posicao];
 const identidade=p?.mundoId??p?.id;if(!cap||!w||identidade==null)return null;
 const chave=String(identidade);
 const salvo=decodificarAtributosHistoria(p.atributosHistoria);
 const base=salvo?chaves.map(k=>salvo[k]):chaves.map((k,i)=>cap.atual+(w[i]-3)*4+(hash(chave+'|atributo|'+k)%17-8));
 const atributos=salvo&&calcularOvrPerfilHistoria(salvo,posicao)===cap.atual?salvo:ajustarAtributosAoOvr(base,posicao,cap.atual);
 const personalidade=personalidadeAtletaHistoria(p);
 return {versao:1,posicao,capacidade:cap,capacidadeInterna:capacidadeInternaF1(p),atributos,atributosEscala20:Object.fromEntries(chaves.map(k=>[k,atributoEscala20Historia(atributos[k])])),personalidade,origem:salvo?'evolucao-simulada':'projecao-simulada'};
}
// O teto exato e os traços internos não são entregues à interface pública.
export function potencialObservadoHistoria(p){
 const cap=capacidadeHistoria(p);if(!cap||cap.potencial===null)return 'Não avaliado';
 return cap.potencial>=90?'Excepcional':cap.potencial>=82?'Destaque':cap.potencial>=71?'Promissor':cap.potencial>=62?'Em desenvolvimento':'Incerto';
}

// Perfil acumulado: o OVR anual é o orçamento agregado; habilidades podem
// subir/descer em velocidades distintas, inclusive quando o OVR não muda.
// Normalização preserva o nível canônico e não consome o RNG da temporada.
export function evoluirAtributosHistoria(anterior,atual,{ano,seed='mundo',utilizacao=.5,treino=0}={}){
 const perfil=perfilAtletaHistoria(anterior),cap=capacidadeHistoria(atual),pos=normalizarPosicao(atual?.posicao);
 if(!perfil||!cap||!pesos[pos]||!Number.isInteger(ano)||String(anterior.id)!==String(atual.id))return null;
 const idade=Number.isFinite(atual.idade)?atual.idade:25,delta=cap.atual-perfil.capacidade.atual;
 const uso=clamp(Number.isFinite(utilizacao)?utilizacao:.5,0,1),t=clamp(Number.isFinite(treino)?treino:0,0,1);
 const experiencia=idade>=27&&uso>=.4?1:0;
 const desgaste=idade>=32?Math.min(4,1+Math.floor((idade-32)/3)):idade>=29?1:0;
 const base=chaves.map((k,i)=>{
  const grupo=GRUPOS_ATRIBUTOS_HISTORIA.fisico.includes(k)?'fisico':GRUPOS_ATRIBUTOS_HISTORIA.mental.includes(k)?'mental':'tecnico';
  const variacao=hash(seed+'|'+ano+'|'+anterior.id+'|'+k+'|atributos-v1')%3-1;
  let ajuste=variacao;
  if(grupo==='fisico')ajuste+=idade<=21&&delta>0?1:-(pos==='GOL'?Math.floor(desgaste/2):desgaste);
  if(grupo==='mental')ajuste+=experiencia;
  if(grupo==='tecnico'&&t>=.5&&pesos[pos][i]>=4&&delta>=0)ajuste+=1;
  return clamp(perfil.atributos[k]+delta+ajuste,1,99);
 });
 return codificarAtributosHistoria(ajustarAtributosAoOvr(base,pos,cap.atual));
}
