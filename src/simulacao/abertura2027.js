import {FORCAS_2027} from '../dados/forcas2027.js';
import {avaliarForcaEquipe} from './forcaEquipe.js';

// Uma vez por mundo novo. A diferença inicial fica fixa para que contratações,
// lesões e a evolução individual continuem tendo efeito integral.
export function prepararMundo2027(mundo,ligas){
  const grupos=new Map();
  for(const p of mundo.jogadores){
    const nome=p.clubeNome;
    if(ligas[nome])p.liga=ligas[nome];
    if(!grupos.has(nome))grupos.set(nome,[]);
    grupos.get(nome).push(p);
  }
  const ajusteInicial2027={};
  for(const [nome,elenco] of grupos){
    const alvo=FORCAS_2027[nome];
    if(!Number.isFinite(alvo))continue;
    const atual=avaliarForcaEquipe({base:alvo,elenco,completo:mundo.elencosCompletos}).forca;
    ajusteInicial2027[nome]=Math.round(Math.max(-10,Math.min(10,(alvo-atual)*.8))*10)/10;
  }
  return {...mundo,ajusteInicial2027};
}

export function estadoClubes2027(estado,ligas){
  return Object.fromEntries(Object.entries(estado).map(([nome,c])=>[nome,{
    ...c,liga:ligas[nome]??c.liga,forca:FORCAS_2027[nome]??c.forca,
  }]));
}
