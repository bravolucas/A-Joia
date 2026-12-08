// Papel em campo por minuto, sem reescrever a posição anterior à emergência.
export function vagaEmMinutoHistoria(p,minuto){
 return Number.isInteger(p.goleiroDesde)&&minuto>=p.goleiroDesde?'GOL':p.vaga;
}
export function goleiroEmMinutoHistoria(lista,minuto){
 return lista.find(p=>p.inicio<=minuto&&p.fim>=minuto&&vagaEmMinutoHistoria(p,minuto)==='GOL')??null;
}
export function fichaGoleirosHistoria(participantes,finalizacoes,clube,duracao){
 const fichas=[];
 for(const p of participantes){
  const inicio=p.vaga==='GOL'?p.inicio:p.goleiroDesde;
  if(!Number.isInteger(inicio)||inicio>p.fim)continue;
  const lances=finalizacoes.filter(f=>f.time!==clube&&f.minuto>=inicio&&f.minuto<=p.fim);
  const sofridos=lances.filter(f=>f.desfecho==='gol').length;
  fichas.push([p.id,lances.filter(f=>f.desfecho==='defesa').length,inicio===1&&p.fim===duracao&&sofridos===0?1:0,sofridos]);
 }
 return fichas;
}
