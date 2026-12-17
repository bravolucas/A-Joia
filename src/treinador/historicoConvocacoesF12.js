// Projeção somente de leitura sobre snapshots históricos reais.
// Convocação registrada em uma temporada não equivale a jogo pela seleção.
export function historicoConvocacoesF12(t,nac){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||typeof nac!=='string'||!nac)return null;
 const porAno=new Map(),divergentes=new Set();
 for(const a of Array.isArray(t.temporadas)?t.temporadas:[]){
  if(a?.tipoEquipe!=='selecao'||!Number.isSafeInteger(a.ano)||!Array.isArray(a.convocadosSelecao))continue;
  const lista=a.convocadosSelecao;
  // A seleção é identificada pelo snapshot, sem inferir nacionalidade do nome atual.
  if(!lista.some(p=>p?.nac===nac)||lista.some(p=>p?.nac&&p.nac!==nac))continue;
  const ids=new Map();
  for(const p of lista){
   if(p?.nac!==nac||!(Number.isSafeInteger(p.id)||typeof p.id==='string'&&p.id.trim()))continue;
   const id=String(p.id);if(!ids.has(id))ids.set(id,{id,nome:p.nome||null,posicao:p.posicao||null,clube:p.clubeNome||null});
  }
  if(!ids.size)continue;
  const assinatura=JSON.stringify([...ids.keys()].sort());
  if(porAno.has(a.ano)&&porAno.get(a.ano).assinatura!==assinatura){divergentes.add(a.ano);continue;}
  if(!porAno.has(a.ano))porAno.set(a.ano,{ano:a.ano,assinatura,atletas:[...ids.values()]});
 }
 const campanhas=[...porAno.values()].filter(a=>!divergentes.has(a.ano)).sort((a,b)=>b.ano-a.ano);
 const atletas=new Map();
 for(const a of campanhas)for(const p of a.atletas){
  if(!atletas.has(p.id))atletas.set(p.id,{...p,anos:[]});
  atletas.get(p.id).anos.push(a.ano);
 }
 return {nac,campanhas:campanhas.map(a=>({ano:a.ano,total:a.atletas.length})),divergentes:divergentes.size,
  atletas:[...atletas.values()].map(p=>({...p,total:p.anos.length})).sort((a,b)=>b.total-a.total||(a.nome||'').localeCompare(b.nome||'')||a.id.localeCompare(b.id))};
}
