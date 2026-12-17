// H6: captura conservadora de uma rodada automática de grupos/liga de copa.
// Não reconstruir partidas de arquivo nem atribuir a mesma data a vários jogos.
const clubes=new Set(['copa','estadual','continental','mundial']);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const assinatura=j=>JSON.stringify([j?.casa,j?.fora,j?.golsCasa,j?.golsFora,!!j?.prorrogacao]);
export function partidaAutomaticaH6(card,antes,depois,data){
 const h=card?.livroH6,p=h?.perfilProducao;
 if(p?.modo!=='ativo'||p.copasAutomaticas!==1||h.versao!==1||h.conflito||h.atletaId!==p.atletaId||h.ano!==card.ano||p.ano!==card.ano||h.clube!==card.clube||p.clube!==card.clube||!Array.isArray(h.partidas)||!Number.isFinite(data))return null;
 if(!antes||!depois||antes.resultado||depois.resultado||!['liga','grupos'].includes(antes.fase)||!clubes.has(antes.tipo)||!(antes.agendaIA||antes.gruposSincronizadosHistoria)||antes.pendenteIA||!int(antes.rodada)||!int(antes.totalRodadas)||antes.rodada>=antes.totalRodadas||!Array.isArray(antes.manual)||antes.manual.includes(antes.rodada)||depois.rodada!==antes.rodada+1)return null;
 if(antes.ano!==card.ano||depois.ano!==card.ano||antes.usuario!==card.clube||depois.usuario!==card.clube||antes.nome!==depois.nome||antes.tipo!==depois.tipo||typeof antes.seed!=='string'||!antes.seed||antes.seed!==depois.seed)return null;
 const a=antes.jogosUsuario,z=depois.jogosUsuario;
 if(!Array.isArray(a)||!Array.isArray(z)||z.length!==a.length+1||a.some((j,i)=>assinatura(j)!==assinatura(z[i])))return null;
 const rodada=antes.calendario?.[antes.rodada];
 const previstos=Array.isArray(rodada)?rodada.filter(j=>j&&[j.casa,j.fora].includes(card.clube)):null;
 const jogo=z.at(-1);
 if(previstos?.length!==1||!jogo||jogo.agregado||jogo.prorrogacao||jogo.casa!==previstos[0].casa||jogo.fora!==previstos[0].fora||jogo.casa===jogo.fora||!int(jogo.golsCasa)||!int(jogo.golsFora)||jogo.rodada!==antes.rodada+1)return null;
 if(h.partidas.some(j=>Number.isFinite(j?.data)&&j.data>data))return null;
 const origem=JSON.stringify(['copa-automatica',antes.seed,antes.fase,antes.rodada]);
 const id=JSON.stringify([card.ano,antes.nome,origem]);
 if(h.partidas.some(j=>j?.id===id))return null;
 return {jogo,origem,id,data,competicao:antes.nome,tipo:antes.tipo};
}
