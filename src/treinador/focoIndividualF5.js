import {funcoesAtletaF1} from '../simulacao/funcoesAtletaF1.js';
const id=p=>String(p?.mundoId??p?.id);
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&Number.isInteger(t.ano)&&!t.demitido&&!t.desempregado;
export function opcoesFocoIndividualF5(p){
 if(!p||p.aposentado||p.voce||(p.mundoId??p.id)==null)return [];
 return [{id:'coletivo',nome:'Treino coletivo'},{id:'recuperacao',nome:'Recuperação individual'},...funcoesAtletaF1(p).map(f=>({id:f.id,nome:f.nome}))];
}
export function focosVigentesF5(t){
 const f=t?.focosIndividuaisF5;
 return habilitado(t)&&f?.versao===1&&f.clube===t.clube&&f.ano===t.ano&&Array.isArray(f.itens)?f.itens:[];
}
export function definirFocoIndividualF5(c,acao={}){
 const t=c?.tecnico;
 if(!habilitado(t)||t.fase!=='calendario'||t.partidaManualHistoria||t.resultadoLigaPendente||acao.clube!==t.clube||acao.ano!==t.ano||acao.id==null)return c;
 const elenco=(c.mundo?.jogadores||[]).filter(p=>p.clubeNome===t.clube&&!p.aposentado&&!p.voce&&p.id!=null),p=elenco.find(p=>id(p)===String(acao.id));
 if(!p||!opcoesFocoIndividualF5(p).some(f=>f.id===acao.foco))return c;
 const ids=new Set(elenco.map(id)),itens=focosVigentesF5(t).filter(f=>ids.has(f.id)&&f.id!==id(p));
 if(acao.foco!=='coletivo')itens.push({id:id(p),foco:acao.foco});
 if(itens.length>30)return c;
 return {...c,tecnico:{...t,focosIndividuaisF5:{versao:1,clube:t.clube,ano:t.ano,itens}}};
}
// O foco reorganiza a preparação individual, não aumenta o OVR permanente.
// A especificidade técnica só se manifesta quando há sessões relevantes.
export function projetarFocosIndividuaisF5(t,aptos,microciclo,plano){
 if(!microciclo?.sessoes?.length)return [];
 const porId=new Map(aptos.map(p=>[id(p),p]));
 return focosVigentesF5(t).flatMap(f=>{
  const p=porId.get(f.id);if(!p||!opcoesFocoIndividualF5(p).some(x=>x.id===f.foco))return [];
  if(f.foco==='recuperacao')return [{id:f.id,foco:f.foco,carga:Math.min(0,microciclo.carga),bonus:0}];
  if(f.foco==='coletivo'||plano==='recuperacao')return [];
  const relevantes=microciclo.sessoes.filter(s=>s.tipo==='tecnica'||s.tipo==='tatica').length;
  if(!relevantes)return [];
  return [{id:f.id,foco:f.foco,carga:microciclo.carga,bonus:Math.min(1.4,Math.round((microciclo.bonus+Math.min(.4,relevantes*.1))*100)/100)}];
 });
}
