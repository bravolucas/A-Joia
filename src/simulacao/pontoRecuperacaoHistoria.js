import {SAVE_HISTORIA,SAVE_TREINADOR} from './chavesCarreira.js';
// Somente encerramentos confirmados pelo arquivo histórico, não prévias ou
// resultados parciais. Um ponto móvel por slot (não um backup por clique).
// Atleta da História (H1): ponto só entre temporadas, com o último ano já
// fechado em c.temporadas e no arquivo histórico. Nenhum card de temporada aberta.
const ETAPAS_ENTRE_TEMPORADAS=new Set(['fechamento','bolaOuro','festa','resumo','coletiva','traco','evento','negociacao']);
export const ORIGEM_PONTO_ATLETA='historia-jogador-atleta';
export function identidadePontoAtleta(valor){
 const c=valor?.c,a=c?.temporadas?.at?.(-1);
 if(!c||c.tecnico||!Number.isInteger(c.ano)||!Number.isInteger(a?.ano)||a.ano>=c.ano)return null;
 return {ano:a.ano,anoCarreira:c.ano};
}
function candidatoAtleta(chave,valor){
 const c=valor?.c;
 if(chave!==SAVE_HISTORIA||!ETAPAS_ENTRE_TEMPORADAS.has(valor?.etapa)||typeof c?.codigo!=='string'||!c.codigo||typeof c.nome!=='string'||!c.nome)return null;
 const id=identidadePontoAtleta(valor);if(!id)return null;
 if(valor.card&&valor.card.ano!==id.ano)return null;
 if(valor.resultadoLiga||c.copasEmJogo||!Array.isArray(c.universo?.anos)||!c.universo.anos.includes(id.ano))return null;
 return {versao:1,chave,codigo:c.codigo,nome:c.nome,ano:id.ano,anoCarreira:id.anoCarreira,origem:ORIGEM_PONTO_ATLETA};
}
export function candidatoPontoHistoria(chave,valor){
 const c=valor?.c,t=c?.tecnico;
 if(c&&!t)return candidatoAtleta(chave,valor);
 if(![SAVE_HISTORIA,SAVE_TREINADOR].includes(chave)||!['tecnico','fim'].includes(valor?.etapa)||t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||!['resultado','aposentado'].includes(t.fase)||typeof c.codigo!=='string'||!c.codigo||typeof c.nome!=='string'||!c.nome||!Number.isInteger(t.ano))return null;
 if(t.origem!==(chave===SAVE_TREINADOR?'treinador-independente':'historia-jogador'))return null;
 const a=t.temporadas?.at(-1),u=t.universo||c.universo;
 if(!Number.isInteger(a?.ano)||a.ano>=t.ano||a.interrompida||a.avaliacaoDiretoria?.pendente||a.avaliacaoSelecaoPendente||!Array.isArray(u?.anos)||!u.anos.includes(a.ano)||t.copasEmJogo||t.partidaManualHistoria||t.resultadoLigaPendente)return null;
 return {versao:1,chave,codigo:c.codigo,nome:c.nome,ano:a.ano,anoCarreira:t.ano,origem:t.origem};
}
export function atualizarPontoHistoria(anterior,candidato){
 return !!candidato&&(!anterior||anterior.codigo!==candidato.codigo||anterior.ano<candidato.ano);
}
