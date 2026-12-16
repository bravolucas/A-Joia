// H7: carga de jogos documentados e recuperação teórica no relógio da edição.
// Pesos de balanceamento do jogo; não representam avaliação física real.
// Não reordena partidas nem altera lesões, placares ou atributos.
const valido=n=>typeof n==='number'&&Number.isFinite(n);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const int=n=>Number.isSafeInteger(n)&&n>=0;
const fichaOk=p=>p&&[90,120].includes(p.duracao)&&p.ficha&&int(p.ficha.minutos)&&p.ficha.minutos<=p.duracao;
export function cargaClubeH7(card,data,{rodadasConfirmadas=[]}={}){
 const h=card?.livroH6;
 if(h?.versao!==1||h.ano!==card.ano||h.clube!==card.clube||h.conflito||!Array.isArray(h.partidas)||!valido(data)||!Array.isArray(rodadasConfirmadas))return null;
 // As rodadas concluídas constituem uma fonte independente da presença no livro.
 const janela=rodadasConfirmadas.filter(r=>valido(r?.data)&&r.data>data-7/30&&r.data<=data);
 const ligaIncompleta=janela.some(r=>!r.ficha);
 const idsLiga=new Set(janela.filter(r=>r.ficha).map(r=>JSON.stringify([card.ano,'liga','liga|'+card.ligaPropria?.liga+'|'+r.rodada])));
 const ids=new Set(),conhecidas=[];let semFicha=0,semData=0,invalidas=0;
 for(const p of h.partidas){
  if(!p||typeof p.id!=='string'||ids.has(p.id)){invalidas++;continue;}
  ids.add(p.id);
  if(!valido(p.data)){semData++;continue;}
  if(p.data>data||p.data<=data-7/30)continue;
  if(p.competicao==='liga'&&!idsLiga.has(p.id)){invalidas++;continue;}
  if(!fichaOk(p)){semFicha++;continue;}
  conhecidas.push(p);
 }
 const internacional=card.livroSelecaoH12;
 const selecaoSemData=Array.isArray(internacional?.partidas)?internacional.partidas.length:0;
 // Não usar partidas futuras, estimativas anuais ou dias inexistentes.
 const minutosLiga=conhecidas.filter(p=>p.competicao==='liga').reduce((n,p)=>n+p.ficha.minutos,0);
 const minutosCopas=conhecidas.filter(p=>p.competicao!=='liga').reduce((n,p)=>n+p.ficha.minutos,0);
 const minutos=minutosLiga+minutosCopas;
 // Cada jogo perde influência gradualmente em seis dias simulados.
 const residual=conhecidas.reduce((n,p)=>n+30*p.ficha.minutos/90*clamp(1-(data-p.data)*30/6,0,1),0);
 const ultima=conhecidas.filter(p=>p.ficha.minutos>0).reduce((m,p)=>m===null? p.data:Math.max(m,p.data),null);
 const incompleta=ligaIncompleta||semFicha>0||semData>0||invalidas>0||selecaoSemData>0;
 return {minutosLiga,minutosCopas,minutos,partidasComFicha:conhecidas.length,semFicha,semData,invalidas,selecaoSemData,ligaIncompleta,
  carga:ligaIncompleta?null:clamp(minutos/180,0,1),
  desgasteResidual:ligaIncompleta?null:Math.round(clamp(residual,0,100)),
  diasDesdeJogo:ultima===null?null:Math.round((data-ultima)*300)/10,
  // Todas as partidas de clube fora da liga ainda não têm calendário independente.
  recomendacao:ligaIncompleta||incompleta?'confirmar-cobertura':residual>=35||minutos>=180?'priorizar-recuperacao':residual>=15?'carga-leve':'carga-habitual',
  cobertura:'parcial',lacunasConhecidas:incompleta,escopo:'clubes com ficha datada, últimos sete dias equivalentes; seleção sem datas excluída'};
}
