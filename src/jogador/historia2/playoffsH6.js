// H6: prova do playoff da Série B, sem simular placar ou reabrir partidas.
export const NOME_PLAYOFF_H6='Playoffs da Série B';
const int=x=>Number.isSafeInteger(x)&&x>=0;
const valido=(j,clube)=>!!j&&typeof j.casa==='string'&&typeof j.fora==='string'&&j.casa!==j.fora&&[j.casa,j.fora].includes(clube)&&int(j.golsCasa)&&int(j.golsFora)&&!j.prorrogacao&&!j.agregado;
const assinatura=j=>JSON.stringify([j.casa,j.fora,j.golsCasa,j.golsFora]);
export function perfilPlayoffH6(card){
 const h=card?.livroH6,p=h?.perfilProducao;
 return p?.modo==='ativo'&&p.playoffs===1&&h.versao===1&&!h.conflito&&h.atletaId===p.atletaId&&h.ano===card.ano&&p.ano===card.ano&&h.clube===card.clube&&p.clube===card.clube&&Array.isArray(h.partidas);
}
export function partidaPlayoffH6(card,prox,passo){
 if(!perfilPlayoffH6(card)||card.ligaPropria?.liga!=='serieB'||!card.ligaPropria.concluida||prox?.tipo!=='playoff'||!Number.isFinite(prox.data)||typeof prox.chave!=='string'||!prox.chave)return null;
 const p=card.playoffSerieBPendente,j=passo?.jogo,a=p?.jogos,z=passo?.estado?.jogos;
 if(p?.clube!==card.clube||!Array.isArray(a)||!Array.isArray(z)||a.length>1||z.length!==a.length+1||a.some((x,i)=>assinatura(x)!==assinatura(z[i]))||!valido(j,card.clube)||assinatura(j)!==assinatura(z.at(-1)))return null;
 if(j.casa!==prox.mandante||j.fora!==prox.visitante||j.fase!==prox.fase||prox.fase!==(a.length?'volta':'ida')||prox.rodada!==39+a.length)return null;
 if(card.livroH6.partidas.some(x=>Number.isFinite(x?.data)&&x.data>prox.data))return null;
 const origem='playoff|'+prox.chave,id=JSON.stringify([card.ano,NOME_PLAYOFF_H6,origem]);
 if(card.livroH6.partidas.some(x=>x?.id===id))return null;
 return {jogo:j,origem,id,data:prox.data};
}
export function arquivoPlayoffH6(card){
 const arquivo=card?.playoffsSerieB,liga=card?.ligaPropria?.liga;
 if(!arquivo)return {partidas:[],valido:!(perfilPlayoffH6(card)&&liga==='serieB'&&card.posLiga>=3&&card.posLiga<=6)};
 if(!perfilPlayoffH6(card)||arquivo.regulamento!=='serie-b-2026'||arquivo.faseRegular!==38||!Array.isArray(arquivo.confrontos)||arquivo.confrontos.length!==2)return {partidas:[],valido:false};
 const confrontos=arquivo.confrontos,clubes=confrontos.flatMap(c=>[c?.melhorCampanha,c?.adversario]);
 if(clubes.some(x=>typeof x!=='string'||!x)||new Set(clubes).size!==4)return {partidas:[],valido:false};
 const meu=confrontos.find(c=>[c.melhorCampanha,c.adversario].includes(card.clube));
 const esperado=liga==='serieB'&&card.posLiga>=3&&card.posLiga<=6;
 if(!meu)return {partidas:[],valido:!esperado};
 if(liga!=='serieB'||!esperado||!Array.isArray(meu.jogos)||meu.jogos.length!==2)return {partidas:[],valido:false};
 const [ida,volta]=meu.jogos;
 if(!valido(ida,card.clube)||!valido(volta,card.clube)||ida.fase!=='ida'||volta.fase!=='volta'||ida.casa!==meu.adversario||ida.fora!==meu.melhorCampanha||volta.casa!==meu.melhorCampanha||volta.fora!==meu.adversario)return {partidas:[],valido:false};
 return {partidas:[ida,volta],valido:true};
}
