// F8 (História): clube da IA com posição curta prepara um atleta do próprio elenco
// em outra função compatível, pela mesma regra F5 do treinador humano. Não cria
// atletas, não muda OVR nem posição principal e não movimenta dinheiro.
import {diagnosticarElenco} from '../simulacao/profundidadeElenco.js';
import {aplicarPosicaoAprendidaF5,metaAprendizadoPosicionalF5,opcoesAprendizadoPosicionalF5} from '../simulacao/aprendizadoPosicionalF5.js';
export const APRENDIZADOS_POR_CLUBE_IA=1;
const cobertura=elenco=>diagnosticarElenco(elenco,{contarSecundarias:true});
/** Melhor adaptação que reduz de fato as vagas abertas; null quando não há. */
export function escolherAdaptacaoIA(elenco){
 const atual=cobertura(elenco);if(atual.completo)return null;
 const opcoes=[];
 for(const p of elenco)opcoesAprendizadoPosicionalF5(p).forEach(({posicao},ordem)=>{
  const falta=atual.faltantes[posicao];if(!falta)return;
  // Sem ninguém na posição vem antes; depois a função mais próxima e quem aprende mais rápido.
  opcoes.push({p,posicao,zerada:atual.contagem[posicao]===0,ordem,meta:metaAprendizadoPosicionalF5(p)??90});
 });
 opcoes.sort((a,b)=>Number(b.zerada)-Number(a.zerada)||a.ordem-b.ordem||a.meta-b.meta||String(a.p.id).localeCompare(String(b.p.id)));
 for(const {p,posicao} of opcoes){
  const adaptado=aplicarPosicaoAprendidaF5(p,posicao);
  if(cobertura(elenco.map(x=>x===p?adaptado:x)).totalFaltante<atual.totalFaltante)return {id:p.id,posicao,adaptado};
 }
 return null;
}
export function adaptarPosicoesIAHistoria({jogadores,clubes,clubeControlado=null}){
 const elencos=new Map(clubes.filter(c=>c?.nome&&c.nome!==clubeControlado).map(c=>[c.nome,[]]));
 for(const p of jogadores)if(p&&!p.aposentado)elencos.get(p.clubeNome)?.push(p);
 const trocas=new Map();
 for(let elenco of elencos.values())for(let i=0;i<APRENDIZADOS_POR_CLUBE_IA;i++){
  const escolha=escolherAdaptacaoIA(elenco);if(!escolha)break;
  trocas.set(escolha.id,escolha.adaptado);elenco=elenco.map(x=>x.id===escolha.id?escolha.adaptado:x);
 }
 return trocas.size?jogadores.map(p=>trocas.get(p?.id)??p):jogadores;
}
