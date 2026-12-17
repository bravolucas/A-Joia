// F3.2 — autoria individual dos passes e duelos do piloto F3.
// Distribui, minuto a minuto, os totais já registrados em estado.posseF3
// entre os atletas efetivamente em campo, com pesos pelos atributos e
// semente própria. Não altera o placar, a posse nem o sorteio da partida;
// a soma individual é sempre igual ao total coletivo do minuto.
import {geradorTecnico} from '../treinador/momentosTecnico.js';
import {perfilAtletaHistoria} from './perfilAtletaHistoria.js';
import {vagaEmMinutoHistoria} from './papeisPartidaHistoria.js';
import {resumoPosseF3} from './posseDuelosF3.js';
// Saídas encerram o intervalo em campo. Lances anteriores continuam válidos.
const ativos=(l,m)=>(l||[]).filter(p=>p.id!=null&&p.inicio<=m&&p.fim>=m);
function escolher(rng,lista,peso){
 const total=lista.reduce((s,p)=>s+peso(p),0);let r=rng()*total;
 for(const p of lista){r-=peso(p);if(r<=0)return p;}
 return lista[lista.length-1];
}
export function autoriaPosseF3(estado){
 if(!resumoPosseF3(estado))return null;
 const cache=new Map(),perfil=p=>{
  const k=String(p.id);if(!cache.has(k))cache.set(k,perfilAtletaHistoria({...p,ovr:p.ovr??p.qualidade,posicao:p.posicao??p.vaga})?.atributos??null);return cache.get(k);
 };
 const lados={pro:estado.participantes,contra:estado.oponentes},tabelas={pro:new Map(),contra:new Map()};
 const linha=(lado,p)=>{const t=tabelas[lado],k=String(p.id);if(!t.has(k))t.set(k,{id:k,nome:p.nome||'Atleta',passes:0,certos:0,duelos:0,duelosGanhos:0});return t.get(k);};
 for(const l of estado.posseF3){
  const [minuto,,passesPro,certosPro,passesContra,certosContra,duelosPro,duelosContra]=l;
  const rng=geradorTecnico(estado.semente+'|autoria-f3-v1|'+minuto);
  const campo={};
  for(const lado of ['pro','contra']){
   campo[lado]=ativos(lados[lado],minuto).filter(p=>perfil(p));
   if(!campo[lado].length)return null;
  }
  const linhaCampo=lado=>campo[lado].filter(p=>vagaEmMinutoHistoria(p,minuto)!=='GOL');
  for(const [lado,passes,certos] of [['pro',passesPro,certosPro],['contra',passesContra,certosContra]]){
   // Goleiro participa da construção com peso reduzido.
   const peso=p=>Math.max(1,perfil(p).passe+perfil(p).visao*.5)*(vagaEmMinutoHistoria(p,minuto)==='GOL'?.25:1);
   for(let i=0;i<passes;i++){const r=linha(lado,escolher(rng,campo[lado],peso));r.passes++;if(i<certos)r.certos++;}
  }
  // Cada duelo tem um vencedor e um perdedor, ambos de linha.
  for(const [lado,ganhos] of [['pro',duelosPro],['contra',duelosContra]]){
   const rival=lado==='pro'?'contra':'pro',v=linhaCampo(lado),d=linhaCampo(rival);
   if(!v.length||!d.length)return null;
   for(let i=0;i<ganhos;i++){
    const a=linha(lado,escolher(rng,v,p=>Math.max(1,perfil(p).drible+perfil(p).forca+perfil(p).desarme)));a.duelos++;a.duelosGanhos++;
    linha(rival,escolher(rng,d,p=>Math.max(1,perfil(p).forca+perfil(p).desarme)*.5+20)).duelos++;
   }
  }
 }
 const ordenar=t=>[...t.values()].sort((a,b)=>b.passes-a.passes||b.duelosGanhos-a.duelosGanhos||a.nome.localeCompare(b.nome,'pt-BR'));
 return {versao:1,pro:ordenar(tabelas.pro),contra:ordenar(tabelas.contra)};
}
