// F6.4 — conversas com o grupo no modo manual: uma antes do jogo e uma no intervalo.
// O efeito base depende do contexto; a personalidade de quem está em campo soma até 3%.
import {tracosOcultosF1,rotuloPersonalidadeF1} from './personalidadeF1.js';
export const TONS_PRELECAO_HISTORIA=Object.freeze(['elogiar','cobrar','acalmar','motivar']);
// [ataque, chances do adversário]
const INTERVALO=Object.freeze({
 vencendo:{elogiar:[1.03,1],acalmar:[1,.96],cobrar:[.97,1.02],motivar:[1.02,1]},
 empatando:{elogiar:[1,1],acalmar:[.98,.97],cobrar:[1.03,1],motivar:[1.05,1]},
 perdendo:{elogiar:[.96,1],acalmar:[.97,.97],cobrar:[1.06,1],motivar:[1.04,1]},
});
const PRE_JOGO=Object.freeze({
 favorito:{elogiar:[.98,1],acalmar:[1,.98],cobrar:[1.02,1],motivar:[1.01,1]},
 equilibrado:{elogiar:[1.01,1],acalmar:[.99,.98],cobrar:[1.01,1],motivar:[1.03,1]},
 azarao:{elogiar:[1.02,1],acalmar:[.98,.96],cobrar:[.98,1.01],motivar:[1.03,1]},
});
const REACOES=Object.freeze({
 elogiar:{bem:t=>t.lealdade>=14,mal:t=>t.profissionalismo<=10},
 cobrar:{bem:t=>t.determinacao>=15,mal:t=>t.temperamento<=7||t.pressao<=6},
 acalmar:{bem:t=>t.temperamento<=7||t.pressao<=6,mal:t=>t.ambicao>=14},
 motivar:{bem:t=>t.jogosImportantes>=14,mal:t=>t.consistencia<=6},
});
const limitar=(n,a,b)=>Math.max(a,Math.min(b,n));
export function efeitoPrelecaoHistoria(tom,{pro,contra}){
 const situacao=pro>contra?'vencendo':pro<contra?'perdendo':'empatando',f=INTERVALO[situacao][tom];
 return f?{situacao,pro:f[0],contra:f[1]}:null;
}
export function efeitoPrelecaoInicialHistoria(tom,{pro,contra}){
 const situacao=pro>=contra*1.25?'favorito':contra>=pro*1.25?'azarao':'equilibrado',f=PRE_JOGO[situacao][tom];
 return f?{situacao,pro:f[0],contra:f[1]}:null;
}
const emCampo=estado=>(estado?.participantes||[]).filter(p=>p.fim>estado.ate&&!p.expulso&&!p.lesionado&&(estado.ate===0?p.titular:p.inicio<=estado.ate));
export function reacoesPrelecaoHistoria(estado,tom){
 const regra=REACOES[tom],bem=[],mal=[];let total=0;
 if(regra)for(const p of emCampo(estado)){
  const t=tracosOcultosF1(p);if(!t)continue;total++;
  const a=regra.bem(t),b=regra.mal(t);if(a===b)continue;(a?bem:mal).push(p.nome);
 }
 return {bem,mal,ajuste:total?limitar((bem.length-mal.length)/total*.06,-.03,.03):0};
}
export function aplicarPrelecaoHistoria(estado,tom,placar,taxas){
 const inicial=estado?.ate===0,campo=inicial?'prelecaoInicialHistoria':'prelecaoHistoria';
 if(!estado?.manual||![0,45].includes(estado.ate)||estado[campo])throw new Error('A conversa no vestiário só acontece antes do jogo e no intervalo, uma vez em cada.');
 const base=inicial?efeitoPrelecaoInicialHistoria(tom,taxas||{}):efeitoPrelecaoHistoria(tom,placar||{});
 if(!base||(inicial?!Number.isFinite(taxas?.pro)||!Number.isFinite(taxas?.contra):!Number.isInteger(placar?.pro)||!Number.isInteger(placar?.contra)))throw new Error('Conversa indisponível.');
 const {bem,mal,ajuste}=reacoesPrelecaoHistoria(estado,tom),acalma=tom==='acalmar';
 return {...estado,[campo]:{minuto:inicial?1:46,ate:inicial?45:90,tom,situacao:base.situacao,
  pro:acalma?base.pro:base.pro+ajuste,contra:acalma?base.contra-ajuste:base.contra,bem,mal}};
}
export function fatoresPrelecaoHistoria(estado,minuto){
 let pro=1,contra=1;
 for(const c of [estado.prelecaoInicialHistoria,estado.prelecaoHistoria])if(c&&minuto>=c.minuto&&minuto<=c.ate){pro*=c.pro;contra*=c.contra;}
 return {pro,contra};
}
/** Perfis que se destacam em campo, para o treinador escolher o tom sem ver números. */
export function perfisEmCampoHistoria(estado){
 const n=new Map();
 for(const p of emCampo(estado)){const r=rotuloPersonalidadeF1(tracosOcultosF1(p));if(r&&r!=='Equilibrado')n.set(r,(n.get(r)||0)+1);}
 return [...n].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt-BR')).slice(0,3).map(([rotulo,total])=>({rotulo,total}));
}
