// Visão derivada do save: não altera o motor, nem os totais persistidos.
/** A nota com que o ano foi jogado: num bônus (ou tombo) de uma temporada só, é ela que conta a história do ano. */
export const ovrDoAno=t=>t?.dilema?.ovrAno??t?.ovrDepois;
const chaves=['jogos','gols','assist','defesas','cleanSheets'];
const zero=()=>Object.fromEntries(chaves.map(k=>[k,0]));
const valor=(obj,k)=>Number.isFinite(obj?.[k])?Math.max(0,obj[k]):0;
function soma(a,b){return Object.fromEntries(chaves.map(k=>[k,valor(a,k)+valor(b,k)]));}
export function painelCarreiraExpress(temporadas=[]){
 let clubes=zero(),selecao=zero(),convocacoes=0,incompleto=false;
 const internacionais=[];
 const anos=temporadas.map(card=>{
  const registros=(Array.isArray(card.selecoes)?card.selecoes:[card.selecao]).filter(r=>r?.convocado);
  const convocado=registros.length>0;
  const nomes=new Set((card.campanhas||[]).filter(c=>c.tipo==='selecao').map(c=>c.nome));
  for(const r of registros)if(r.nome)nomes.add(r.nome);
  const partes=Array.isArray(card.porCompeticao)?card.porCompeticao.filter(c=>nomes.has(c.nome)):[];
  const nacional=partes.reduce(soma,zero());
  const falta=[...nomes].some(nome=>!partes.some(p=>p.nome===nome))||(convocado&&nomes.size===0);
  if(falta)incompleto=true;
  convocacoes+=registros.length;
  for(const nome of nomes){
   const estatisticas=partes.filter(p=>p.nome===nome);
   internacionais.push({ano:card.ano,nome,resultado:(card.campanhas||[]).find(c=>c.tipo==='selecao'&&c.nome===nome)?.resultado??registros.find(r=>r.nome===nome)?.resultado??null,stats:estatisticas.reduce(soma,zero()),incompleto:estatisticas.length===0,titulos:(card.titulos||[]).filter(t=>t.tipo==='selecao'&&t.nome===nome)});
  }
  selecao=soma(selecao,nacional);
  // No legado sem detalhamento não atribuir números incertos ao clube ou à seleção.
  const clube=Object.fromEntries(chaves.map(k=>[k,falta?null:Math.max(0,valor(card,k)-nacional[k])]));
  if(!falta)clubes=soma(clubes,clube);
  return {...card,statsClube:clube,statsIncompletas:falta};
 });
 return {anos,clubes,selecao,convocacoes,internacionais,incompleto};
}
