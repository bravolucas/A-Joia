import {delegacaoImprensaHistoria,auxiliarDelegacaoHistoria} from './delegacaoHistoria.js';
// Notícias locais derivadas de partidas oficiais; não inventa eventos,
// jornalistas ou declarações reais. Entrevistas são escolhas da simulação.
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&!t.aposentado;
const clamp=n=>Math.max(0,Math.min(100,n));
export function partidasImprensaHistoria(t){
 if(!habilitado(t))return [];
 const vistos=new Set(),jogos=[];
 for(const j of t.calendarioRecentes||[]){
  if(!j.partidaId||vistos.has(j.partidaId)||j.ano!==t.ano||j.agregado||j.escalacao?.clube!==t.clube||![j.casa,j.fora].includes(t.clube)||j.casa===j.fora||!Number.isInteger(j.golsCasa)||!Number.isInteger(j.golsFora)||j.golsCasa<0||j.golsFora<0)continue;
  vistos.add(j.partidaId);
  const casa=j.casa===t.clube,pro=casa?j.golsCasa:j.golsFora,contra=casa?j.golsFora:j.golsCasa;
  jogos.push({id:j.partidaId,adversario:casa?j.fora:j.casa,pro,contra,resultado:pro>contra?'V':pro<contra?'D':'E',competicao:j.competicao||'Partida',data:j.data});
 }
 return jogos;
}
export function painelImprensaHistoria(t){
 if(!habilitado(t))return null;
 const jogos=partidasImprensaHistoria(t),recentes=jogos.slice(0,5),ult=recentes[0];
 const vitorias=recentes.filter(j=>j.resultado==='V').length,derrotas=recentes.filter(j=>j.resultado==='D').length;
 const torcida=clamp(Number.isFinite(t.torcida)?t.torcida:55),diretoria=clamp(Number.isFinite(t.diretoria)?t.diretoria:60);
 const pressao=Math.round((100-diretoria)*.58+(100-torcida)*.42);
 const s=t.imprensaHistoria,respostas=s?.clube===t.clube&&s.ano===t.ano&&Array.isArray(s.respostas)?s.respostas:[];
 const tema=recentes.length>=3&&derrotas>=3?'crise':recentes.length>=3&&vitorias>=3?'boa-fase':ult?.pro-ult?.contra>=3?'goleada':ult?.contra-ult?.pro>=3?'derrota-ampla':null;
 const bloqueio=jogos.slice(0,3).some(j=>respostas.some(r=>r.id===j.id));
 const entrevista=ult&&tema&&!bloqueio&&respostas.length<32&&t.fase==='calendario'&&!t.partidaManualHistoria&&!t.copasEmJogo?.pausa&&!t.resultadoLigaPendente?{id:ult.id,tema,pergunta:tema==='crise'?'Como o treinador pretende reagir à sequência de derrotas?':tema==='boa-fase'?'Como manter o desempenho recente?':tema==='goleada'?'Qual o significado dessa vitória expressiva?':'Como o elenco vai responder a essa derrota?'}:null;
 const noticias=recentes.map(j=>({...j,titulo:t.clube+' '+(j.resultado==='V'?'vence':j.resultado==='D'?'perde para':'empata com')+' '+j.adversario+' por '+j.pro+' × '+j.contra}));
 return {pressao,torcida,diretoria,vitorias,derrotas,jogos:recentes.length,noticias,entrevista,respostas};
}
export const RESPOSTAS_IMPRENSA_HISTORIA=Object.freeze([
 {id:'responsabilidade',nome:'Assumir a responsabilidade',texto:'O resultado é responsabilidade do nosso trabalho. Vamos corrigir os erros.'},
 {id:'grupo',nome:'Valorizar o grupo',texto:'Confio no elenco. Nosso foco está na próxima partida.'},
 {id:'cautela',nome:'Manter os pés no chão',texto:'Não podemos tirar conclusões de poucos jogos. Seguiremos trabalhando.'}
]);
export function responderImprensaHistoria(c,opcao,ctx={}){
 return {...c,tecnico:aplicarRespostaImprensaHistoria(c?.tecnico,opcao,ctx)};
}
function aplicarRespostaImprensaHistoria(t,opcao,ctx={},extra={}){
 const p=painelImprensaHistoria(t),e=p?.entrevista;
 if(!e||ctx.clube!==t.clube||ctx.ano!==t.ano||ctx.id!==e.id||!RESPOSTAS_IMPRENSA_HISTORIA.some(r=>r.id===opcao))throw Error('Entrevista indisponível ou desatualizada.');
 const crise=['crise','derrota-ampla'].includes(e.tema);
 const delta=opcao==='responsabilidade'?(crise?{torcida:2,moral:0}:{torcida:0,moral:0}):opcao==='grupo'?{torcida:crise?-1:1,moral:1}:{torcida:crise?0:1,moral:0};
 const resposta={id:e.id,tema:e.tema,opcao,delta,...extra};
 return {...t,torcida:clamp(p.torcida+delta.torcida),moral:clamp((Number.isFinite(t.moral)?t.moral:50)+delta.moral),imprensaHistoria:{versao:1,clube:t.clube,ano:t.ano,respostas:[...p.respostas,resposta]}};
}
// Coletiva delegada: responde a entrevista pendente logo após o jogo registrado.
export function responderImprensaDelegadaHistoria(t){
 const d=delegacaoImprensaHistoria(t),e=d&&painelImprensaHistoria(t)?.entrevista;
 if(!e)return t;
 const opcao=['crise','derrota-ampla'].includes(e.tema)?'responsabilidade':'cautela';
 return aplicarRespostaImprensaHistoria(t,opcao,{clube:t.clube,ano:t.ano,id:e.id},{por:'auxiliar',responsavel:auxiliarDelegacaoHistoria(t)?.nome||'Auxiliar contratado'});
}
