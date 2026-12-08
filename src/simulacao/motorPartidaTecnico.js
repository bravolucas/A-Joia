import {perfilCalibracaoHistoria} from './calibracaoHistoria.js';
// Motor puro de placares para os dois modos treinador. Nenhuma vantagem pelo usuário.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const num=(n,d)=>Number.isFinite(n)?n:d;
const nivel=n=>clamp(num(n,60),10,99);
function perfil(e={}){
 const forca=nivel(e.forca);
 return {ataque:nivel(num(e.ataque,forca)),defesa:nivel(num(e.defesa,forca)),forma:clamp(num(e.forma,0),-2,2),ajuste:clamp(num(e.ajuste,0),-3,3),estilo:['ofensivo','defensivo'].includes(e.estilo)?e.estilo:'equilibrado'};
}
// Os coeficientes iniciais são hipóteses de equilíbrio, não parâmetros oficiais do FM.
export function taxasPartidaTecnico(a,b,mando=0){
 const x=perfil(a),y=perfil(b),calibracao=perfilCalibracaoHistoria(a?.calibracaoHistoria??b?.calibracaoHistoria);
 const ritmo=e=>e.estilo==='ofensivo'?.09:e.estilo==='defensivo'?-.09:0;
 const tempo=ritmo(x)+ritmo(y),casa=clamp(num(mando,0)*(calibracao?calibracao.mando/.13:1),calibracao?-.25:-.2,calibracao?.mando? .25:.2),contexto=(x.forma+x.ajuste-y.forma-y.ajuste)*.022;
 // Regularização fora da faixa central: o incremento de sensibilidade fica
 // limitado a 15 pontos de diferença. A cauda mantém a inclinação original.
 const efeitoForca=delta=>.025*delta+(calibracao?.coefForca!=null?(calibracao.coefForca-.025)*clamp(delta,-15,15):0);
 const taxa=(delta,loc)=>clamp((calibracao?.baseGols??1.28)*Math.exp(efeitoForca(delta)+loc+tempo),.16,5.5);
 return {pro:taxa(x.ataque-y.defesa,casa+contexto),contra:taxa(y.ataque-x.defesa,-casa-contexto)};
}
function poisson(lambda,rng){
 let n=0,p=1;const lim=Math.exp(-lambda);
 // Limite defensivo também permite RNG de teste que devolva sempre 1.
 do{n++;p*=clamp(num(rng(),.5),0,1-Number.EPSILON);}while(p>lim&&n<60);
 return n-1;
}
export function placarMotorTecnico(a,b,mando=0,rng=Math.random){
 const taxas=taxasPartidaTecnico(a,b,mando),pro=poisson(taxas.pro,rng),contra=poisson(taxas.contra,rng);
 return {pro,contra,resultado:pro>contra?'V':pro===contra?'E':'D'};
}
export function probabilidadesMotorTecnico(a,b,mando=0){
 const taxas=taxasPartidaTecnico(a,b,mando);
 const dist=l=>{const p=[Math.exp(-l)];for(let i=1;i<=30;i++)p.push(p[i-1]*l/i);return p;};
 const pa=dist(taxas.pro),pb=dist(taxas.contra);let vitoria=0,empate=0,derrota=0;
 for(let i=0;i<pa.length;i++)for(let j=0;j<pb.length;j++){const p=pa[i]*pb[j];if(i>j)vitoria+=p;else if(i===j)empate+=p;else derrota+=p;}
 const total=vitoria+empate+derrota;
 return {vitoria:vitoria/total,empate:empate/total,derrota:derrota/total};
}
// Forma não muda a qualidade nominal nem persiste indefinidamente.
export function atualizarFormaTecnico(anterior,pro,contra){
 return clamp(num(anterior,0)*.65+(pro>contra?.7:pro<contra?-.7:0),-2,2);
}
