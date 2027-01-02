import {decisaoCopa,idaVoltaNaFase} from '../treinador/copasEscolha.js';
const meses=['','JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];
export function dataCopa(c){
 return Math.max(dataPrevistaDaCopa(c),c.dataMinimaVoltaIA??-Infinity);
}
function dataPrevistaDaCopa(c){
 const d=decisaoCopa(c),t=c.tamanho||16;
 if(c.tipo==='copaMundo')return c.fase==='grupos'?6.1+c.rodada*.15:t>=16?6.75:t>=8?7.05:t>=4?7.2:7.4;
 if(c.regulamento==='paulista-a1')return c.fase==='grupos'?1.3+c.rodada*.17:t>=8?2.8:t===4?3.05:3.28+(c.pernaIda||c.idaIA?.length?0.24:0);
 if(c.tipo==='estadual')return c.fase==='grupos'?1+(c.rodada/Math.max(1,c.totalRodadas))*1.5:t<=2?3.3:3.1;
 if(c.tipo==='mundial')return c.formato==='mundial32'?(c.fase==='grupos'?6.15+c.rodada*.1:t>=16?6.8:t>=8?7.05:t>=4?7.2:7.4):12.2+(c.roteiroMundial?.length?(3-c.roteiroMundial.length)*.12:.36);
 const europeu=c.formato==='liga'||c.regiao==='europa';
 if(d?.grupo||(c.agendaIA||c.gruposSincronizadosHistoria)&&['liga','grupos'].includes(c.fase))return europeu?-3+(c.rodada/Math.max(1,c.totalRodadas-1))*4.2:4.1+c.rodada*.4;
 const intervaloSul=c.gruposSincronizadosHistoria&&idaVoltaNaFase(c)&&(c.pernaIda||c.idaIA?.length)?0.24:0;
 if(c.preliminarAtivaHistoria){const p=c.preliminarAtivaHistoria;return 4.1-(p.total-p.rodada+1)*.5+Math.max(intervaloSul,c.resultado?.jogo?.partidas?.length===2?.24:0);}
 if(c.preContinental)return (europeu?-5:3.7)+intervaloSul;
 if(!europeu&&(c.pendenteIA?.playoff||c.playoff)&&c.tipo==='continental')return 7.4+intervaloSul;
 const intervalo=c.agendaIA&&idaVoltaNaFase(c)&&(c.pernaIda||c.pendenteIA&&c.idaIA)?0.24:0;
 return Math.max(intervalo,intervaloSul)+(europeu?(t>16?2.1:t===16?3.1:t===8?4.1:t===4?4.7:5.5):(t>=64?2.3:t>=32?3.6:t===16?8.1:t===8?9.1:t===4?10.1:c.tipo==='copa'?11.8:11.5));
}
export function rotuloData(valor,ano){const mes=Math.floor(valor),normal=((mes-1)%12+12)%12+1;return `${meses[normal]} ${ano+(mes<=0?-1:0)}`;}
export function criarAgenda(campeonatos,{ano,clube,liga,externos=[]}={}){
 const europa=campeonatos.some(c=>c.formato==='liga')||liga?.europa;
 const marcos=liga?[{id:'inicio',data:europa?-4:liga?.brasil&&ano>=2026?1.5:3.8,titulo:'A liga vai começar',fracao:0},{id:'metade',data:europa?.1:7.5,titulo:'Metade do campeonato',fracao:.5},{id:'fim',data:europa?5.8:12.05,titulo:'Fim do campeonato',fracao:1}].map(x=>({...x,tipo:'liga',...liga})):[];
 return selecionarAgenda({calendarioVersao:1,ano,clube,campeonatos,indice:0,concluidas:[],vistos:[],eventos:[...marcos,...externos],dataAtual:europa?-5:1});
}
export function selecionarAgenda(p){
 const candidatos=p.campeonatos.map((c,i)=>({i,data:Math.max(p.dataAtual,dataCopa(c))})).filter(x=>!p.concluidas.includes(x.i));
 const externos=p.eventos.filter(x=>!p.vistos.includes(x.id)).map(x=>({...x,data:Math.max(p.dataAtual,x.data)}));
 const primeiro=[...candidatos,...externos].sort((a,b)=>a.data-b.data)[0];
 if(!primeiro)return null;
 return {...p,indice:primeiro.i??-1,pausa:primeiro.i==null?primeiro:null,dataAtual:primeiro.data};
}
export function chaveAgenda(p){return p?.pausa?`${p.ano}|${p.clube}|calendario|${p.pausa.id}`:null;}
export function avancarPausa(p){return selecionarAgenda({...p,vistos:[...p.vistos,p.pausa.id],pausa:null});}
export function contextoAgenda(p){if(!p?.calendarioVersao)return null;return {data:rotuloData(p.dataAtual,p.ano),liga:p.eventos.find(x=>x.tipo==='liga')?.nome,etapa:p.pausa?.titulo};}
/** Data com dia: "14 MAR 2030". As datas do calendário são meses decimais. */
export function rotuloDia(valor,ano){if(!Number.isFinite(valor))return '';const mes=Math.floor(valor),dia=Math.min(28,1+Math.floor((valor-mes)*28));return `${dia} ${rotuloData(valor,ano)}`;}

const MESES_EXTENSO=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
// As datas do jogo são meses decimais, com 28 dias por mês; valores abaixo de 1 são do ano anterior.
export const mesDe=data=>Math.floor(data),diaDoMes=data=>Math.min(28,1+Math.floor((data-mesDe(data))*28)),diaAbsoluto=data=>mesDe(data)*28+diaDoMes(data)-1;
export function nomeDoMes(mes,ano){const i=((mes-1)%12+12)%12;return MESES_EXTENSO[i]+(mes<1?` de ${ano-1}`:mes>12?` de ${ano+1}`:'');}
export const dataPorExtenso=data=>`${diaDoMes(data)} de ${MESES_EXTENSO[((mesDe(data)-1)%12+12)%12].toLowerCase()}`;
