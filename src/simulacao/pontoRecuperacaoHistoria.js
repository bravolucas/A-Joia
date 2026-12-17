import {SAVE_HISTORIA,SAVE_TREINADOR} from './chavesCarreira.js';
// Somente encerramentos confirmados pelo arquivo histórico, não prévias ou
// resultados parciais. Um ponto móvel por slot (não um backup por clique).
export function candidatoPontoHistoria(chave,valor){
 const c=valor?.c,t=c?.tecnico;
 if(![SAVE_HISTORIA,SAVE_TREINADOR].includes(chave)||!['tecnico','fim'].includes(valor?.etapa)||t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||!['resultado','aposentado'].includes(t.fase)||typeof c.codigo!=='string'||!c.codigo||typeof c.nome!=='string'||!c.nome||!Number.isInteger(t.ano))return null;
 if(t.origem!==(chave===SAVE_TREINADOR?'treinador-independente':'historia-jogador'))return null;
 const a=t.temporadas?.at(-1),u=t.universo||c.universo;
 if(!Number.isInteger(a?.ano)||a.ano>=t.ano||a.interrompida||a.avaliacaoDiretoria?.pendente||a.avaliacaoSelecaoPendente||!Array.isArray(u?.anos)||!u.anos.includes(a.ano)||t.copasEmJogo||t.partidaManualHistoria||t.resultadoLigaPendente)return null;
 return {versao:1,chave,codigo:c.codigo,nome:c.nome,ano:a.ano,anoCarreira:t.ano,origem:t.origem};
}
export function atualizarPontoHistoria(anterior,candidato){
 return !!candidato&&(!anterior||anterior.codigo!==candidato.codigo||anterior.ano<candidato.ano);
}
