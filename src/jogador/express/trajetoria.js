// Estatísticas derivadas de registros da carreira; não duplicar seleção no clube.
const campos=['jogos','gols','assist','defesas','cleanSheets'];
const zeros=()=>Object.fromEntries(campos.map(k=>[k,0]));
function somar(a,b){for(const k of campos)a[k]+=(b?.[k]||0);return a;}
export function separarTemporadaExpress(ano){
 const selecao= zeros(),clube=zeros();
 if(Array.isArray(ano.porCompeticao)){
  for(const c of ano.porCompeticao)somar(ano.selecao?.nome&&c.nome===ano.selecao.nome?selecao:clube,c);
 }else somar(clube,ano);
 return {clube,selecao};
}
export function resumoTrajetoriaExpress(temporadas=[]){
 const clubes=new Map(),selecao=zeros(),total=zeros(),titulosSelecao=[],premios=[];
 const linhas=temporadas.map(a=>{
  const dados=separarTemporadaExpress(a);
  somar(selecao,dados.selecao);somar(total,dados.clube);somar(total,dados.selecao);
  const clube=clubes.get(a.clube)||{nome:a.clube,...zeros(),temporadas:0,titulos:[]};
  somar(clube,dados.clube);clube.temporadas++;clube.titulos.push(...(a.titulos||[]).filter(t=>t.tipo!=='selecao'));clubes.set(a.clube,clube);
  titulosSelecao.push(...(a.titulos||[]).filter(t=>t.tipo==='selecao'));
  premios.push(...(a.premios||[]));
  return {...a,...dados.clube,estatisticasSelecao:dados.selecao};
 });
 return {linhas,clubes:[...clubes.values()],selecao:{...selecao,titulos:titulosSelecao},total,premios};
}
