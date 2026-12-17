import {CLUBES} from '../dados/data.js';
import {regiaoDaLiga} from '../competicoes/regrasCopasRapidas.js';
import {olheiroDelegacaoHistoria,delegacaoScoutingHistoria} from './delegacaoHistoria.js';
const regioes=new Set(['sul','europa']);
export const rotuloRegiaoOlheiroF7=r=>r==='sul'?'América do Sul':r==='europa'?'Europa':'Sem especialização regional comprovada';
// Perfil simulado a partir do histórico já cadastrado. Não atribui
// conhecimento factual de uma região a partir da nacionalidade.
export function perfilOlheiroNominalF7(p){
 if(!p||p.cargo!=='olheiro'||p.id==null)return null;
 const clube=CLUBES.find(c=>c.nome===p.ultimoClube);
 const regiao=clube?regiaoDaLiga(clube.liga):null;
 const temporadas=p.carreiraJogador?.temporadas,reputacao=p.reputacao;
 if(!Number.isFinite(temporadas)||temporadas<0||!Number.isFinite(reputacao)||reputacao<20||reputacao>62)return null;
 // Índice de design (1–20), não medida real nem atributo de jogador.
 const conhecimento=Math.max(1,Math.min(20,Math.round(5+Math.min(20,temporadas)*.35+(reputacao-20)*.15)));
 return {versao:1,regiao:regioes.has(regiao)?regiao:null,conhecimento};
}
export function perfilOlheiroVigenteF7(c){
 const t=c?.tecnico,p=olheiroDelegacaoHistoria(t);
 if(!p||p.profissionalId==null)return null;
 const candidato=(t.mercadoTecnicosIA?.candidatosComissaoHistoria||[]).find(x=>String(x.id)===String(p.profissionalId)&&x.cargo==='olheiro');
 // Snapshot contratado sobrevive à saída do candidato da lista de disponíveis.
 const s=p.perfilOlheiroF7;
 if(s?.versao===1&&(s.regiao===null||regioes.has(s.regiao))&&Number.isInteger(s.conhecimento)&&s.conhecimento>=1&&s.conhecimento<=20)return s;
 return perfilOlheiroNominalF7(candidato);
}
export function prazoMissaoOlheiroF7(c,criterios,alvos){
 const solicitado=criterios?.prazoJogos||0,perfil=criterios?.delegada&&delegacaoScoutingHistoria(c?.tecnico)?perfilOlheiroVigenteF7(c):null;
 const conhecido=!!(perfil?.regiao&&perfil.conhecimento>=13&&alvos?.length&&alvos.every(a=>typeof a.liga==='string'&&regiaoDaLiga(a.liga)===perfil.regiao));
 const reducao=solicitado>=2&&conhecido?1:0;
 return {prazo:solicitado-reducao,reducao,perfil:perfil||null};
}
