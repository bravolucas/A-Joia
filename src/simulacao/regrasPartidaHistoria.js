import {temProrrogacao} from '../competicoes/motorPartida.js';
// Política fictícia v1, não regulamento disciplinar oficial de cada competição.
export const REGRA_TROCAS_HISTORIA=Object.freeze({trocas:5,janelas:3,extraTrocas:0,extraJanelas:0});
export const REGRA_COPA_HISTORIA=Object.freeze({...REGRA_TROCAS_HISTORIA,extraTrocas:1,extraJanelas:1});
// Herda a regra de prorrogação da edição/fase já modelada no calendário.
export function regraTrocasCompeticaoHistoria({nome,tipo,ano,final=false,idaVolta=false,grupo=false,ida=false}={}){
 const extra=!grupo&&!ida&&tipo!=='liga'&&temProrrogacao({nome,tipo,ano,final,idaVolta});
 return {...(extra?REGRA_COPA_HISTORIA:REGRA_TROCAS_HISTORIA),competicao:nome??null,ano:ano??null,prorrogacao:extra};
}
const intervalo=minuto=>[46,91,106].includes(minuto);
export function saldoTrocasHistoria(estado,minuto,{incluirPlano=false}={}){
 const regra=estado.regraTrocasHistoria??REGRA_TROCAS_HISTORIA;
 const extras=minuto>90;
 const trocas=[...estado.substituicoes,...(incluirPlano?estado.plano.filter(t=>t.minuto>estado.ate):[])];
 const janelas=new Set(trocas.map(t=>t.minuto).filter(m=>!intervalo(m)));
 const restantes=Math.max(0,regra.trocas+(extras?regra.extraTrocas:0)-trocas.length);
 const janelasRestantes=Math.max(0,regra.janelas+(extras?regra.extraJanelas:0)-janelas.size);
 return {trocasRestantes:restantes,janelasRestantes,podeTrocar:restantes>0&&(intervalo(minuto)||janelas.has(minuto)||janelasRestantes>0)};
}
// Resultado oficial distinto dos gols marcados em campo. Uma equipe
// responsável perde por pelo menos três gols; dupla insuficiência é empate
// administrativo 0–0 nesta política de liga. Mata-mata resolve empate por sorteio
// administrativo sem cobranças fictícias (ver adaptador da copa).
export function placarAdministrativoHistoria(estado,pro,contra){
 const e=estado?.encerramento;
 if(!e)return {pro,contra,resultado:pro>contra?'V':pro<contra?'D':'E'};
 const campo={pro,contra};
 if(e.lados.length===2){pro=0;contra=0;}
 else if(e.lados[0]==='pro'){if(contra-pro<3){pro=0;contra=3;}}
 else if(pro-contra<3){pro=3;contra=0;}
 return {pro,contra,resultado:pro>contra?'V':pro<contra?'D':'E',dinamicaHistoria:{...estado,encerramento:{...e,placarCampo:campo,placarOficial:{pro,contra}}}};
}
export function placarCampoHistoria(jogo){
 const d=jogo?.dinamicaHistoria,e=d?.encerramento?.placarCampo;
 return e?{golsCasa:jogo.casa===d.pro?e.pro:e.contra,golsFora:jogo.casa===d.pro?e.contra:e.pro}:{golsCasa:jogo.golsCasa,golsFora:jogo.golsFora};
}
