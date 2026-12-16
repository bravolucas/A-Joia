// H6: nota simulada com base na participação registrada, não scouting completo.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const inteiro=x=>Number.isSafeInteger(x)&&x>=0;
const defensivos=new Set(['GOL','ZAG','LD','LE','ALE','ALD','VOL']);
export const ORIGEM_NOTA_H6='participacao-h6-v1';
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
 const nota=Math.round(clamp(6.2+saldo+lances.gols*.95+lances.assist*.65,3,10)*10)/10;
 return {nota,origemNota:ORIGEM_NOTA_H6};
}
export function resumirNotasH6(partidas){
 if(!Array.isArray(partidas)||partidas.some(p=>!p||typeof p.id!=='string')||new Set(partidas.map(p=>p.id)).size!==partidas.length)return null;
 const elegiveis=partidas.filter(p=>p.ficha?.jogou===true&&inteiro(p.ficha.minutos)&&p.ficha.minutos>=15);
 const notas=elegiveis.filter(p=>p.ficha.origemNota===ORIGEM_NOTA_H6&&Number.isFinite(p.ficha.nota)&&p.ficha.nota>=3&&p.ficha.nota<=10);
 const media=notas.length?Math.round(notas.reduce((s,p)=>s+p.ficha.nota,0)/notas.length*100)/100:null;
 return {elegiveis:elegiveis.length,avaliadas:notas.length,media,completa:partidas.every(p=>!!p.ficha)&&notas.length===elegiveis.length,origem:ORIGEM_NOTA_H6};
}
