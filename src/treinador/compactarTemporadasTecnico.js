// F16.4 — o detalhe de cada partida da liga (registroPartida e escalação) é
// copiado para o arquivo histórico (universo) quando a temporada é registrada.
// Nas temporadas já arquivadas, a cópia no cartão é redundante e faz o save
// principal crescer ~1 MB por ano. Mantém placar, adversário, rodada e demais
// campos; a mais recente fica intacta para a tela de resultado. Idempotente.
export function compactarTemporadasArquivadasTecnico(t){
 const temporadas=t?.temporadas;
 if(!Array.isArray(temporadas)||temporadas.length<2)return t;
 const u=t.universo,anos=new Set(u?.anos||[]);
 if(!anos.size)return t;
 const ultimoAno=temporadas.at(-1)?.ano;
 const arquivada=a=>anos.has(a.ano)&&(u.edicoes||[]).some(e=>e?.ano===a.ano&&e.tipo==='liga'&&e.jogos!=null);
 let mudou=false;
 const novas=temporadas.map(a=>{
  if(!a||!(a.ano<ultimoAno)||!a.confrontos?.some(j=>j?.registroPartida||j?.escalacao)||!arquivada(a))return a;
  mudou=true;
  return {...a,detalhesPartidasNoArquivo:true,confrontos:a.confrontos.map(j=>{if(!j||(!j.registroPartida&&!j.escalacao))return j;const {registroPartida,escalacao,...resto}=j;return resto;})};
 });
 return mudou?{...t,temporadas:novas}:t;
}
