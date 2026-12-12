// F9.3/F9.4 — área de desenvolvimento no diagnóstico da diretoria: quanto dos
// minutos registrados da temporada ficou com atletas jovens do elenco. Lê o
// acompanhamento mensal (F2) já gravado; não grava nada e não pesa na
// segurança no cargo (não há meta de base firmada com a diretoria).
export const IDADE_JOVEM_F9=21;
export const PARTIDAS_MINIMAS_DESENVOLVIMENTO_F9=3;
export function desenvolvimentoF9(t,idades=new Map()){
 const a=t?.acompanhamentoMensalF2;
 if(a?.versao!==1||a.clube!==t.clube||a.ano!==t.ano)return {partidas:0,status:'indisponivel'};
 let partidas=0,possiveis=0;const minutos=new Map();
 for(const m of Object.values(a.meses||{})){
  if(!Number.isInteger(m?.observados)||!Number.isFinite(m.minutosPossiveis))continue;
  partidas+=m.observados;possiveis+=m.minutosPossiveis;
  for(const [k,v] of Object.entries(m.minutos||{}))if(Number.isFinite(v)&&v>0)minutos.set(k,(minutos.get(k)||0)+v);
 }
 if(partidas<PARTIDAS_MINIMAS_DESENVOLVIMENTO_F9)return {partidas,status:'amostra-curta'};
 let total=0,jovens=0,semIdade=0;const atletasJovens=[];
 for(const [k,v] of minutos){
  total+=v;const idade=idades.get(k);
  if(!Number.isFinite(idade)){semIdade+=v;continue;}
  if(idade<=IDADE_JOVEM_F9){jovens+=v;atletasJovens.push(k);}
 }
 if(!total)return {partidas,status:'indisponivel'};
 return {partidas,status:'informativo',minutosTotais:total,minutosJovens:jovens,participacaoJovens:Math.round(jovens/total*1000)/10,
  atletasJovens:atletasJovens.length,minutosSemIdade:semIdade,minutosPossiveisEquipe:possiveis*11};
}
