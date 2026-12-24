// F6.3: promessa de aprendizado de posição (Treinador História V2). O treino
// em si continua sendo o plano individual F5; aqui só se registra o compromisso.
// Progresso lido da exposição já registrada; o julgamento final usa a posição
// efetivamente aprendida no fechamento canônico. Nada é aprendido por aqui.
import {opcoesAprendizadoPosicionalF5,metaAprendizadoPosicionalF5} from '../simulacao/aprendizadoPosicionalF5.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
export const IMPACTO_PROMESSA_POSICAO_F6=Object.freeze({cumprida:4,descumprida:-4});
export function criarPromessaPosicaoF6(p,posicao,ano){
 const meta=metaAprendizadoPosicionalF5(p);
 if(!Number.isInteger(ano)||meta===null||!opcoesAprendizadoPosicionalF5(p).some(x=>x.posicao===posicao))return null;
 return {versao:1,ano,posicao,metaDias:meta};
}
export const aprendeuPosicaoF6=(atleta,posicao)=>Array.isArray(atleta?.posicoesSecundarias)&&atleta.posicoesSecundarias.some(x=>x&&typeof x==='object'&&(x.apto===true||x.apta===true)&&normalizarPosicao(x.posicao??x.id)===posicao);
// Durante a edição: dias de plano individual na posição prometida.
export function progressoPromessaPosicaoF6(p,{atleta=null,exposicao=null,ano=null}={}){
 if(p?.versao!==1||!p.posicao||!Number.isInteger(p.metaDias))return null;
 if(!atleta)return {status:'encerrada',impacto:0,dias:0};
 if(aprendeuPosicaoF6(atleta,p.posicao))return {status:'cumprida',impacto:0,dias:p.metaDias};
 const atual=exposicao?.versao===1&&exposicao.ano===ano&&ano===p.ano&&Array.isArray(exposicao.registros)?exposicao.registros.find(x=>x?.id===String(atleta.mundoId??atleta.id)&&x.funcao==='posicao:'+p.posicao):null;
 return {status:'em-andamento',impacto:0,dias:Number.isInteger(atual?.dias)?atual.dias:0};
}
// Na edição seguinte: aprendida (cumprida) ou não (descumprida, efeito leve,
// porque o aprendizado também depende de tempo e disponibilidade do atleta).
export function avaliarPromessaPosicaoF6(p,{atleta=null}={}){
 if(p?.versao!==1||!p.posicao)return null;
 if(!atleta)return {status:'encerrada',impacto:0};
 return aprendeuPosicaoF6(atleta,p.posicao)?{status:'cumprida',impacto:IMPACTO_PROMESSA_POSICAO_F6.cumprida}:{status:'descumprida',impacto:IMPACTO_PROMESSA_POSICAO_F6.descumprida};
}
