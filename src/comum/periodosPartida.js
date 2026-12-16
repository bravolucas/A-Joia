// Placar de campo por período. Pênaltis não fazem parte destes gols.
const int=n=>Number.isSafeInteger(n)&&n>=0;
export function periodosPlacar(j){
 const e=j?.prorrogacao;
 if(!e||typeof e!=='object'||j.agregado||!j.casa||!j.fora||j.casa===j.fora||![j.golsCasa,j.golsFora,e.golsCasa,e.golsFora].every(int)||e.golsCasa>j.golsCasa||e.golsFora>j.golsFora)return null;
 return [{inicio:1,fim:90,golsCasa:j.golsCasa-e.golsCasa,golsFora:j.golsFora-e.golsFora},{inicio:91,fim:120,golsCasa:e.golsCasa,golsFora:e.golsFora}];
}
