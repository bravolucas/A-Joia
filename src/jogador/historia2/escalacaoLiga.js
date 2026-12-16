// H5/H7 — política experimental de participação na liga.
// Não altera o placar, o elenco de IA, a saúde ou o fechamento anual.
import {diagnosticarTitularidadeH5} from './titularidade.js';
import {cargaClubeH7} from './cargaFisica.js';
import {preverMicrocicloH7} from './treinoCalendario.js';
import {nivelMensalH4} from './evolucaoEfetiva.js';
import {disponibilidadeH7} from './saudeLiga.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=x=>Number.isFinite(x)?x:null;
export function prepararEscalacaoH(c,card,ovr){
 if(c?.historia2?.versao!==1||c.historia2.ativo!==true||c.historia2.motorLiga!==1||c.tecnico||c.aposentado||card?.livroH6?.atletaId!==c.museuId||card.ano!==c.ano||Object.hasOwn(card,'escalacaoH'))return card;
 const d=diagnosticarTitularidadeH5(c,ovr);if(!d||d.clube!==card.clube)return card;
 // A concorrência é um retrato do início da edição, não disponibilidade ao vivo.
 const rival=d.concorrentes.find(p=>p.disponivel);
 return {...card,escalacaoH:{versao:1,atletaId:c.museuId,ano:card.ano,clube:card.clube,ovr,
  rivalOvr:num(rival?.ovr),rivalNome:rival?.nome??null,confianca:num(d.confiancaProjeto),treinador:d.treinador?.nome??null}};
}
export function contextoEscalacaoH(card,rodada){
 const e=card?.escalacaoH,h=card?.livroH6,l=card?.ligaPropria;
 if(e?.versao!==1||h?.versao!==1||h.conflito||e.atletaId!==h.atletaId||e.clube!==card.clube||e.ano!==card.ano||!Array.isArray(h.partidas)||!Array.isArray(l?.rodadas)||!Number.isInteger(l.indice)||l.rodadas[l.indice]?.rodada!==rodada?.rodada||!Number.isFinite(rodada?.data)||!Number.isFinite(e.ovr))return null;
 const anteriores=l.rodadas.slice(0,l.indice),ids=new Map(h.partidas.filter(p=>p.competicao==='liga').map(p=>[p.id,p]));
 const fichas=anteriores.map(r=>{
  const p=ids.get(JSON.stringify([card.ano,'liga','liga|'+l.liga+'|'+r.rodada]));
  const f=p?.ficha;
  return p?.data===r.data&&p.casa===(r.casa?card.clube:r.adversario)&&p.fora===(r.casa?r.adversario:card.clube)&&f&&[f.minutos,f.gols,f.assistencias].every(v=>Number.isSafeInteger(v)&&v>=0)&&f.minutos<=90?f:null;
 });
 const recentes=fichas.slice(-5),validas=recentes.filter(Boolean);
 const fisico=cargaClubeH7(card,rodada.data,{rodadasConfirmadas:anteriores.map((r,i)=>({...r,ficha:fichas[i]}))});
 const minutos=fisico&&!fisico.ligaIncompleta?fisico.minutos:null;
 const dias=anteriores.length?Math.max(0,(rodada.data-anteriores.at(-1).data)*30):null;
 const producao=validas.length>=3&&validas.length===recentes.length?validas.reduce((n,f)=>n+f.gols+f.assistencias,0)/validas.length:null;
 // O valor é um limite inferior observado: não presume recuperação de jogos sem ficha.
 const carga=fisico?.carga??null;
 const base=clamp(num(card.share)??.7,.05,.95);
 const evolucao=nivelMensalH4(card),ovrEfetivo=clamp(e.ovr+(evolucao?.deltaOvr??0),40,99);
 const disputa=e.rivalOvr===null?0:clamp((ovrEfetivo-e.rivalOvr)*.018,-.22,.22);
 const confianca=e.confianca===null?0:clamp((e.confianca-50)*.002,-.1,.1);
 const forma=producao===null?0:clamp((producao-.35)*.08,-.04,.10);
 const treino=preverMicrocicloH7(card,rodada);
 // Carga de treino é uma política do jogo, não altera lesão ou atributos canônicos.
 const ajuste=treino?.score!==null&&treino?.score!==undefined&&!treino.lacunas?clamp(treino.carga*.004,-.025,.025):0;
 const desgaste=carga===null?0:clamp(carga*.14+(fisico?.desgasteResidual??0)*.0015+ajuste,0,.24);
 const saude=disponibilidadeH7(card,rodada.data);
 const fator=saude?.situacao==='afastado'?0:saude?.situacao==='retorno'?.65:1;
 return {titular:clamp(base+disputa+confianca+forma-desgaste,.08,.94)*fator,entrada:clamp(base+.18+disputa*.5-desgaste*.4,.15,.98)*(fator===0?0:1),saude,
  minutosRecentes:minutos,diasDesdeLiga:dias,carga,producao,fisico,treino,evolucao,ovrEfetivo,treinador:e.treinador,rivalNome:e.rivalNome,escopo:'escalação de liga; concorrência inicial e carga parcial de clube'};
}
export function decidirParticipacaoH(ctx,rng,{duracao=90}={}){
 if(!ctx||typeof rng!=='function'||!Number.isFinite(ctx.titular)||!Number.isFinite(ctx.entrada)||duracao!==90)return null;
 if(ctx.saude?.situacao==='afastado')return {jogou:false,titular:false,minutos:0,entrada:null,saida:null,motivoAusencia:'lesao-h7'};
 const limite=ctx.saude?.situacao==='retorno'?ctx.saude.limite:90;
 const titular=rng()<ctx.titular;
 if(!titular&&rng()>=ctx.entrada)return {jogou:false,titular:false,minutos:0,entrada:null,saida:null};
 if(titular){
  const troca=ctx.carga!==null&&ctx.carga>=.45&&rng()<ctx.carga*.65;
  const minutos=Math.min(limite,troca?60+Math.floor(rng()*21):90);
  return {jogou:true,titular:true,minutos,entrada:null,saida:minutos<90?minutos:null};
 }
 const minutos=Math.min(limite,15+Math.floor(rng()*31));
 return {jogou:true,titular:false,minutos,entrada:91-minutos,saida:null};
}
