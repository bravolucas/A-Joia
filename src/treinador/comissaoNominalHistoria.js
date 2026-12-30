// Comissão nominal História: contrato de uma temporada, pré-pago.
// A gestão canônica é a fonte do vínculo; candidatos não ganham emprego fictício.
import {comissaoAtivaGestao,CARGOS_COMISSAO_TECNICO} from './comissaoTecnico.js';
import {perfilOlheiroNominalF7} from './perfilOlheiroF7.js';
export const CARGOS_NOMINAIS_HISTORIA=[...CARGOS_COMISSAO_TECNICO,{id:'analista-desempenho',nome:'Analista de desempenho',taxa:.025,descricao:'Relatório de resultados recentes e desempenho registrado.'},{id:'diretor-base',nome:'Diretor de base',taxa:.03,descricao:'Relatório de formação e prioridades de integração ao elenco.'},{id:'diretor-esportivo',nome:'Diretor esportivo',taxa:.035,descricao:'Planejamento de elenco, contratos, shortlist de reforços e orçamento projetado.'},{id:'especialista-bolas-paradas',nome:'Especialista em bolas paradas',taxa:.025,descricao:'Sugestões de cobradores por atributos registrados.'}];
export function vinculosComissaoHistoria(c,ano=c?.tecnico?.ano){
 const vinculos=new Map();
 const gestoes={...c?.mundo?.gestoesClubes};
 const g=c?.tecnico?.gestao;if(g?.clube)gestoes[g.clube]=g;
 for(const [clube,gestao] of Object.entries(gestoes)){
  for(const p of gestao?.comissao||[])if(p.ano===ano&&p.profissionalId!=null){
   const id=String(p.profissionalId);
   if(!vinculos.has(id))vinculos.set(id,clube);
  }
 }
 return vinculos;
}
export function candidatosComissaoDisponiveisHistoria(c){
 const t=c?.tecnico;if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return [];
 const vinculos=vinculosComissaoHistoria(c);
 const tecnicos=Object.values(t.mercadoTecnicosIA?.tecnicos||{});
 const ids=new Set(tecnicos.filter(p=>p.atletaId!=null).map(p=>String(p.atletaId)));
 const confianca=new Set((t.comissaoPessoalF7?.versao===1&&Array.isArray(t.comissaoPessoalF7.contatos)?t.comissaoPessoalF7.contatos:[]).map(p=>String(p?.id)));
 const vistos=new Set(),atletasVistos=new Set(),gestoes={...c.mundo?.gestoesClubes};
 if(t.gestao?.clube)gestoes[t.gestao.clube]=t.gestao;
 for(const g of Object.values(gestoes))for(const p of g.comissao||[])if(p.ano===t.ano&&p.atletaId!=null)ids.add(String(p.atletaId));
 return (t.mercadoTecnicosIA?.candidatosComissaoHistoria||[]).filter(p=>{
  if(p?.id==null||p.atletaId==null||!p.nome||vistos.has(String(p.id))||atletasVistos.has(String(p.atletaId))||ids.has(String(p.atletaId))||vinculos.has(String(p.id))||!Number.isInteger(p.anoEntrada)||p.anoEntrada>t.ano||(p.anoEntrada<t.ano-4&&!confianca.has(String(p.id)))||!CARGOS_NOMINAIS_HISTORIA.some(x=>x.id===p.cargo))return false;
  vistos.add(String(p.id));atletasVistos.add(String(p.atletaId));return true;
 });
}
export function salarioComissaoNominalHistoria(folha,cargo,reputacao){
 const taxa=CARGOS_NOMINAIS_HISTORIA.find(c=>c.id===cargo)?.taxa;
 if(!Number.isFinite(taxa)||!Number.isFinite(folha)||folha<0)return null;
 const base=Math.max(2,Math.ceil(folha*taxa));
 const r=Math.max(20,Math.min(62,Number.isFinite(reputacao)?reputacao:35));
 return Math.max(2,Math.ceil(base*(.8+(r-20)/70)));
}
export function cotarComissaoNominalHistoria(c,id){
 const t=c?.tecnico,g=t?.gestao;
 const p=candidatosComissaoDisponiveisHistoria(c).find(p=>String(p.id)===String(id));
 if(!g||!p)return null;
 const salario=salarioComissaoNominalHistoria(g.elenco.reduce((n,j)=>n+j.salario,0),p.cargo,p.reputacao);
 return {id:String(p.id),atletaId:p.atletaId,nome:p.nome,cargo:p.cargo,clube:t.clube,ano:t.ano,salario,custo:12*salario,contrato:1,cargoOcupado:comissaoAtivaGestao(g).some(x=>x.id===p.cargo),...(p.cargo==='olheiro'?{perfilOlheiroF7:perfilOlheiroNominalF7(p)}:{})};
}
