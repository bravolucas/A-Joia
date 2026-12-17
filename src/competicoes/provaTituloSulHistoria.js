// Só a final disputada na mesma edição prova a vaga adicional de campeão.
const competicao=t=>/^(?:copa )?libertadores(?: da américa)?$/i.test(t?.nome||'')?'libertadores':/^(?:copa )?sul.?americana$/i.test(t?.nome||'')?'sulamericana':null;
export function provaTituloSulHistoria(t,ano){
 if(!Number.isInteger(ano)||t?.ano!==ano||t.finalPendente||!competicao(t)||typeof t.campeao!=='string'||!t.campeao)return null;
 const finais=(t.fases||[]).filter(f=>/^final$/i.test(f?.fase||''));
 if(finais.length!==1||finais[0].jogos?.length!==1)return null;
 const j=finais[0].jogos[0];
 if(!j||j.finalPendente||j.bye||typeof j.casa!=='string'||typeof j.fora!=='string'||!j.casa||!j.fora||j.casa===j.fora||![j.golsCasa,j.golsFora].every(n=>Number.isInteger(n)&&n>=0)||j.partidas?.length>1||![j.casa,j.fora].includes(j.vencedor)||j.vencedor!==t.campeao)return null;
 const empatado=j.golsCasa===j.golsFora;
 if(empatado){if(!j.penaltis&&!j.desempateAdministrativo)return null;}
 else if(j.vencedor!==(j.golsCasa>j.golsFora?j.casa:j.fora)||j.penaltis)return null;
 const vice=j.vencedor===j.casa?j.fora:j.casa;
 if(t.vice!=null&&t.vice!==vice)return null;
 return {competicao:competicao(t),campeao:j.vencedor,vice,ano};
}
export function campeoesSulComprovadosHistoria(torneios=[],ano){
 const provas=new Map();
 for(const t of torneios){const p=provaTituloSulHistoria(t,ano);if(!p)continue;
  const lista=provas.get(p.competicao)||[];lista.push(p);provas.set(p.competicao,lista);
 }
 // Duplicação idêntica é inofensiva; finais contraditórias não concedem bônus.
 return [...provas.values()].filter(a=>a.every(x=>x.campeao===a[0].campeao&&x.vice===a[0].vice)).map(a=>a[0].campeao).filter((n,i,a)=>a.indexOf(n)===i);
}
