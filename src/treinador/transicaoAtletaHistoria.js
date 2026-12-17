// Transição ficcional: identidade do atleta preservada, sem tratar OVR como
// licença ou competência técnica real. Sorteios independentes do RNG global.
import {personalidadeAtletaHistoria} from '../simulacao/perfilAtletaHistoria.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,d=0)=>Number.isFinite(v)?v:d;
function sorte(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0)/4294967296;}
export function probabilidadeAposentadoriaHistoria(p,{utilizacao=.5}={}){
 if(!Number.isFinite(p?.idade))return 0;
 const goleiro=p.posicao==='GOL',inicio=goleiro?35:33,limite=goleiro?44:41;
 if(p.idade>=limite)return 1;
 if(p.idade<inicio)return 0;
 const prof=personalidadeAtletaHistoria(p).profissionalismo,uso=clamp(num(utilizacao,.5),0,1);
 const nivel=clamp(num(p.ovr,60),1,99);
 return clamp(.025+(p.idade-inicio)**2*.018+Math.max(0,65-nivel)*.003+(.5-uso)*.08+(.6-prof/100)*.08+(p.clubeNome?0:.12),.015,.90);
}
export function aposentarAtletaHistoria(p,{ano,seed='mundo',utilizacao=.5}={}){
 if(!Number.isInteger(ano)||p?.id==null)return false;
 return sorte(seed+'|'+ano+'|'+p.id+'|aposentadoria-v1')<probabilidadeAposentadoriaHistoria(p,{utilizacao});
}
export function candidatosTransicaoHistoria(jogadores,ano,seed='mundo'){
 const candidatos=[],vistos=new Set();
 for(const p of jogadores||[]){
  if(!p.aposentado||p.voce||p.id==null||!p.nome||p.aposentadoriaHistoria?.ano!==ano||!Number.isFinite(p.idade)||p.idade<30||p.idade>45)continue;
  const id=String(p.id);if(vistos.has(id))continue;vistos.add(id);
  const {profissionalismo,determinacao}=personalidadeAtletaHistoria(p),experiencia=clamp(num(p.carreira?.temporadas)/15,0,1);
  const chance=.12+.12*experiencia+.08*profissionalismo/100;
  if(sorte(seed+'|'+ano+'|'+id+'|transicao')>=chance)continue;
  const perfil=sorte(seed+'|'+ano+'|'+id+'|funcao');
  const cargo=perfil<.45?'treinador':perfil<.66?'auxiliar':perfil<.81?'preparador':perfil<.89?'olheiro':perfil<.92?'analista-desempenho':perfil<.95?'diretor-base':perfil<.975?'diretor-esportivo':'especialista-bolas-paradas';
  const reputacao=clamp(Math.round(18+num(p.ovr,55)*.20+experiencia*12+Math.min(8,num(p.carreira?.titulos)*.8)+(determinacao-50)*.06),20,62);
  candidatos.push({id:'ex-atleta:'+id,atletaId:p.id,nome:p.nome,nac:p.nac??null,idade:p.idade,reputacao,cargo,anoEntrada:ano+1,ultimoClube:p.aposentadoriaHistoria.clube??null,carreiraJogador:{temporadas:num(p.carreira?.temporadas),jogos:num(p.carreira?.jogos),titulos:num(p.carreira?.titulos)}});
 }
 // Limites por edição e sorteio estável; não selecionar só pela força.
 candidatos.sort((a,b)=>sorte(seed+'|'+ano+'|'+a.id+'|ordem')-sorte(seed+'|'+ano+'|'+b.id+'|ordem')||a.id.localeCompare(b.id));
 // Manter a amostra anual limitada, mas evitar que a seleção aleatória
 // elimine uma função inteira quando há ingressantes elegíveis para ela.
 const staff=candidatos.filter(p=>p.cargo!=='treinador'),escolhidos=[],cargos=new Set(),ids=new Set();
 for(const p of staff){if(cargos.has(p.cargo))continue;cargos.add(p.cargo);ids.add(p.id);escolhidos.push(p);if(escolhidos.length===16)break;}
 for(const p of staff){if(escolhidos.length===16)break;if(ids.has(p.id))continue;ids.add(p.id);escolhidos.push(p);}
 return [...candidatos.filter(p=>p.cargo==='treinador').slice(0,8),...escolhidos];
}
