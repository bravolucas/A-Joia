// Aptidão de emergência: não altera posição, OVR natural ou contrato.
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {podeAtuarNaVaga} from '../simulacao/escalacaoApta.js';
import {posicoesEspelhadasHistoria,familiaridadeHistoria,ajustePePosicionalHistoria} from '../simulacao/perfilPosicionalHistoria.js';
const setores={ZAG:'DEF',LD:'DEF',LE:'DEF',VOL:'MEI',MC:'MEI',MEI:'MEI',PD:'ATA',PE:'ATA',ATA:'ATA'};
const perto={ZAG:['VOL','LD','LE'],LD:['ZAG','LE','PD','VOL'],LE:['ZAG','LD','PE','VOL'],VOL:['ZAG','MC'],MC:['VOL','MEI'],MEI:['MC','PD','PE','ATA'],PD:['PE','LD','MEI','ATA'],PE:['PD','LE','MEI','ATA'],ATA:['PD','PE','MEI']};
export function perdaPosicionalHistoria(j,vaga,funcao=null){
 const p=normalizarPosicao(j?.posicao),v=normalizarPosicao(vaga);
 if(podeAtuarNaVaga(j,v))return 0;
 // Não converter experiência genérica de linha em aptidão de goleiro.
 if(v==='GOL')return .60;
 if(p==='GOL')return .45;
 let base=.30;
 if(posicoesEspelhadasHistoria(p,v))base=.05;
 else if(perto[v]?.includes(p))base=.10;
 else if(setores[p]&&setores[p]===setores[v])base=.18;
 return Math.max(0,base+ajustePePosicionalHistoria(j,v,funcao))*(1-familiaridadeHistoria(j,v)/100);
}
export function projetarImprovisoHistoria(j,vaga,funcao=null){
 const perda=perdaPosicionalHistoria(j,vaga,funcao);
 if(!perda)return {...j};
 const base=Number.isFinite(j.ovrEfetivoHistoria)?j.ovrEfetivoHistoria:Number.isFinite(j.ovr)?j.ovr:Number.isFinite(j.qualidade)?j.qualidade:50;
 return {...j,improvisado:true,penalidadePosicionalHistoria:perda,ovrEfetivoHistoria:Math.max(1,Math.round(base*(1-perda)))};
}
// Preenche somente vagas restantes, usando atletas reais ainda não utilizados.
// Prioriza a presença de um goleiro, inclusive com equipe incompleta.
export function preencherImprovisosHistoria(atletas,vagas,resultado){
 const id=j=>String(j.mundoId??j.id);
 const usados=new Set(resultado.filter(Boolean).map(id)),restantes=atletas.filter(j=>!usados.has(id(j)));
 const saida=[...resultado];
 const gk=vagas.indexOf('GOL');
 if(gk>=0&&!saida[gk]&&!restantes.length){
  const ocupados=saida.map((j,i)=>({j,i})).filter(x=>x.j&&x.i!==gk).sort((a,b)=>projetarImprovisoHistoria(b.j,'GOL').ovrEfetivoHistoria-projetarImprovisoHistoria(a.j,'GOL').ovrEfetivoHistoria||id(a.j).localeCompare(id(b.j)));
  if(ocupados.length){const {j,i}=ocupados[0];restantes.push(j);saida[i]=null;}
 }
 const abertos=vagas.map((vaga,i)=>({vaga,i})).filter(x=>!saida[x.i]);
 // Selecionar o par com melhor rendimento; a goleira recebe um atleta se houver.
 // Prioriza existência de goleiro, mesmo se a equipe não tiver 11 disponíveis.
 abertos.sort((a,b)=>Number(b.vaga==='GOL')-Number(a.vaga==='GOL')||a.i-b.i);
 for(const {vaga,i} of abertos){
  if(!restantes.length)break;
  const candidatos=restantes.map(j=>({j,p:projetarImprovisoHistoria(j,vaga)})).sort((a,b)=>
    (vaga==='GOL'?(a.j.posicao==='GOL'?0:1)-(b.j.posicao==='GOL'?0:1):0)||
    (b.p.ovrEfetivoHistoria??b.p.ovr??b.p.qualidade??0)-(a.p.ovrEfetivoHistoria??a.p.ovr??a.p.qualidade??0)||id(a.j).localeCompare(id(b.j)));
  const escolhido=candidatos[0];saida[i]={...escolhido.p,vaga};restantes.splice(restantes.indexOf(escolhido.j),1);
 }
 return saida;
}
