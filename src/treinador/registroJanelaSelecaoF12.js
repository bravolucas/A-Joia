import {escalacaoSelecaoF12} from './escalacaoSelecaoF12.js';
import {registrarPartidaHistoria} from './registroPartidaHistoria.js';
// Complementa os jogos resumidos NOVOS sem alterar placares, classificação ou RNG do calendário.
// Sem finalizações detalhadas, registra participação e autoria; não estima defesas ou minutos.
export function registrarJanelaSelecaoF12(t,cp,ano){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe!=='selecao'||!['eliminatorias','amistoso'].includes(cp?.tipo)||cp.selecao!==t.clube||!Array.isArray(cp.jogosUsuario))return cp;
 const folha=escalacaoSelecaoF12(t,{...cp,ano,usuario:t.clube});
 if(!folha)return cp;
 const mapa=new Map();
 const jogosUsuario=cp.jogosUsuario.map((j,i)=>{
  if(!j||j.partidaId||j.agregado||![j.casa,j.fora].includes(t.clube))return j;
  const r=registrarPartidaHistoria({...j,escalacao:folha},['selecao-janela',ano,t.selecao,cp.tipo,cp.nome,i,j.casa,j.fora]);
  if(!r.partidaId)return j;
  mapa.set(j,r);
  return r;
 });
 if(!mapa.size)return cp;
 const atualizar=blocos=>Array.isArray(blocos)?blocos.map(b=>({...b,jogos:Array.isArray(b.jogos)?b.jogos.map(j=>mapa.get(j)||j):b.jogos})):blocos;
 return {...cp,jogosUsuario,grupos:atualizar(cp.grupos),fases:atualizar(cp.fases)};
}
