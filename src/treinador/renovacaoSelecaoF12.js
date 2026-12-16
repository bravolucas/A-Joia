import {setorJogador} from '../simulacao/forcaEquipe.js';
import {poolElegiveisF12} from './poolElegiveisF12.js';
import {lerPreliminarF12} from './listaPreliminarF12.js';
// Diagnóstico de sucessão: recomenda observação, não aposentadoria ou convocação.
const setores=['GOL','DEF','MEI','ATA'];
const idValido=x=>Number.isSafeInteger(x)||typeof x==='string'&&!!x.trim();
const veterano=(setor,idade)=>Number.isFinite(idade)&&idade>=(setor==='GOL'?34:30);
export function renovacaoSelecaoF12(c,pool=poolElegiveisF12(c)){
 const t=c?.tecnico;if(!pool||!Number.isSafeInteger(t?.ano))return null;
 const preliminar=lerPreliminarF12(c,pool);
 const atual=t.selecoesV2?.selecoes?.[t.selecao];
 const candidatas=(t.temporadas||[]).filter(a=>a?.tipoEquipe==='selecao'&&a.clube===t.clube&&Number.isSafeInteger(a.ano)&&a.ano<t.ano&&Array.isArray(a.convocadosSelecao)&&a.convocadosSelecao.length&&a.convocadosSelecao.every(p=>p?.nac===t.selecao&&idValido(p.id)));
 const anoAnterior=candidatas.length?Math.max(...candidatas.map(a=>a.ano)):null;
 const anteriores=candidatas.filter(a=>a.ano===anoAnterior);
 const assinatura=a=>JSON.stringify([...new Set(a.map(p=>String(p.id)))].sort());
 const divergente=new Set(anteriores.map(a=>assinatura(a.convocadosSelecao))).size>1;
 const anterior=divergente?null:anteriores[0];
 const porId=new Map(pool.atletas.map(a=>[a.id,a]));
 const snapshot=new Map((atual?.nac===t.selecao&&Array.isArray(atual.convocados)?atual.convocados:[]).filter(p=>p?.nac===t.selecao&&idValido(p.id)).map(p=>[String(p.id),p]));
 const usarPreliminar=Boolean(preliminar?.principal.length);
 const ids=usarPreliminar?preliminar.principal:[...snapshot.keys()];
 const referencia=ids.map(id=>{
  const p=porId.get(id),s=snapshot.get(id);
  return {id,nome:p?.nome||s?.nome||null,setor:p?.setor||(s?setorJogador(s):null),idade:p?.idade??null,ovr:p?.ovr??null,criterio:p?.criterio??null,apto:!!p?.apto};
 });
 const ocupados=new Set(ids),usados=new Set();
 const sucessao=[];
 for(const a of referencia.filter(a=>a.setor&&veterano(a.setor,a.idade)).sort((a,b)=>b.idade-a.idade||a.id.localeCompare(b.id))){
  // Diferença máxima de cinco pontos na régua da convocação, não apenas idade.
  const candidato=pool.atletas.filter(p=>p.apto&&!p.provisoria&&p.setor===a.setor&&Number.isFinite(p.idade)&&p.idade<=23&&!ocupados.has(p.id)&&!usados.has(p.id)&&Number.isFinite(a.criterio)&&p.criterio>=a.criterio-5).sort((a,b)=>b.criterio-a.criterio||a.idade-b.idade||a.id.localeCompare(b.id))[0];
  if(candidato)usados.add(candidato.id);
  sucessao.push({veterano:a,candidato:candidato||null});
 }
 const idadeConhecida=referencia.filter(a=>Number.isFinite(a.idade));
 const idsAnteriores=new Set((anterior?.convocadosSelecao||[]).map(a=>String(a.id)));
 return {fonte:usarPreliminar?'preliminar':'registrada',ano:t.ano,anoReferencia:usarPreliminar?t.ano:atual?.ano??null,total:referencia.length,idadeMedia:idadeConhecida.length?Math.round(10*idadeConhecida.reduce((s,a)=>s+a.idade,0)/idadeConhecida.length)/10:null,idadesConhecidas:idadeConhecida.length,
  setores:setores.map(setor=>({setor,total:referencia.filter(a=>a.setor===setor).length,jovens:referencia.filter(a=>a.setor===setor&&Number.isFinite(a.idade)&&a.idade<=23).length,veteranos:referencia.filter(a=>a.setor===setor&&veterano(setor,a.idade)).length,jovensAptos:pool.atletas.filter(a=>a.setor===setor&&a.apto&&!a.provisoria&&Number.isFinite(a.idade)&&a.idade<=23).length})),
  sucessao,comparacao:anterior&&ids.length?{ano:anterior.ano,mantidos:ids.filter(id=>idsAnteriores.has(id)).length,novosNaLista:ids.filter(id=>!idsAnteriores.has(id)).length,ausentes:[...idsAnteriores].filter(id=>!ocupados.has(id)).length}:null,divergente};
}
