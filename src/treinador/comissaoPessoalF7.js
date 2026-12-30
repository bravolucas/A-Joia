import {CARGOS_NOMINAIS_HISTORIA,vinculosComissaoHistoria,candidatosComissaoDisponiveisHistoria} from './comissaoNominalHistoria.js';
import {podeOperarComissaoHistoria} from './delegacaoHistoria.js';
const cargos=new Set(CARGOS_NOMINAIS_HISTORIA.map(x=>x.id));
const modo=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const chave=p=>String(p.profissionalId??p.id);
const limite=14;
// Lista de confiança do treinador, não vínculo de emprego. Só guarda
// profissionais que efetivamente trabalharam com ele; nenhum contrato é movido.
export function contatosComissaoPessoalF7(t){
 if(!modo(t)||t.comissaoPessoalF7?.versao!==1||!Array.isArray(t.comissaoPessoalF7.contatos))return [];
 const ids=new Set(),atletas=new Set();
 return t.comissaoPessoalF7.contatos.filter(p=>{
  if(typeof p?.id!=='string'||p.atletaId==null||!p.nome||!cargos.has(p.cargo)||!p.clubeOrigem||!Number.isInteger(p.anoRegistro)||ids.has(p.id)||atletas.has(String(p.atletaId)))return false;
  ids.add(p.id);atletas.add(String(p.atletaId));return true;
 }).slice(0,limite);
}
export function definirContatoComissaoPessoalF7(c,id,ctx={}){
 const t=c?.tecnico,g=t?.gestao,k=String(id);
 if(!podeOperarComissaoHistoria(t)||ctx.clube!==t.clube||ctx.ano!==t.ano||g?.clube!==t.clube||g.ano!==t.ano||typeof ctx.manter!=='boolean')throw Error('Lista de confiança indisponível nesta etapa.');
 const contatos=contatosComissaoPessoalF7(t),existente=contatos.some(p=>p.id===k);
 if(ctx.manter===existente)return c;
 let proximos;
 if(!ctx.manter)proximos=contatos.filter(p=>p.id!==k);
 else{
  const p=(g.comissao||[]).find(p=>p.profissionalId!=null&&chave(p)===k&&p.ano===t.ano&&p.atletaId!=null&&cargos.has(p.id));
  if(!p)throw Error('Somente profissionais nominais da equipe atual podem integrar a lista.');
  if(contatos.length>=limite||contatos.some(x=>String(x.atletaId)===String(p.atletaId)))throw Error('Limite ou identidade repetida na lista de confiança.');
  proximos=[...contatos,{id:k,atletaId:p.atletaId,nome:p.nome||'Profissional',cargo:p.id,clubeOrigem:t.clube,anoRegistro:t.ano}];
 }
 return {...c,tecnico:{...t,comissaoPessoalF7:{versao:1,contatos:proximos}}};
}
export function consultarComissaoPessoalF7(c){
 const t=c?.tecnico;if(!modo(t))return [];
 const vinculos=vinculosComissaoHistoria(c),livres=new Map(candidatosComissaoDisponiveisHistoria(c).map(p=>[String(p.id),p]));
 return contatosComissaoPessoalF7(t).map(p=>{
  const clube=vinculos.get(p.id)??null,candidato=livres.get(p.id);
  const disponivel=!!(candidato&&String(candidato.atletaId)===String(p.atletaId)&&candidato.cargo===p.cargo&&!clube);
  return {...p,clube,status:clube===t.clube&&clube?'equipe':clube?'vinculado':disponivel?'livre':'indisponivel',disponivel};
 });
}
/** Contatos que trabalharam na equipe do treinador em `ano`: a IA não os contrata na janela seguinte. */
export function reservadosComissaoPessoalF7(c,clube,ano){
 if(!clube)return [];
 const vinculos=vinculosComissaoHistoria(c,ano);
 return contatosComissaoPessoalF7(c?.tecnico).map(p=>p.id).filter(id=>vinculos.get(id)===clube);
}
