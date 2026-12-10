// Aptidão de emergência: não altera posição, OVR natural ou contrato.
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {podeAtuarNaVaga} from '../simulacao/escalacaoApta.js';
const setores={ZAG:'DEF',LD:'DEF',LE:'DEF',VOL:'MEI',MC:'MEI',MEI:'MEI',PD:'ATA',PE:'ATA',ATA:'ATA'};
const perto={ZAG:['VOL','LD','LE'],LD:['ZAG','LE','PD','VOL'],LE:['ZAG','LD','PE','VOL'],VOL:['ZAG','MC'],MC:['VOL','MEI'],MEI:['MC','PD','PE','ATA'],PD:['PE','LD','MEI','ATA'],PE:['PD','LE','MEI','ATA'],ATA:['PD','PE','MEI']};
export function perdaPosicionalHistoria(j,vaga){
 const p=normalizarPosicao(j?.posicao),v=normalizarPosicao(vaga);
 if(podeAtuarNaVaga(j,v))return 0;
 if(v==='GOL')return .60;
 if(p==='GOL')return .45;
 if(!p||!v)return .30;
 if(perto[v]?.includes(p))return .10;
 if(setores[p]&&setores[p]===setores[v])return .18;
 return .30;
}
export function projetarImprovisoHistoria(j,vaga){
 const perda=perdaPosicionalHistoria(j,vaga);
 if(!perda)return {...j};
 const base=Number.isFinite(j.ovrEfetivoHistoria)?j.ovrEfetivoHistoria:Number.isFinite(j.ovr)?j.ovr:Number.isFinite(j.qualidade)?j.qualidade:50;
 return {...j,improvisado:true,penalidadePosicionalHistoria:perda,ovrEfetivoHistoria:Math.max(1,Math.round(base*(1-perda)))};
}
// Preenche somente vagas restantes, usando atletas reais ainda não utilizados.
// Escolhe primeiro as vagas de linha para reservar a maior aptidão de goleiro disponível.
export function preencherImprovisosHistoria(atletas,vagas,resultado){
 const id=j=>String(j.mundoId??j.id);
 const usados=new Set(resultado.filter(Boolean).map(id)),restantes=atletas.filter(j=>!usados.has(id(j)));
 const saida=[...resultado];
 const abertos=vagas.map((vaga,i)=>({vaga,i})).filter(x=>!saida[x.i]);
 // Selecionar o par com melhor rendimento; a goleira recebe um atleta se houver.
 // Prioriza existência de goleiro, mesmo se a equipe não tiver 11 disponíveis.
 abertos.sort((a,b)=>Number(b.vaga==='GOL')-Number(a.vaga==='GOL')||a.i-b.i);
 for(const {vaga,i} of abertos){
  if(!restantes.length)break;
  const candidatos=restantes.map(j=>({j,p:projetarImprovisoHistoria(j,vaga)})).sort((a,b)=>
    (vaga==='GOL'?(a.j.posicao==='GOL'?0:1)-(b.j.posicao==='GOL'?0:1):0)||
    b.p.ovrEfetivoHistoria-a.p.ovrEfetivoHistoria||id(a.j).localeCompare(id(b.j)));
  const escolhido=candidatos[0];saida[i]={...escolhido.p,vaga};restantes.splice(restantes.indexOf(escolhido.j),1);
 }
 return saida;
}
