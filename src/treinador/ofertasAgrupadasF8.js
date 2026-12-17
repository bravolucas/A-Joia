// F8.7 — propostas pendentes agrupadas por atleta, somente leitura.
// Não cria, aceita nem descarta propostas: só organiza as que já existem.
const valor=o=>Number.isFinite(o?.valor)&&o.valor>=0?o.valor:null;
export function agruparOfertasPorAtletaF8(ofertas){
 const grupos=new Map();
 for(const o of Array.isArray(ofertas)?ofertas:[]){
  if(!o||o.mundoId==null||typeof o.id!=='string')continue;
  const k=String(o.mundoId);
  if(!grupos.has(k))grupos.set(k,{mundoId:k,nome:o.nome||'Atleta sem nome',valorMercado:valor({valor:o.valorMercado}),ofertas:[],ids:new Set()});
  const g=grupos.get(k);if(g.ids.has(o.id))continue;g.ids.add(o.id);g.ofertas.push(o);
 }
 return [...grupos.values()].map(({ids,...g})=>{
  g.ofertas.sort((a,b)=>Number(a.tipo==='emprestimo')-Number(b.tipo==='emprestimo')||(valor(b)??-1)-(valor(a)??-1)||String(a.clube).localeCompare(String(b.clube),'pt-BR'));
  const definitivas=g.ofertas.filter(o=>o.tipo!=='emprestimo'&&valor(o)!==null);
  return {...g,quantidade:g.ofertas.length,melhorValor:definitivas.length?Math.max(...definitivas.map(valor)):null,pedidoSaida:g.ofertas.some(o=>o.motivo==='pedido-saida')};
 }).sort((a,b)=>Number(b.pedidoSaida)-Number(a.pedidoSaida)||b.quantidade-a.quantidade||(b.melhorValor??-1)-(a.melhorValor??-1)||a.nome.localeCompare(b.nome,'pt-BR'));
}
