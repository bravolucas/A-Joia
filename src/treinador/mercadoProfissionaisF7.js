import {CARGOS_NOMINAIS_HISTORIA,candidatosComissaoDisponiveisHistoria,cotarComissaoNominalHistoria} from './comissaoNominalHistoria.js';
import {consultarComissaoNominalHistoria} from './mercadoTecnico.js';
import {perfilOlheiroNominalF7} from './perfilOlheiroF7.js';
const normalizar=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const inteiro=n=>Number.isSafeInteger(n)&&n>=0;
const cargos=new Set(CARGOS_NOMINAIS_HISTORIA.map(x=>x.id));
export function mercadoProfissionaisF7(c,filtros={}){
 const t=c?.tecnico;if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube||!Number.isInteger(t.ano))return [];
 const g=t.gestao,gestoes={...c.mundo?.gestoesClubes};
 if(g?.clube===t.clube&&g.ano===t.ano)gestoes[g.clube]=g;
 const fonte=t.mercadoTecnicosIA?.candidatosComissaoHistoria||[],porId=new Map(fonte.filter(p=>p?.id!=null).map(p=>[String(p.id),p]));
 const linhas=new Map(),ocupados=new Set();
 for(const [clube,gestao] of Object.entries(gestoes))for(const p of gestao?.comissao||[]){
  if(p.ano!==t.ano||p.profissionalId==null||!cargos.has(p.id))continue;
  const id=String(p.profissionalId),base=porId.get(id);if(p.atletaId!=null)ocupados.add(String(p.atletaId));
  if(linhas.has(id)){linhas.set(id,{...linhas.get(id),status:'conflito',clube:null});continue;}
  linhas.set(id,{id,nome:p.nome||base?.nome||'Profissional',cargo:p.id,idade:base?.idade??null,reputacao:base?.reputacao??null,clube,status:clube===t.clube?'equipe':'vinculado',salario:inteiro(p.salario)?p.salario:null,custo:null,perfilOlheiro:p.perfilOlheiroF7??perfilOlheiroNominalF7(base),contratavel:false});
 }
 for(const p of candidatosComissaoDisponiveisHistoria(c)){
  const id=String(p.id);if(linhas.has(id)||ocupados.has(String(p.atletaId)))continue;
  const cotacao=cotarComissaoNominalHistoria(c,id),status=consultarComissaoNominalHistoria(c,id);
  linhas.set(id,{id,nome:p.nome,cargo:p.cargo,idade:p.idade??null,reputacao:p.reputacao??null,clube:null,status:'livre',salario:inteiro(cotacao?.salario)?cotacao.salario:null,custo:inteiro(cotacao?.custo)?cotacao.custo:null,perfilOlheiro:perfilOlheiroNominalF7(p),contratavel:status.status==='negociavel',motivo:status.motivo});
 }
 const busca=normalizar(filtros.busca),cargo=filtros.cargo||'',status=filtros.status||'livre',ordem=filtros.ordem||'nome';
 const teto=filtros.salarioMax==null?null:filtros.salarioMax;
 if(cargo&&!cargos.has(cargo)||!['todos','livre','equipe','vinculado','conflito'].includes(status)||teto!==null&&!inteiro(teto))return [];
 return [...linhas.values()].filter(p=>(!busca||normalizar(p.nome+' '+(p.clube||'')).includes(busca))&&(!cargo||p.cargo===cargo)&&(status==='todos'||p.status===status)&&(!filtros.somenteContrataveis||p.contratavel)&&(teto===null||p.salario!==null&&p.salario<=teto)).sort((a,b)=>{
  if(ordem==='salario'){const x=(a.salario??Infinity)-(b.salario??Infinity);if(Number.isFinite(x)&&x!==0)return x;if(a.salario===null&&b.salario!==null)return 1;if(b.salario===null&&a.salario!==null)return -1;}
  if(ordem==='reputacao'){const x=(b.reputacao??-1)-(a.reputacao??-1);if(x)return x;}
  return a.nome.localeCompare(b.nome,'pt-BR')||a.id.localeCompare(b.id);
 });
}
