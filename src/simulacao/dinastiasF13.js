// F13.4: dinastias e eras a partir dos campeões registrados de uma competição.
// Edição sem campeão, pendente ou com campeões divergentes no mesmo ano fica fora.
// Dinastia: 3+ títulos seguidos. Era: 4+ títulos em 6 edições consecutivas registradas.
export function dinastiasF13(edicoes,nome){
 const porAno=new Map(),conflitos=new Set();
 for(const e of edicoes||[]){
  if(e?.nome!==nome||!Number.isInteger(e.ano)||!e.campeao||e.historicoIncompleto)continue;
  if(porAno.has(e.ano)&&porAno.get(e.ano)!==e.campeao)conflitos.add(e.ano);else porAno.set(e.ano,e.campeao);
 }
 for(const a of conflitos)porAno.delete(a);
 const anos=[...porAno.keys()].sort((a,b)=>a-b),dinastias=[],eras=[];
 for(let i=0;i<anos.length;){
  let j=i;while(j+1<anos.length&&anos[j+1]===anos[j]+1&&porAno.get(anos[j+1])===porAno.get(anos[i]))j++;
  if(j-i+1>=3)dinastias.push({clube:porAno.get(anos[i]),inicio:anos[i],fim:anos[j],titulos:j-i+1});
  i=j+1;
 }
 for(let i=0;i+5<anos.length;i++){
  const janela=anos.slice(i,i+6);if(janela.length<6||janela[5]-janela[0]!==5)continue;
  const cont=new Map();for(const a of janela)cont.set(porAno.get(a),(cont.get(porAno.get(a))||0)+1);
  for(const [clube,n] of cont)if(n>=4){const ult=eras.at(-1);if(ult?.clube===clube&&ult.fim>=janela[0]){ult.fim=janela[5];ult.titulos=Math.max(ult.titulos,n);}else eras.push({clube,inicio:janela[0],fim:janela[5],titulos:n});}
 }
 return {edicoes:anos.length,conflitos:[...conflitos].sort((a,b)=>a-b),dinastias,eras:eras.filter(e=>!dinastias.some(d=>d.clube===e.clube&&d.inicio<=e.inicio&&d.fim>=e.fim))};
}
