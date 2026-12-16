// Avaliação descritiva da primeira campanha dos jovens promovidos pelo usuário.
// Não atribui causalidade ao treinador nem inventa minutos em fichas ausentes.
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const chave=x=>JSON.stringify([x.ano,x.clube,String(x.id)]);
const valido=x=>Number.isSafeInteger(x?.ano)&&typeof x.clube==='string'&&x.clube.trim()&&(typeof x.id==='string'||Number.isSafeInteger(x.id))&&String(x.id).length>0;
export function registrarPromocoesF11(t,novos){
 const mapa=new Map((Array.isArray(t.promocoesAcompanhadasF11)?t.promocoesAcompanhadasF11:[]).filter(valido).map(x=>[chave(x),x]));
 for(const x of novos){
  const id=x.mundoId??x.jogador,r={ano:t.ano,clube:t.clube,id,nome:typeof x.nome==='string'?x.nome:null};
  if(x.tipo==='promocao-base'&&valido(r)&&!mapa.has(chave(r)))mapa.set(chave(r),r);
 }
 return [...mapa.values()];
}
export function consolidarPromocoesF11(t,campanha,participacao){
 if(!historia(t)||!campanha||campanha.tipoEquipe==='selecao'||campanha.avaliacaoDiretoria?.pendente||campanha.avaliacaoSelecaoPendente||!(participacao instanceof Map)||!Number.isSafeInteger(campanha.ano))return t;
 const ficha=participacao.get(campanha.clube);
 const confiavel=ficha&&Number.isFinite(ficha.possiveis)&&ficha.possiveis>0&&Number.isFinite(ficha.observados)&&ficha.observados>=0&&ficha.observados<=ficha.possiveis&&ficha.minutos instanceof Map;
 let mudou=false;
 const linhas=(Array.isArray(t.promocoesAcompanhadasF11)?t.promocoesAcompanhadasF11:[]).map(x=>{
  if(!valido(x)||x.resultado||x.ano!==campanha.ano||x.clube!==campanha.clube)return x;
  const integral=Boolean(confiavel&&ficha.observados===ficha.possiveis);
  const cobertura=confiavel?(integral?100:Math.min(99,Math.floor(100*ficha.observados/ficha.possiveis))):null,m=confiavel?ficha.minutos.get(String(x.id)):null;
  // Sem cobertura integral, ausência na ficha não prova ausência em campo.
  const minutos=Number.isFinite(m)&&m>=0&&m<=ficha.observados?m:confiavel&&ficha.observados===ficha.possiveis&&m===undefined?0:null;
  mudou=true;return {...x,resultado:{minutos,cobertura,situacao:minutos>0?'utilizado':minutos===0&&integral?'sem-minutos':'indeterminado'}};
 });
 return mudou?{...t,promocoesAcompanhadasF11:linhas}:t;
}
export function relatorioPromocoesF11(t){
 if(!historia(t))return null;
 const linhas=(Array.isArray(t.promocoesAcompanhadasF11)?t.promocoesAcompanhadasF11:[]).filter(valido),registros=[...new Map(linhas.map(x=>[chave(x),x])).values()].sort((a,b)=>b.ano-a.ano||a.clube.localeCompare(b.clube));
 return {registros,total:registros.length,utilizados:registros.filter(x=>x.resultado?.situacao==='utilizado').length,semMinutos:registros.filter(x=>x.resultado?.situacao==='sem-minutos').length,indeterminados:registros.filter(x=>x.resultado?.situacao==='indeterminado').length,pendentes:registros.filter(x=>!x.resultado).length};
}
