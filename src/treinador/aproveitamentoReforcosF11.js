// Acompanhamento descritivo da utilização de reforços contratados pelo usuário.
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const chave=x=>JSON.stringify([x.ano,x.clube,String(x.id)]);
const valido=x=>Number.isSafeInteger(x?.ano)&&typeof x.clube==='string'&&x.clube.trim()&&(typeof x.id==='string'||Number.isSafeInteger(x.id))&&String(x.id).length>0;
const custoValido=x=>Number.isSafeInteger(x)&&x>=0;
export function registrarReforcosF11(t,novos){
 const mapa=new Map((Array.isArray(t.reforcosF11)?t.reforcosF11:[]).filter(valido).map(x=>[chave(x),x]));
 for(const x of novos){
  if(!['compra','emprestimo-entrada'].includes(x.tipo))continue;
  const custo=x.tipo==='compra'?(x.opcaoCompra===true?x.valor:x.custoInicial):null;
  const r={ano:t.ano,clube:t.clube,id:x.mundoId??x.jogador,nome:typeof x.nome==='string'?x.nome:null,tipo:x.tipo,custoInicial:x.moeda==='EUR'&&custoValido(custo)?custo:null,intermediaria:x.diaFiscal!=null};
  if(!valido(r))continue;
  const k=chave(r),anterior=mapa.get(k);
  // Evitar duplicar a participação do mesmo atleta no mesmo clube/ano.
  if(!anterior)mapa.set(k,r);
  else if(anterior.tipo==='emprestimo-entrada'&&r.tipo==='compra'&&!anterior.resultado)mapa.set(k,{...anterior,tipo:'compra',custoInicial:r.custoInicial,intermediaria:anterior.intermediaria||r.intermediaria,conversaoEmprestimo:true});
 }
 return [...mapa.values()];
}
export function consolidarReforcosF11(t,campanha,participacao){
 if(!historia(t)||!campanha||campanha.tipoEquipe==='selecao'||campanha.avaliacaoDiretoria?.pendente||campanha.avaliacaoSelecaoPendente||!(participacao instanceof Map)||!Number.isSafeInteger(campanha.ano))return t;
 const ficha=participacao.get(campanha.clube);
 let mudou=false;
 const reforcos=(Array.isArray(t.reforcosF11)?t.reforcosF11:[]).map(x=>{
  if(!valido(x)||x.resultado||x.ano!==campanha.ano||x.clube!==campanha.clube)return x;
  const confiavel=ficha&&Number.isFinite(ficha.possiveis)&&ficha.possiveis>0&&Number.isFinite(ficha.observados)&&ficha.observados>=0&&ficha.observados<=ficha.possiveis&&ficha.minutos instanceof Map;
  const integral=Boolean(confiavel&&ficha.observados===ficha.possiveis);
  const cobertura=confiavel?(integral?100:Math.min(99,Math.floor(100*ficha.observados/ficha.possiveis))):null;
  const m=confiavel?ficha.minutos.get(String(x.id)):null;
  const minutos=Number.isFinite(m)&&m>=0&&m<=ficha.observados?m:integral&&m===undefined?0:null;
  mudou=true;return {...x,resultado:{minutos,cobertura,situacao:minutos>0?'utilizado':minutos===0&&integral?'sem-minutos':'indeterminado'}};
 });
 return mudou?{...t,reforcosF11:reforcos}:t;
}
export function relatorioReforcosF11(t){
 if(!historia(t))return null;
 const registros=[...new Map((Array.isArray(t.reforcosF11)?t.reforcosF11:[]).filter(valido).map(x=>[chave(x),x])).values()].sort((a,b)=>b.ano-a.ano||a.clube.localeCompare(b.clube,'pt-BR'));
 return {registros,total:registros.length,utilizados:registros.filter(x=>x.resultado?.situacao==='utilizado').length,semMinutos:registros.filter(x=>x.resultado?.situacao==='sem-minutos').length,indeterminados:registros.filter(x=>x.resultado?.situacao==='indeterminado').length,pendentes:registros.filter(x=>!x.resultado).length};
}
