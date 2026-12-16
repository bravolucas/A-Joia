import {FUNCOES_F1} from '../simulacao/funcoesAtletaF1.js';
export const custoRelatorioMissaoF7=criterios=>criterios?.nivel==='aprofundado'?2:1;
// Usa apenas as bandas presentes no relatório público, nunca o atleta canônico.
export function faixaFuncaoObservadaF7(j,funcao){
 const papel=FUNCOES_F1.find(f=>f.id===funcao);
 if(!papel||!papel.posicoes.includes(j?.posicao)||j.relatorio?.nivel!=='aprofundado')return null;
 const bandas=j.relatorio.atributosObservadosF7;
 if(!bandas||typeof bandas!=='object')return null;
 const campos=Object.assign({},...Object.values(bandas));
 let min=0,max=0;
 for(const [k,peso] of Object.entries(papel.pesos)){
  const f=campos[k];
  if(!Array.isArray(f)||f.length!==2||!f.every(x=>Number.isInteger(x)&&x>=1&&x<=20)||f[0]>f[1])return null;
  min+=f[0]*peso;max+=f[1]*peso;
 }
 return [Math.floor(min/100),Math.ceil(max/100)];
}
function statusFaixa(f,min){
 if(min==null)return 'sem-meta';
 if(!Array.isArray(f)||f.length!==2||!f.every(Number.isFinite)||f[0]>f[1])return 'a-verificar';
 if(f[0]>=min)return 'confirmado';
 if(f[1]<min)return 'abaixo';
 return 'possivel';
}
export function avaliarAlvoMissaoF7(j,c={}){
 const faixaFuncao=faixaFuncaoObservadaF7(j,c.funcao);
 const potencial=statusFaixa(j?.relatorio?.potencialFaixa,c.potencialMin);
 const tecnica=statusFaixa(faixaFuncao,c.notaFuncaoMin);
 const estados=[potencial,tecnica].filter(x=>x!=='sem-meta');
 const classificacao=estados.includes('abaixo')?'abaixo':estados.includes('a-verificar')?'a-verificar':estados.includes('possivel')?'possivel':estados.length?'confirmado':'sem-meta';
 return {faixaFuncao,potencial,tecnica,classificacao};
}
