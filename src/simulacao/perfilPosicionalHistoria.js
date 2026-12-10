// F1 — perfil posicional individual. Dados de jogo, não medições reais.
// Leitura pura e determinística; sem migração destrutiva nem consumo de RNG.
import {normalizarPosicao} from './profundidadeElenco.js';
import {podeAtuarNaVaga} from './escalacaoApta.js';
export const POSICOES_HISTORIA=Object.freeze(['GOL','LD','LE','ZAG','VOL','MC','MEI','PD','PE','ATA']);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const inteiro=v=>Number.isFinite(v)?clamp(Math.round(v),0,100):null;
function hash(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
export function posicoesEspelhadasHistoria(a,b){
 const p=normalizarPosicao(a),v=normalizarPosicao(b);
 return (p==='LD'&&v==='LE')||(p==='LE'&&v==='LD')||(p==='PD'&&v==='PE')||(p==='PE'&&v==='PD');
}
export function familiaridadeHistoria(p,vaga){
 const v=normalizarPosicao(vaga);
 if(!v||!p)return 0;
 if(podeAtuarNaVaga(p,v))return 100;
 // Campos novos somente quando conhecidos; zero neutro para saves antigos.
 return inteiro(p.familiaridadePosicionalHistoria?.[v])??0;
}
export function perfilPosicionalHistoria(p){
 const natural=normalizarPosicao(p?.posicao),id=p?.mundoId??p?.id;
 if(!natural||id==null)return null;
 const explicito=['destro','canhoto','ambidestro'].includes(p.pe)?p.pe:null;
 // Só projetar pé para atletas inequivocamente gerados pelo jogo.
 const ficticio=p.daBase===true||p.origem==='base'||p.ficticioHistoria===true;
 const sorte=hash(id+'|pe-historia-v1')%100;
 const pe=explicito||(ficticio?(sorte<72?'destro':sorte<96?'canhoto':'ambidestro'):null);
 const fraco=35+hash(id+'|pe-fraco-historia-v1')%36;
 const direito=inteiro(p.peDireitoHistoria)??(ficticio&&pe?(pe==='canhoto'?fraco:95):null);
 const esquerdo=inteiro(p.peEsquerdoHistoria)??(ficticio&&pe?(pe==='destro'?fraco:95):null);
 const versatilidade=inteiro(p.versatilidadeHistoria)??(35+hash(id+'|versatilidade-historia-v1')%56);
 return {natural,pe,direito,esquerdo,versatilidade,origemPe:explicito?'cadastro':ficticio?'simulado':'desconhecido',familiaridade:Object.fromEntries(POSICOES_HISTORIA.map(v=>[v,familiaridadeHistoria(p,v)]))};
}
// Ajuste limitado à função explicitamente conhecida. Um ponta invertido
// não é penalizado por jogar no lado oposto; posição por si só não prova função.
export function ajustePePosicionalHistoria(p,vaga,funcao=null){
 const v=normalizarPosicao(vaga);
 if(!['LD','LE','PD','PE'].includes(v)||!['amplitude','cortar-dentro'].includes(funcao))return 0;
 const perfil=perfilPosicionalHistoria(p);if(!perfil?.pe)return 0;
 if(perfil.pe==='ambidestro')return -.02;
 const direita=v==='LD'||v==='PD',esperaDireita=funcao==='amplitude'?direita:!direita;
 return (perfil.pe==='destro')===esperaDireita?-.02:.03;
}
// Escala de apresentação própria 1–200: não altera OVR nem simula CA do FM.
export function capacidadeEscala200Historia(ovr){
 if(!Number.isFinite(ovr))return null;
 return 1+Math.round((clamp(ovr,1,99)-1)*199/98);
}
