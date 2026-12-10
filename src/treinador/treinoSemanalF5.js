// F5: proposta pura de microciclo de 7 dias, no relógio simulado do jogo.
// Não modifica condição/lesões do save até integrar o calendário.
const sessoes=Object.freeze({descanso:0,recuperacao:10,tecnica:35,tatica:40,fisico:60,jogo:90});
export function planejarSemanaF5({inicio,jogos=[],intensidade='normal'}={}){
 if(!Number.isInteger(inicio)||!['leve','normal','alta'].includes(intensidade)||!Array.isArray(jogos)||jogos.some(d=>!Number.isInteger(d)))return null;
 const dias=new Set(jogos);
 return Array.from({length:7},(_,i)=>{
  const dia=inicio+i;
  const tipo=dias.has(dia)?'jogo':dias.has(dia-1)?'recuperacao':dias.has(dia+1)?'tatica':dias.has(dia-2)||i===6?'descanso':intensidade==='leve'?'tecnica':intensidade==='alta'&&i%2===0?'fisico':i%2===0?'tatica':'tecnica';
  return {dia,tipo,carga:sessoes[tipo]};
 });
}
export function avaliarCargaSemanaF5(semana,{reabilitacao=false}={}){
 if(!Array.isArray(semana)||semana.length!==7||semana.some((s,i)=>!Number.isInteger(s.dia)||i>0&&s.dia!==semana[i-1].dia+1||!Object.hasOwn(sessoes,s.tipo)||s.carga!==sessoes[s.tipo]))return null;
 const carga=semana.reduce((n,s)=>n+s.carga,0),partidas=semana.filter(s=>s.tipo==='jogo').length;
 return {carga,partidas,recuperacao:semana.filter(s=>['descanso','recuperacao'].includes(s.tipo)).length,alerta:reabilitacao&&semana.some(s=>s.tipo==='fisico'||s.tipo==='jogo')?'reabilitacao':carga>330?'sobrecarga':null};
}
