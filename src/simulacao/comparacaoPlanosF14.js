// F14.5: compara os trechos da partida por plano tático em vigor (F4.5).
// Usa só as linhas por minuto do piloto (posseF3); sem dados, não há linha.
// Amostra curta é sinalizada: tendência, não conclusão.
export function comparacaoPlanosF14(estado){
 if(!estado?.pilotoPosseF3||!Array.isArray(estado.posseF3)||!estado.posseF3.length)return null;
 const ajustes=(estado.ajustesF4||[]).filter(a=>Number.isInteger(a?.aPartirDe)).sort((a,b)=>a.aPartirDe-b.aPartirDe);
 const cortes=[{aPartirDe:1,estilo:null,inicial:true},...ajustes.map(a=>({aPartirDe:a.aPartirDe,estilo:a.plano?.estilo??null}))];
 const vistos=new Set(),trechos=cortes.map((c,i)=>({ordem:i+1,inicio:c.aPartirDe,fim:null,estilo:c.estilo,inicial:!!c.inicial,minutos:0,segundos:0,passes:0,certos:0,passesRival:0,certosRival:0,duelos:0,duelosRival:0}));
 for(const l of estado.posseF3){
  if(!Array.isArray(l)||!Number.isInteger(l[0])||vistos.has(l[0]))continue;vistos.add(l[0]);
  let k=0;while(k+1<cortes.length&&l[0]>=cortes[k+1].aPartirDe)k++;
  const t=trechos[k];t.minutos++;t.fim=Math.max(t.fim??0,l[0]);
  t.segundos+=l[1];t.passes+=l[2];t.certos+=l[3];t.passesRival+=l[4];t.certosRival+=l[5];t.duelos+=l[6];t.duelosRival+=l[7];
 }
 const linhas=trechos.filter(t=>t.minutos>0).map(t=>({...t,
  posse:Math.round(t.segundos/(60*t.minutos)*100),
  precisao:t.passes?Math.round(t.certos/t.passes*100):null,
  duelosVencidos:t.duelos+t.duelosRival?Math.round(t.duelos/(t.duelos+t.duelosRival)*100):null,
  amostraCurta:t.minutos<15}));
 return linhas.length>1?{versao:1,trechos:linhas}:null;
}
