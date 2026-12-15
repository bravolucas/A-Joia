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

// F5: janela confirmável entre duas partidas, limitada aos últimos sete dias.
// Nenhuma carga de partida entra no cálculo; a fadiga dos jogos tem motor próprio.
// Pesos de design, não métricas fisiológicas reais.
export function microcicloEntrePartidasF5({anterior,dia,plano}={}){
 if(!Number.isInteger(anterior)||!Number.isInteger(dia)||dia-anterior<2||!['recuperacao','equilibrado','intenso'].includes(plano))return null;
 const inicio=Math.max(anterior+1,dia-7),sessoes=[];
 for(let d=inicio;d<dia;d++){
  const i=d-inicio,dist=d-anterior,proximo=dia-d;
  const tipo=dist===1?'recuperacao':proximo===1?(plano==='recuperacao'?'tecnica':'tatica'):dist===2?'descanso':plano==='recuperacao'?(i%2===0?'recuperacao':'tecnica'):plano==='intenso'&&i%2===0?'fisico':i%2===0?'tatica':'tecnica';
  sessoes.push({dia:d,tipo});
 }
 const pesos={descanso:{carga:-1,bonus:0,risco:0},recuperacao:{carga:-2,bonus:0,risco:0},tecnica:{carga:1,bonus:.10,risco:.4},tatica:{carga:1,bonus:.20,risco:.5},fisico:{carga:3,bonus:.25,risco:1}};
 const soma=sessoes.reduce((a,s)=>{const p=pesos[s.tipo];return {carga:a.carga+(plano==='recuperacao'&&s.tipo==='tecnica'?-1:plano==='equilibrado'&&p.carga>0?0:p.carga),bonus:a.bonus+p.bonus,risco:a.risco+p.risco};},{carga:0,bonus:0,risco:0});
 const tetoBonus=plano==='recuperacao'?0:plano==='equilibrado'?.4:1.4;
 return {sessoes,carga:Math.max(-8,Math.min(8,soma.carga)),bonus:Math.round(Math.min(tetoBonus,soma.bonus)*100)/100,exposicaoRisco:soma.risco};
}
