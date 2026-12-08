// Visão derivada do save: não altera o motor, nem os totais persistidos.
const chaves=['jogos','gols','assist','defesas','cleanSheets'];
const zero=()=>Object.fromEntries(chaves.map(k=>[k,0]));
const valor=(obj,k)=>Number.isFinite(obj?.[k])?Math.max(0,obj[k]):0;
function soma(a,b){return Object.fromEntries(chaves.map(k=>[k,valor(a,k)+valor(b,k)]));}
export function painelCarreiraExpress(temporadas=[]){
 let clubes=zero(),selecao=zero(),convocacoes=0,incompleto=false;
 const internacionais=[];
 const anos=temporadas.map(card=>{
  const convocado=!!card.selecao?.convocado;
  const nomes=new Set((card.campanhas||[]).filter(c=>c.tipo==='selecao').map(c=>c.nome));
  if(convocado&&card.selecao.nome)nomes.add(card.selecao.nome);
  const partes=Array.isArray(card.porCompeticao)?card.porCompeticao.filter(c=>nomes.has(c.nome)):[];
  const nacional=partes.reduce(soma,zero());
  const falta=(convocado||nomes.size>0)&&partes.length===0;
  if(falta)incompleto=true;
  if(convocado)convocacoes++;
  if(convocado||nomes.size>0)internacionais.push({ano:card.ano,nome:card.selecao?.nome||[...nomes][0],resultado:(card.campanhas||[]).find(c=>c.tipo==='selecao')?.resultado??null,stats:nacional,incompleto:falta,titulos:(card.titulos||[]).filter(t=>t.tipo==='selecao')});
  selecao=soma(selecao,nacional);
  // No legado sem detalhamento não atribuir números incertos ao clube ou à seleção.
  const clube=Object.fromEntries(chaves.map(k=>[k,falta?null:Math.max(0,valor(card,k)-nacional[k])]));
  if(!falta)clubes=soma(clubes,clube);
  return {...card,statsClube:clube,statsIncompletas:falta};
 });
 return {anos,clubes,selecao,convocacoes,internacionais,incompleto};
}
