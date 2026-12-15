// Capítulo 3: projeção de atributos de jogo, sem inventar medições reais.
// O OVR do cadastro permanece canônico; evolução opcional em formato compacto.
import {normalizarPosicao} from './profundidadeElenco.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// A ordem original faz parte do formato dos saves e dos pesos do OVR.
const chavesOriginais = [
 'finalizacao','passe','drible','desarme','cruzamento','reflexos',
 'velocidade','resistencia','forca','agilidade',
 'decisao','posicionamento','concentracao','visao','compostura'
];

const atributosNovos = {
 controleBola: ['tecnico', 'Domínio de bola', 'drible', 'passe'],
 passeLongo: ['tecnico', 'Passe longo', 'passe', 'visao'],
 cabeceio: ['tecnico', 'Cabeceio', 'forca', 'posicionamento'],
 marcacao: ['tecnico', 'Marcação', 'desarme', 'posicionamento'],
 aceleracao: ['fisico', 'Aceleração', 'velocidade', 'agilidade'],
 equilibrio: ['fisico', 'Equilíbrio', 'agilidade', 'forca'],
 impulsao: ['fisico', 'Impulsão', 'forca', 'agilidade'],
 antecipacao: ['mental', 'Antecipação', 'posicionamento', 'decisao'],
 movimentacao: ['mental', 'Movimentação ofensiva', 'finalizacao', 'decisao'],
 trabalhoEmEquipe: ['mental', 'Trabalho em equipe', 'decisao', 'passe'],
 segurancaMaos: ['goleiro', 'Segurança com as mãos', 'reflexos', 'concentracao'],
 umContraUm: ['goleiro', 'Um contra um', 'reflexos', 'posicionamento'],
 saidasAereas: ['goleiro', 'Saídas aéreas', 'posicionamento', 'forca'],
 distribuicao: ['goleiro', 'Distribuição', 'passe', 'decisao']
};
const novasChaves = Object.keys(atributosNovos);
const chaves = [...chavesOriginais, ...novasChaves];
const gruposOriginais = {
 tecnico: ['finalizacao','passe','drible','desarme','cruzamento'],
 fisico: ['velocidade','resistencia','forca','agilidade'],
 mental: ['decisao','posicionamento','concentracao','visao','compostura'],
 goleiro: ['reflexos']
};
export const GRUPOS_ATRIBUTOS_HISTORIA = Object.freeze(Object.fromEntries(
 Object.entries(gruposOriginais).map(([grupo, campos]) => [grupo, Object.freeze([
  ...campos, ...novasChaves.filter(k => atributosNovos[k][0] === grupo)
 ])])
));

export const NOMES_ATRIBUTOS_HISTORIA = Object.freeze({
 tecnico:'Técnicos', fisico:'Físicos', mental:'Mentais', goleiro:'Goleiro',
 finalizacao:'Finalização', passe:'Passe', drible:'Drible', desarme:'Desarme',
 cruzamento:'Cruzamento', reflexos:'Reflexos', velocidade:'Velocidade',
 resistencia:'Resistência', forca:'Força', agilidade:'Agilidade', decisao:'Decisão',
 posicionamento:'Posicionamento', concentracao:'Concentração', visao:'Visão', compostura:'Compostura',
 ...Object.fromEntries(novasChaves.map(k => [k, atributosNovos[k][1]]))
});

export function gruposVisiveisAtributosHistoria(posicao) {
 return Object.entries(GRUPOS_ATRIBUTOS_HISTORIA)
  .filter(([grupo]) => grupo !== 'goleiro' || normalizarPosicao(posicao) === 'GOL');
}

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
// canônica OVR. A base pode ter OVR 35–39.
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
 let soma=0,total=0;for(let i=0;i<chavesOriginais.length;i++){if(!w[i])continue;const v=atributos[chavesOriginais[i]];if(!Number.isFinite(v)||v<1||v>99)return null;soma+=w[i]*v;total+=w[i];}
 return Math.round(soma/total);
}
export function personalidadeAtletaHistoria(p){
 const chave=String(p?.mundoId??p?.id??'');
 return {profissionalismo:Number.isFinite(p?.profissionalismo)?clamp(Math.round(p.profissionalismo),1,99):35+hash(chave+'|profissionalismo')%56,determinacao:35+hash(chave+'|determinacao')%56,adaptabilidade:35+hash(chave+'|adaptabilidade')%56};
}
// A versão 2 empacota 7 bits por atributo em caracteres ASCII de 6 bits.
// A versão 1 usa dois dígitos base 36 por atributo original.
const alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const atributoValido = valor => Number.isInteger(valor) && valor >= 1 && valor <= 99;

export function codificarAtributosHistoria(atributos) {
 if (!atributos || !chavesOriginais.every(k => atributoValido(atributos[k]))) return null;
 if (!novasChaves.some(k => Object.hasOwn(atributos,k))) {
  return '1:' + chavesOriginais.map(k => atributos[k].toString(36).padStart(2,'0')).join('');
 }
 if (!novasChaves.every(k => atributoValido(atributos[k]))) return null;
 let codigo = '2:', buffer = 0, bits = 0;
 for (const k of chaves) {
  buffer = (buffer << 7) | atributos[k];
  bits += 7;
  while (bits >= 6) {
   bits -= 6;
   codigo += alfabeto[(buffer >> bits) & 63];
  }
 }
 return bits ? codigo + alfabeto[(buffer << (6 - bits)) & 63] : codigo;
}

export function decodificarAtributosHistoria(valor) {
 if (typeof valor !== 'string') return null;
 if (/^1:[0-9a-z]{30}$/.test(valor)) {
  const atributos = Object.fromEntries(chavesOriginais.map((k,i) =>
   [k, parseInt(valor.slice(2+i*2,4+i*2),36)]));
  return chavesOriginais.every(k => atributoValido(atributos[k])) ? atributos : null;
 }
 if (!valor.startsWith('2:') || valor.length !== 2 + Math.ceil(chaves.length * 7 / 6)) return null;
 const atributos = {};
 let buffer = 0, bits = 0, indice = 0;
 for (const caractere of valor.slice(2)) {
  const digito = alfabeto.indexOf(caractere);
  if (digito < 0) return null;
  buffer = (buffer << 6) | digito;
  bits += 6;
  if (bits < 7) continue;
  bits -= 7;
  const atributo = (buffer >> bits) & 127;
  if (!atributoValido(atributo)) return null;
  atributos[chaves[indice++]] = atributo;
 }
 return (buffer & ((1 << bits) - 1)) === 0 ? atributos : null;
}

function projetarAtributosNovos(originais, identidade, posicao) {
 return Object.fromEntries(novasChaves.map(k => {
  const [grupo,, principal, complementar] = atributosNovos[k];
  const variacao = hash(identidade + '|atributo-expandido|' + k) % 13 - 6;
  const ajusteGoleiro = grupo === 'goleiro' && posicao !== 'GOL' ? -25 : 0;
  const base = (originais[principal] * 2 + originais[complementar]) / 3;
  return [k, clamp(Math.round(base + variacao + ajusteGoleiro),1,99)];
 }));
}
function ajustarAtributosAoOvr(base,posicao,atual){
 const w=pesos[posicao];if(!w)return null;
 const total=w.reduce((s,v)=>s+v,0);
 const nota=offset=>Math.round(base.reduce((s,v,i)=>s+w[i]*clamp(Math.round(v+offset),1,99),0)/total);
 let baixo=-140,alto=140;
 while(baixo<=alto){const meio=Math.floor((baixo+alto)/2),v=nota(meio);if(v===atual)return Object.fromEntries(chavesOriginais.map((k,i)=>[k,clamp(Math.round(base[i]+meio),1,99)]));if(v<atual)baixo=meio+1;else alto=meio-1;}
 return Object.fromEntries(chavesOriginais.map(k=>[k,atual]));
}
export function perfilAtletaHistoria(p){
 const cap=capacidadeHistoria(p),posicao=normalizarPosicao(p?.posicao),w=pesos[posicao];
 const identidade=p?.mundoId??p?.id;if(!cap||!w||identidade==null)return null;
 const chave=String(identidade);
 const salvo=decodificarAtributosHistoria(p.atributosHistoria);
 const base=salvo?chavesOriginais.map(k=>salvo[k]):chavesOriginais.map((k,i)=>cap.atual+(w[i]-3)*4+(hash(chave+'|atributo|'+k)%17-8));
 const originais=salvo&&calcularOvrPerfilHistoria(salvo,posicao)===cap.atual
  ? Object.fromEntries(chavesOriginais.map(k=>[k,salvo[k]]))
  : ajustarAtributosAoOvr(base,posicao,cap.atual);
 const completo=salvo&&Object.hasOwn(salvo,novasChaves[0]);
 const atributos={...originais,...(completo
  ? Object.fromEntries(novasChaves.map(k=>[k,salvo[k]]))
  : projetarAtributosNovos(originais,chave,posicao))};
 const personalidade=personalidadeAtletaHistoria(p);
 return {versao:2,posicao,capacidade:cap,capacidadeInterna:capacidadeInternaF1(p),atributos,atributosEscala20:Object.fromEntries(chaves.map(k=>[k,atributoEscala20Historia(atributos[k])])),personalidade,origem:salvo?'evolucao-simulada':'projecao-simulada'};
}
// O teto exato e os traços internos não são entregues à interface pública.
export function potencialObservadoHistoria(p){
 const cap=capacidadeHistoria(p);if(!cap||cap.potencial===null)return 'Não avaliado';
 return cap.potencial>=90?'Excepcional':cap.potencial>=82?'Destaque':cap.potencial>=71?'Promissor':cap.potencial>=62?'Em desenvolvimento':'Incerto';
}

// Perfil acumulado: o OVR anual é o orçamento agregado; habilidades podem
// subir/descer em velocidades distintas, inclusive quando o OVR não muda.
// Normalização preserva o nível canônico e não consome o RNG da temporada.
export function evoluirAtributosHistoria(anterior,atual,{ano,seed='mundo',utilizacao=.5,treino=0,focoIndividual=null}={}){
 const perfil=perfilAtletaHistoria(anterior),cap=capacidadeHistoria(atual),pos=normalizarPosicao(atual?.posicao);
 if(!perfil||!cap||!pesos[pos]||!Number.isInteger(ano)||String(anterior.id)!==String(atual.id))return null;
 const idade=Number.isFinite(atual.idade)?atual.idade:25,delta=cap.atual-perfil.capacidade.atual;
 const uso=clamp(Number.isFinite(utilizacao)?utilizacao:.5,0,1),t=clamp(Number.isFinite(treino)?treino:0,0,1);
 const experiencia=idade>=27&&uso>=.4?1:0;
 const desgaste=idade>=32?Math.min(4,1+Math.floor((idade-32)/3)):idade>=29?1:0;
 const evoluir=(k,grupo,peso)=>{
  const variacao=hash(seed+'|'+ano+'|'+anterior.id+'|'+k+'|atributos-v1')%3-1;
  let ajuste=variacao;
  if(grupo==='fisico')ajuste+=idade<=21&&delta>0?1:-(pos==='GOL'?Math.floor(desgaste/2):desgaste);
  if(grupo==='mental')ajuste+=experiencia;
  if(grupo==='tecnico'&&t>=.5&&peso>=4&&delta>=0)ajuste+=1;
  // O foco redistribui a evolução dentro do OVR canônico; não cria potencial.
  if(delta>=0&&[1,2].includes(focoIndividual?.intensidade)&&Array.isArray(focoIndividual.atributos)&&focoIndividual.atributos.length<=3&&focoIndividual.atributos.includes(k))ajuste+=focoIndividual.intensidade;
  return clamp(perfil.atributos[k]+delta+ajuste,1,99);
 };
 const base=chavesOriginais.map((k,i)=>{
  const grupo=gruposOriginais.fisico.includes(k)?'fisico':gruposOriginais.mental.includes(k)?'mental':'tecnico';
  return evoluir(k,grupo,pesos[pos][i]);
 });
 const novos=Object.fromEntries(novasChaves.map(k=>{
  const [grupo,, principal]=atributosNovos[k];
  return [k,evoluir(k,grupo==='goleiro'&&pos==='GOL'?'tecnico':grupo,pesos[pos][chavesOriginais.indexOf(principal)])];
 }));
 return codificarAtributosHistoria({...ajustarAtributosAoOvr(base,pos,cap.atual),...novos});
}
