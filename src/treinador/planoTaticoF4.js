// F4: contrato de tática independente do calendário, ainda sem UI.
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
const estilos=['equilibrado','pressao','bloco-baixo','contra-ataque','posse'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function validarPlanoTaticoF4(plano,idsTitulares){
 const ids=new Set((idsTitulares||[]).map(String));
 if(ids.size!==11||!estilos.includes(plano?.estilo))return null;
 const converter=folha=>{
  if(!Array.isArray(folha)||folha.length!==11)return null;
  const vistos=new Set(),r=[];
  for(const vaga of folha){
   const id=String(vaga?.id),posicao=normalizarPosicao(vaga?.posicao);
   if(!ids.has(id)||vistos.has(id)||!posicao)return null;
   vistos.add(id);r.push({id,posicao});
  }
  return r.filter(x=>x.posicao==='GOL').length===1?r:null;
 };
 const comBola=converter(plano.comBola),semBola=converter(plano.semBola);
 if(!comBola||!semBola||comBola.find(x=>x.posicao==='GOL').id!==semBola.find(x=>x.posicao==='GOL').id)return null;
 const instrucoes={};
 for(const k of ['pressao','largura','ritmo','linha']){
  const n=plano.instrucoes?.[k]??50;if(!Number.isFinite(n)||n<0||n>100)return null;instrucoes[k]=Math.round(n);
 }
 return {versao:1,estilo:plano.estilo,comBola,semBola,instrucoes};
}
export function cargaTaticaF4(plano){
 if(!plano?.instrucoes)return null;
 const {pressao,ritmo,linha}=plano.instrucoes;
 return clamp((.5*pressao+.35*ritmo+.15*linha)/100,0,1);
}
