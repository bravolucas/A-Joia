import {poolElegiveisF12} from './poolElegiveisF12.js';
import {convocarSelecaoV2} from './selecoesDinamicasV2.js';
// Limites de planejamento do jogo, não regulamento federativo específico.
export const LIMITES_PRELIMINAR_F12=Object.freeze({principal:26,suplentes:10});
const contexto=c=>{const t=c?.tecnico;return t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe==='selecao'&&typeof t.selecao==='string'&&t.selecao&&Number.isSafeInteger(t.ano)?t:null;};
const ids=(a,max)=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&x.trim()))].slice(0,max):[];
export function lerPreliminarF12(c,pool=poolElegiveisF12(c)){
 const t=contexto(c);if(!t||!pool)return null;
 const s=t.preliminarF12,atual=s?.versao===1&&s.nac===t.selecao&&s.ano===t.ano;
 const principal=atual?ids(s.principal,26):[],suplentes=atual?ids(s.suplentes,10).filter(id=>!principal.includes(id)):[];
 const porId=new Map(pool.atletas.map(a=>[a.id,a]));
 const linhas=lista=>lista.map(id=>({id,atleta:porId.get(id)??null}));
 const convocados=linhas(principal),reservas=linhas(suplentes);
 const editavel=t.fase==='pretemporada'&&!t.demitido&&!t.desempregado&&!t.aposentado&&!t.copasEmJogo&&!t.temporadaPausada&&!t.andamento?.jogos&&!t.andamento?.rodadas&&!t.finaisPendentes?.length;
 const substituicoes=convocados.filter(x=>x.atleta&&!x.atleta.apto).flatMap(x=>{
  const candidatos=reservas.filter(y=>y.atleta?.apto&&y.atleta.setor===x.atleta.setor).sort((a,b)=>b.atleta.criterio-a.atleta.criterio||a.id.localeCompare(b.id));
  return candidatos.length?[{id:x.id,suplente:candidatos[0].id,nome:candidatos[0].atleta.nome}]:[];
 });
 const confirmada=atual&&s.confirmada===true;
 const aptosLinha=convocados.filter(x=>x.atleta?.apto&&x.atleta.setor!=='GOL').length;
 const impedimento=convocados.some(x=>!x.atleta?.apto)?'Há atletas indisponíveis ou sem cadastro válido na lista principal':convocados.filter(x=>x.atleta?.apto&&x.atleta.setor==='GOL').length<3?'São necessários três goleiros aptos':aptosLinha<10?'São necessários dez jogadores de linha aptos':null;
 return {nac:t.selecao,ano:t.ano,editavel,confirmada,impedimento,principal,suplentes,convocados,reservas,substituicoes,goleiros:convocados.filter(x=>x.atleta?.apto&&x.atleta.setor==='GOL').length,invalidos:convocados.concat(reservas).filter(x=>!x.atleta?.apto).length};
}
export function agirPreliminarF12(c,acao){
 const t=contexto(c),pool=poolElegiveisF12(c),r=lerPreliminarF12(c,pool);if(!t||!r?.editavel||acao?.nac!==r.nac||acao.ano!==r.ano)return c;
 if(acao.tipo==='confirmar'||acao.tipo==='cancelar-confirmacao'){
  const confirmada=acao.tipo==='confirmar';
  if(r.confirmada===confirmada||confirmada&&r.impedimento)return c;
  return {...c,tecnico:{...t,preliminarF12:{versao:1,nac:r.nac,ano:r.ano,principal:r.principal,suplentes:r.suplentes,confirmada}}};
 }
 let principal=r.principal,suplentes=r.suplentes;
 const id=typeof acao.id==='string'?acao.id:null;
 if(acao.tipo==='preencher'){
  const aptos=new Set(pool.atletas.filter(a=>a.apto).map(a=>a.id));
  principal=convocarSelecaoV2((c.mundo?.jogadores||[]).filter(p=>aptos.has(String(p.id))),r.nac).map(p=>String(p.id));
  suplentes=pool.atletas.filter(a=>a.apto&&!principal.includes(a.id)).slice(0,10).map(a=>a.id);
 }else if(acao.tipo==='substituir-indisponivel'&&id){
  const sugestao=r.substituicoes.find(x=>x.id===id&&x.suplente===acao.suplente);
  if(!sugestao)return c;
  principal=principal.map(x=>x===id?sugestao.suplente:x);
  suplentes=suplentes.filter(x=>x!==sugestao.suplente);
 }else if(acao.tipo==='remover'&&id){
  principal=principal.filter(x=>x!==id);suplentes=suplentes.filter(x=>x!==id);
 }else if(['principal','suplentes'].includes(acao.tipo)&&id){
  const atleta=pool.atletas.find(a=>a.id===id);
  if(!atleta?.apto)return c;
  if(acao.tipo==='principal'){
   if(principal.includes(id)||principal.length>=26)return c;
   principal=[...principal,id];suplentes=suplentes.filter(x=>x!==id);
  }else{
   if(suplentes.includes(id)||suplentes.length>=10)return c;
   suplentes=[...suplentes,id];principal=principal.filter(x=>x!==id);
  }
 }else return c;
 if(JSON.stringify([principal,suplentes])===JSON.stringify([r.principal,r.suplentes]))return c;
 return {...c,tecnico:{...t,preliminarF12:{versao:1,nac:r.nac,ano:r.ano,principal,suplentes}}};
}
