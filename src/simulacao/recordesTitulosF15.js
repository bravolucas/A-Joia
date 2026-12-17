import {provaTituloSerieCHistoria,nomeSerieCHistoria} from './provaTituloSerieCHistoria.js';
const texto=x=>typeof x==='string'&&x.trim().length>0;
// Somente títulos da competição dentro da carreira, não títulos históricos reais.
// Não preencher lacunas, nem eleger um campeão em caso de registros conflitantes.
export function recordesTitulosF15(edicoes,nome){
 const anos=new Map(),conflitos=new Set();
 for(const e of edicoes||[]){
  if(e?.nome!==nome||!Number.isInteger(e.ano)||e.ano<1||e.finalPendente||['eliminatorias','amistoso'].includes(e.tipo))continue;
  const campeao=e.serieC||nomeSerieCHistoria(e.nome)?provaTituloSerieCHistoria(e.serieC)?.campeao:e.campeao;
  if(!texto(campeao)||conflitos.has(e.ano))continue;
  if(anos.has(e.ano)&&anos.get(e.ano)!==campeao){anos.delete(e.ano);conflitos.add(e.ano);continue;}
  anos.set(e.ano,campeao);
 }
 const ordem=[...anos].sort((a,b)=>a[0]-b[0]),clubes=new Map();
 let anterior=null,serie=0,maior=0,sequencias=[];
 for(const [ano,campeao] of ordem){
  const r=clubes.get(campeao)||{clube:campeao,titulos:0,primeiroAno:ano,ultimoAno:ano,maiorSequencia:0};
  r.titulos++;r.ultimoAno=ano;
  serie=anterior?.campeao===campeao&&anterior.ano===ano-1?serie+1:1;
  r.maiorSequencia=Math.max(r.maiorSequencia,serie);
  if(serie>maior){maior=serie;sequencias=[];}
  if(serie===maior)sequencias.push({clube:campeao,inicio:ano-serie+1,fim:ano,titulos:serie});
  clubes.set(campeao,r);anterior={ano,campeao};
 }
 return {edicoesConfirmadas:ordem.length,conflitos:[...conflitos].sort((a,b)=>a-b),primeiraEdicao:ordem[0]?.[0]??null,ultimaEdicao:ordem.at(-1)?.[0]??null,ranking:[...clubes.values()].sort((a,b)=>b.titulos-a.titulos||b.maiorSequencia-a.maiorSequencia||a.clube.localeCompare(b.clube,'pt-BR')),maiorSequencia:maior||null,sequencias};
}
