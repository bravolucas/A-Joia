// Clubes defendidos numa mesma temporada. Só a troca no meio do ano (H8) gera
// mais de um; nas demais, a temporada inteira é do próprio `clube`.
const soma=(linhas,k)=>linhas.reduce((n,l)=>n+(l[k]||0),0);
export const trocouNoMeio=t=>Array.isArray(t?.trechosH8)&&t.trechosH8.length>0;
export function passagensTemporada(t){
 if(!t)return [];
 const inteira=[{clube:t.clube,jogos:t.jogos||0,gols:t.gols||0,assist:t.assist||0}];
 if(!trocouNoMeio(t))return inteira;
 const linhas=(t.porCompeticao||[]).filter(l=>l?.clube);
 // Sem fichas conciliadas não há como repartir os números: tudo fica no clube final.
 if(!linhas.length)return [...t.trechosH8.map(x=>({clube:x.clube,jogos:0,gols:0,assist:0,semNumeros:true})),...inteira];
 return [...new Set([...t.trechosH8.map(x=>x.clube),t.clube])].map(clube=>{
  const ls=linhas.filter(l=>l.clube===clube);
  return {clube,jogos:soma(ls,'jogos'),gols:soma(ls,'gols'),assist:soma(ls,'assist')};
 });
}
export const clubesDaTemporada=t=>passagensTemporada(t).map(p=>p.clube);
export const jogouPeloClube=(t,nome)=>!!nome&&(t?.clube===nome||trocouNoMeio(t)&&t.trechosH8.some(x=>x.clube===nome));
export const numerosPeloClube=(t,nome)=>passagensTemporada(t).find(p=>p.clube===nome)||{clube:nome,jogos:0,gols:0,assist:0};
/** Título de copa ganho antes da saída é do clube de origem. */
export const clubeDoTitulo=(card,titulo)=>trocouNoMeio(card)&&(card.torneios||[]).some(x=>x.nome===titulo.nome&&x.trechoH8===0&&!x.semAtletaH8)?card.trechosH8[0].clube:card.clube;
