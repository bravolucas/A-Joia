// Direção artística por competição, não cadastro de estádios reais.
const regionais=new Set(['serieC','serieD']);
const principais=new Set(['brasileirao','inglaterra','espanha','italia','alemanha','franca','portugal']);
export function idEstadioIlustrativoDiamond(ligaId){
 if(regionais.has(ligaId))return 'r09-estadio-menor';
 if(principais.has(ligaId))return 'r10-estadio-grande';
 return null;
}
