import {cronologiaDasFinalizacoes} from './finalizacoesHistoria.js';
import {placarCampoHistoria} from './regrasPartidaHistoria.js';
const valido=n=>Number.isInteger(n)&&n>=0;
const arred=n=>Math.round(n*100)/100;
// Universo de consulta explícito. Partidas sem súmula são ausência de dados,
// não partidas com zero xG. Não confundir W.O. com desempenho em campo.
export function analiseFinalizacoesF14(jogos,clube){
 if(!Array.isArray(jogos)||!clube)return null;
 const r={partidas:0,comDados:0,semDados:0,administrativas:0,conflitos:0,pro:{gols:0,chutes:0,noAlvo:0,xg:0},contra:{gols:0,chutes:0,noAlvo:0,xg:0}};
 const unicos=new Map(),conflitos=new Set();
 for(const j of jogos){
  if(!j||j.agregado||j.finalPendente||j.casa===j.fora||![j.casa,j.fora].includes(clube)||!valido(j.golsCasa)||!valido(j.golsFora))continue;
  // O arquivo de edições pode não ter partidaId. Nesse caso não deduplicar
  // por placar (jogos distintos podem ter placares iguais).
  const id=j.partidaId;
  if(id==null){unicos.set(Symbol(),j);continue;}
  if(conflitos.has(id))continue;
  const a=unicos.get(id);
  if(a){
   if(a.casa!==j.casa||a.fora!==j.fora||a.golsCasa!==j.golsCasa||a.golsFora!==j.golsFora||a.finalizacoes&&j.finalizacoes&&JSON.stringify(a.finalizacoes)!==JSON.stringify(j.finalizacoes)){unicos.delete(id);conflitos.add(id);}
   else if(!a.finalizacoes&&j.finalizacoes)unicos.set(id,j);
  }else unicos.set(id,j);
 }
 r.conflitos=conflitos.size;
 for(const j of unicos.values()){
  r.partidas++;
  if(j.dinamicaHistoria?.encerramento?.tipo==='insuficiencia'||j.wo||j.placarAdministrativoHistoria){r.administrativas++;continue;}
  const campo=placarCampoHistoria(j),cronologia=cronologiaDasFinalizacoes(j);
  if(!cronologia){r.semDados++;continue;}
  r.comDados++;
  r.pro.gols+=j.casa===clube?campo.golsCasa:campo.golsFora;
  r.contra.gols+=j.casa===clube?campo.golsFora:campo.golsCasa;
  for(const f of cronologia){const lado=f.time===clube?r.pro:r.contra;lado.chutes++;lado.noAlvo+=Number(f.desfecho!=='fora');lado.xg+=f.xg;}
 }
 const observadas=r.partidas-r.administrativas;
 const resumo=x=>r.comDados?{...x,xg:arred(x.xg),xgPorJogo:arred(x.xg/r.comDados),golsMenosXg:arred(x.gols-x.xg),conversao:x.chutes?x.gols/x.chutes:null}:null;
 return {...r,pro:resumo(r.pro),contra:resumo(r.contra),cobertura:observadas?r.comDados/observadas:null};
}
