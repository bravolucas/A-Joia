// F8 — resumo forense de saídas efetivamente observadas entre fotografias.
// Apenas leitura; NÃO altera transferências, contratos, probabilidades ou saves.
const chave=(valor,fallback='indefinido')=>typeof valor==='string'&&valor.trim()?valor:fallback;
const ordenar=(a,b)=>b.total-a.total||a.clube.localeCompare(b.clube);
export function resumirCausasRastreioF8(relatorio,{limiteClubes=25}={}){
 const fotos=Array.isArray(relatorio?.fotografias)?relatorio.fotografias:[];
 const porCausa={},porPosicao={},porAno={},clubes=new Map();
 let total=0,semRegistro=0;
 for(const f of fotos){
  if(f?.etapa==='inicio'||!Array.isArray(f?.rastreio))continue;
  // Uma identidade pode mudar legitimamente em etapas distintas; deduplicar
  // somente entradas repetidas na MESMA fotografia.
  const vistos=new Set();
  for(const saida of f.rastreio){
   if(saida?.id==null||!saida?.de)continue;
   const causa=chave(saida.causa),posicao=chave(saida.posicao,'SEM_POSICAO'),clube=String(saida.de);
   const assinatura=JSON.stringify([String(saida.id),clube,saida.para??null,causa]);
   if(vistos.has(assinatura))continue;
   vistos.add(assinatura);
   porCausa[causa]=(porCausa[causa]||0)+1;
   porPosicao[posicao]=(porPosicao[posicao]||0)+1;
   const ano=Number.isInteger(f.ano)?String(f.ano):'desconhecido';
   porAno[ano]=(porAno[ano]||0)+1;
   if(!clubes.has(clube))clubes.set(clube,{clube,total:0,porCausa:{},porPosicao:{},anos:{}});
   const c=clubes.get(clube);c.total++;
   c.porCausa[causa]=(c.porCausa[causa]||0)+1;
   c.porPosicao[posicao]=(c.porPosicao[posicao]||0)+1;
   c.anos[ano]=(c.anos[ano]||0)+1;
   if(causa==='sem-movimento-confirmado'||causa==='registro-ausente')semRegistro++;
   total++;
  }
 }
 const limite=Number.isInteger(limiteClubes)?Math.max(0,Math.min(limiteClubes,200)):25;
 return {total,semRegistro,porCausa,porPosicao,porAno,clubesObservados:clubes.size,
  clubes:[...clubes.values()].sort(ordenar).slice(0,limite),
  observacao:'Contagens de saídas entre fotografias; não demonstram, isoladamente, causalidade de regressão contra a versão-base.'};
}
