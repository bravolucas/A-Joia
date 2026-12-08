/** Jogos efetivos, sem contar o placar agregado como uma terceira partida. */
export function jogosDaCampanha(campanha) {
  const grupos=campanha.grupos?.length
    ? campanha.grupos.flatMap(g=>(g.jogos||[]).map(j=>({...j,fase:j.fase||g.grupo||'Fase de grupos'})))
    : (campanha.jogosLiga||[]).map(j=>({...j,fase:j.fase||'Fase de grupos'}));
  const mata=(campanha.fases||[]).flatMap(f=>(f.jogos||[]).flatMap(j=>
    (j.partidas?.length?j.partidas:[j]).map((p,i)=>({...p,fase:p.fase||j.fase||f.fase,...(j.seriePenaltisHistoria&&j.partidas?.length&&i===j.partidas.length-1?{seriePenaltisHistoria:j.seriePenaltisHistoria}:{})}))));
  return [...grupos,...mata];
}

/** One edition, one source of truth. The played campaign wins over any external fallback, even if incomplete. */
export function torneiosDaEdicao(card){
 const chave=n=>{const k=String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');return ({copalibertadores:'libertadores',uefachampionsleague:'championsleague',uefaeuropaleague:'europaleague',uefaconferenceleague:'conferenceleague',sulamericana:'copasulamericana',copasudamericana:'copasulamericana',copabrasil:'copadobrasil',copadorei:'copadelrey'})[k]||k;};
 return [...new Map([...(card.torneiosMundo||[]),...(card.torneios||[])].filter(t=>t?.nome).map(t=>[chave(t.nome),t])).values()];
}
