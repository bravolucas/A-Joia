import {trocouNoMeio} from './passagensTemporada.js';
/** Números por competição: copas pelos lances registrados; a liga nacional fica com o restante. */
export function porCompeticaoTemporada(card){
 // Dois clubes no ano: cada liga e copa fica com o clube pelo qual foi jogada.
 if(trocouNoMeio(card)&&card.porCompeticao?.some(l=>l.clube))return card.porCompeticao.filter(l=>l.clube).map(l=>({nome:l.nome,clube:l.clube,jogos:l.jogos||0,gols:l.gols||0,assist:l.assist||0}));
 const copas=Object.entries(card.copaLances||{}).map(([nome,x])=>({nome,...x}));
 if(!copas.length)return [];
 const soma=k=>copas.reduce((n,x)=>n+(x[k]||0),0);
 const liga={nome:card.ligaNome||'Liga',jogos:Math.max(0,(card.jogos||0)-soma('jogos')),gols:Math.max(0,(card.gols||0)-soma('gols')),assist:Math.max(0,(card.assist||0)-soma('assist'))};
 return [liga,...copas];
}
