import {podeOperarComissaoHistoria} from './delegacaoHistoria.js';
import {shortlistContratacoesF8} from './planejamentoContratacoesF8.js';
const inteiro=n=>Number.isSafeInteger(n)&&n>=0;
export function diretorEsportivoF7(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube||t.demitido||t.desempregado||t.aposentado||t.gestao?.clube!==t.clube||t.gestao.ano!==t.ano)return null;
 return (t.gestao.comissao||[]).find(p=>p.id==='diretor-esportivo'&&p.profissionalId!=null&&p.ano===t.ano)||null;
}
export function mandatoDiretorF7(t){
 const p=diretorEsportivoF7(t),d=t?.mandatoDiretorF7;
 return p&&d?.versao===1&&d.clube===t.clube&&d.ano===t.ano&&d.responsavel===String(p.profissionalId)&&inteiro(d.investimentoMax)&&inteiro(d.salarioTotalMax)&&Number.isInteger(d.limite)&&d.limite>=1&&d.limite<=5&&Number.isInteger(d.partidas)&&d.partidas>=0&&d.partidas<4?d:null;
}
export function configurarMandatoDiretorF7(c,modo,ctx={}){
 const t=c?.tecnico,p=diretorEsportivoF7(t);
 if(!podeOperarComissaoHistoria(t)||ctx.clube!==t.clube||ctx.ano!==t.ano||!['manual','diretor'].includes(modo))throw Error('Mandato do diretor indisponível nesta etapa.');
 if(modo==='diretor'&&(!p||!inteiro(ctx.investimentoMax)||!inteiro(ctx.salarioTotalMax)||!Number.isInteger(ctx.limite)||ctx.limite<1||ctx.limite>5))throw Error('Exige diretor vigente, limites financeiros válidos e 1 a 5 alvos.');
 const anterior=mandatoDiretorF7(t);
 const d=modo==='manual'?null:{versao:1,clube:t.clube,ano:t.ano,responsavel:String(p.profissionalId),investimentoMax:ctx.investimentoMax,salarioTotalMax:ctx.salarioTotalMax,limite:ctx.limite,partidas:0,relatorio:null};
 if(d&&anterior&&['investimentoMax','salarioTotalMax','limite'].every(k=>d[k]===anterior[k]))return c;
 return {...c,tecnico:{...t,mandatoDiretorF7:d}};
}
// Apenas jogos confirmados, novos e do escopo atual. Relatório consultivo;
// não modifica scouting, caixa, folha, elenco, ofertas ou RNG.
export function avancarMandatoDiretorF7(antes,c,j){
 const t=c?.tecnico,d=mandatoDiretorF7(t),a=t?.acompanhamentoMensalF2,ant=antes?.tecnico?.acompanhamentoMensalF2;
 if(!d||!j?.partidaId||j.ano!==d.ano||j.escalacao?.clube!==d.clube||j.wo||j.agregado||j.finalPendente||j.dinamicaHistoria?.encerramento||a?.ano!==d.ano||a.clube!==d.clube||!a.partidas?.includes(j.partidaId)||(ant?.ano===d.ano&&ant.clube===d.clube&&ant.partidas?.includes(j.partidaId)))return c;
 const partidas=d.partidas+1;
 let relatorio=d.relatorio??null;
 if(partidas===4){
  const plano=shortlistContratacoesF8(c,{limite:d.limite,investimentoMax:d.investimentoMax,salarioTotalMax:d.salarioTotalMax});
  relatorio={partidaId:String(j.partidaId),data:Number.isFinite(j.data)?j.data:null,plano};
 }
 return {...c,tecnico:{...t,mandatoDiretorF7:{...d,partidas:partidas%4,relatorio}}};
}
