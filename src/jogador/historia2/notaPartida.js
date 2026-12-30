// H6: nota simulada com base na participação registrada, não scouting completo.
import {validarPosicionalH6} from './estatisticasPosicionais.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const inteiro=x=>Number.isSafeInteger(x)&&x>=0;
const defensivos=new Set(['GOL','ZAG','LD','LE','ALE','ALD','VOL']);
export const ORIGEM_NOTA_H6='participacao-h6-v1';
// Somente novas carreiras engine com ficha posicional validada. Ações são
// simuladas: não substituir scouting observado nem inflar notas com dados ausentes.
export function bonusPosicionalNotaH6(perfil,lances,duracao,golsSofridos){
 if(perfil?.posicional!==1||!inteiro(lances?.minutos)||lances.minutos<15||lances.minutos>duracao)return 0;
 const pos=validarPosicionalH6(lances.posicional);
 if(!pos)return 0;
 const m=lances.minutos,s=pos.simulado;
 const acerto=s.passesTentados>=Math.max(6,Math.ceil(m/9))
  ?clamp(((s.passesCertos/s.passesTentados)-.76)*.8,-.16,.16):0;
 const acao=perfil.posicao!=='GOL'&&defensivos.has(perfil.posicao)
  ?clamp((s.desarmes+s.interceptacoes)*90/m*.045,0,.18):0;
 // Defesas só contam se houver atribuição verificada por finalizações reais,
 // goleiro titular durante todo o jogo e gols sofridos compatíveis com o placar.
 const g=pos.goleiro;
 const defesa=perfil.posicao==='GOL'&&lances.titular===true&&m===duracao&&g?.origem==='finalizacoes-motor'&&g.golsSofridos===golsSofridos
  ?clamp(g.defesas*.07,0,.28):0;
 return clamp(acerto+acao+defesa,-.16,.38);
}
/**
 * Régua por posição: `base` é a nota de partida sem lances e `media`/`desvio`
 * descrevem a média de temporada (calibrados com 169 temporadas simuladas).
 * Sem isso o goleiro ficava sempre abaixo de 6,5, por mais que jogasse bem.
 */
const REGUA_NOTA={
 GOL:{base:6.7,media:6.7,desvio:.1},
 defesa:{base:6.55,media:6.82,desvio:.2},
 meio:{base:6.35,media:6.74,desvio:.22},
 ataque:{base:6.2,media:6.95,desvio:.34}
};
const reguaDe=posicao=>REGUA_NOTA[posicao==='GOL'?'GOL':['VOL','MC'].includes(posicao)?'meio':defensivos.has(posicao)?'defesa':'ataque'];
/**
 * Nota da temporada na escala dos limites de `fecharTemporada` (6,05 a 8,2),
 * comparando o atleta com o normal da posição. Temporada sem a régua: nota como está.
 */
export function notaNaReguaH6(card){
 const p=card?.livroH6?.perfilProducao;
 if(card?.origemNota!==ORIGEM_NOTA_H6||p?.reguaNota!==1||!Number.isFinite(card.nota))return card?.nota;
 const {media,desvio}=reguaDe(p.posicao);
 return 7.07+.64*(card.nota-media)/desvio;
}
export function avaliarNotaH6(card,jogo,usuario,lances){
 const h=card?.livroH6,p=h?.perfilProducao;
 if(p?.modo!=='ativo'||p.avaliacao!==1||h.versao!==1||h.conflito||p.atletaId!==h.atletaId||p.ano!==h.ano||p.ano!==card.ano||p.clube!==h.clube||p.clube!==card.clube||p.clube!==usuario||p.posicao!==card.posicao)return null;
 const d=jogo?.prorrogacao===true||jogo?.prorrogacao&&typeof jogo.prorrogacao==='object'?120:90;
 if(!jogo||jogo.agregado===true||jogo.casa===jogo.fora||![jogo.casa,jogo.fora].includes(usuario)||![jogo.golsCasa,jogo.golsFora,lances?.minutos,lances?.gols,lances?.assist].every(inteiro)||lances.jogou!==true||lances.minutos<15||lances.minutos>d)return null;
 const casa=jogo.casa===usuario,gp=casa?jogo.golsCasa:jogo.golsFora,gc=casa?jogo.golsFora:jogo.golsCasa;
 if(lances.gols+lances.assist>gp)return null;
 const f=lances.minutos/d;
 let saldo=0;
 // Só usar placar coletivo quando o atleta jogou toda a partida.
 // Não inferir gols sofridos em campo, defesas, desarmes ou passes não registrados.
 if(lances.minutos===d){
  saldo=clamp((gp-gc)*.12,-.48,.48);
  if(defensivos.has(p.posicao))saldo+=gc===0?.35:-Math.min(.45,gc*.12);
 }
 const contextoPosicional=bonusPosicionalNotaH6(p,lances,d,gc);
 const nota=Math.round(clamp((p.reguaNota===1?reguaDe(p.posicao).base:6.2)+saldo+lances.gols*.95+lances.assist*.65+contextoPosicional,3,10)*10)/10;
 return {nota,origemNota:ORIGEM_NOTA_H6};
}
export function resumirNotasH6(partidas){
 if(!Array.isArray(partidas)||partidas.some(p=>!p||typeof p.id!=='string')||new Set(partidas.map(p=>p.id)).size!==partidas.length)return null;
 const elegiveis=partidas.filter(p=>p.ficha?.jogou===true&&inteiro(p.ficha.minutos)&&p.ficha.minutos>=15);
 const notas=elegiveis.filter(p=>p.ficha.origemNota===ORIGEM_NOTA_H6&&Number.isFinite(p.ficha.nota)&&p.ficha.nota>=3&&p.ficha.nota<=10);
 const media=notas.length?Math.round(notas.reduce((s,p)=>s+p.ficha.nota,0)/notas.length*100)/100:null;
 return {elegiveis:elegiveis.length,avaliadas:notas.length,media,completa:partidas.every(p=>!!p.ficha)&&notas.length===elegiveis.length,origem:ORIGEM_NOTA_H6};
}
