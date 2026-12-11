// Visão de consulta: não altera a academia, o potencial ou a ordem persistida.
const texto=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const numero=(n,alternativa)=>Number.isFinite(n)?n:alternativa;
export function faixaPotencialAcademia(p){
 const n=p?.potencial;
 return !Number.isFinite(n)?0:n>=82?3:n>=71?2:n>=62?1:0;
}
export function filtrarAcademiaHistoria(candidatos=[],{posicao='',ordenacao='potencial',busca=''}={}){
 const lista=Array.isArray(candidatos)?candidatos.filter(Boolean):[];
 const posicoes=[...new Set(lista.map(p=>p.posicao).filter(p=>typeof p==='string'&&p))].sort();
 const posicaoAtiva=posicoes.includes(posicao)?posicao:'';
 const termo=texto(busca).trim();
 const visiveis=lista.filter(p=>(!posicaoAtiva||p.posicao===posicaoAtiva)&&(!termo||texto(p.nome).includes(termo)));
 // Potencial observado em faixas; não revelar ordem exata dentro da faixa.
 visiveis.sort((a,b)=>{
  const d=ordenacao==='idade'?numero(a.idade,Infinity)-numero(b.idade,Infinity):ordenacao==='nivel'?numero(b.ovr,-Infinity)-numero(a.ovr,-Infinity):faixaPotencialAcademia(b)-faixaPotencialAcademia(a);
  return d||texto(a.nome).localeCompare(texto(b.nome),'pt-BR')||String(a.id).localeCompare(String(b.id));
 });
 return {posicoes,posicaoAtiva,visiveis};
}
