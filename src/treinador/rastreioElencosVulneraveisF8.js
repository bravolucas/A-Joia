// F8: seleção de clubes para rastreio, sem alterar o mundo ou o mercado.
// Considera deficiência numérica (<22), posicional ou clube humano,
// incluindo a fotografia anterior para não perder transições de risco.
export function clubesParaRastreioF8(atual=[],anterior=[],fixos=['CSA','Confiança']){
 const nomes=new Set(fixos.filter(n=>typeof n==='string'&&n.trim()));
 const vulneravel=c=>c?.controlado===true||
  (Number.isFinite(c?.profissionais)&&c.profissionais<22)||
  (Number.isFinite(c?.carenciaPosicional)&&c.carenciaPosicional>0);
 for(const fotografia of [anterior,atual]){
  if(!Array.isArray(fotografia))continue;
  for(const c of fotografia)if(typeof c?.clube==='string'&&c.clube.trim()&&vulneravel(c))nomes.add(c.clube);
 }
 return nomes;
}
