// F4: contrato de tática independente do calendário, ainda sem UI.
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {vagaEmMinutoHistoria} from '../simulacao/papeisPartidaHistoria.js';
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


// O editor trabalha com o onze congelado da sessão, não muda a escalação.
// Mantém o goleiro real e permite rearranjos de linha somente entre jogadores
// de campo. A aptidão cadastral não é adquirida ao editar uma formação.
export function planoInicialF4(titulares){
 if(!Array.isArray(titulares)||titulares.some(p=>p?.id==null))return null;
 const folha=titulares.map(p=>({id:String(p.id),posicao:normalizarPosicao(p.vaga??p.posicao)}));
 return validarPlanoTaticoF4({estilo:'equilibrado',comBola:folha,semBola:folha,instrucoes:{}},folha.map(p=>p.id));
}
export function validarPlanoDaSessaoF4(plano,estado){
 if(!estado?.manual||!estado.pilotoPosseF3||estado.ate!==0||estado.encerramento)return null;
 const atletas=estado.participantes.filter(p=>p.titular);
 const inicial=planoInicialF4(atletas);
 const valido=validarPlanoTaticoF4(plano,atletas.map(p=>p.id));
 if(!inicial||!valido)return null;
 const g=inicial.comBola.find(p=>p.posicao==='GOL').id;
 if(valido.comBola.find(p=>p.posicao==='GOL').id!==g)return null;
 return valido;
}

// F4.5: ajuste durante o jogo. Vale apenas para os minutos ainda não simulados
// (o motor lê o plano a cada minuto e nunca refaz minutos passados). Valida
// contra quem está em campo agora (após trocas) e mantém o goleiro em campo.
// Com expulsão ou lesão sem reposição (menos de 11), o ajuste fica indisponível.
export const LIMITE_AJUSTES_F4=5;
export function emCampoF4(estado){
 const m=Math.max(1,estado?.ate??0);
 return (estado?.participantes||[]).filter(p=>p.id!=null&&p.inicio<=m&&p.fim>=m&&!p.expulso&&!p.lesionado);
}
export function planoAtualF4(estado){
 const campo=emCampoF4(estado),ids=campo.map(p=>String(p.id)),atual=estado?.planosTaticosF4?.pro;
 if(atual&&validarPlanoTaticoF4(atual,ids))return atual;
 const base=planoInicialF4(campo.map(p=>({...p,vaga:vagaEmMinutoHistoria(p,Math.max(1,estado.ate))})));
 return base&&atual?{...base,estilo:atual.estilo,instrucoes:{...atual.instrucoes}}:base;
}
export function validarAjusteTaticoF4(plano,estado){
 if(!estado?.manual||!estado.pilotoPosseF3||estado.encerramento)return null;
 if(estado.ate===0)return validarPlanoDaSessaoF4(plano,estado);
 if(!(estado.ate>0)||estado.ate>=(estado.limiteManual??90))return null;
 if((estado.ajustesF4?.length??0)>=LIMITE_AJUSTES_F4)return null;
 const campo=emCampoF4(estado),m=Math.max(1,estado.ate);
 const valido=validarPlanoTaticoF4(plano,campo.map(p=>p.id));
 const gol=campo.filter(p=>vagaEmMinutoHistoria(p,m)==='GOL');
 if(!valido||gol.length!==1||valido.comBola.find(p=>p.posicao==='GOL').id!==String(gol[0].id))return null;
 // Repetir o plano em vigor não é um ajuste e não consome o limite.
 if(JSON.stringify(valido)===JSON.stringify(estado.planosTaticosF4?.pro))return null;
 return valido;
}
