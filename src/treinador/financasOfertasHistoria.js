// F0.1: orçamento único para propostas História v2. Valores em EUR mil.
import {folhasSalariaisHistoria,dividirSalarioEmprestimo} from './emprestimoHistoria.js';
import {salarioMensalEuro,valorMercadoEuro,verbaTransferenciasEuro} from '../simulacao/economia.js';
import {planejarTetoSalarialHistoria,VERSAO_TETO_SALARIAL_HISTORIA} from './tetoSalarialHistoria.js';
const valido=n=>Number.isFinite(n)&&n>=0;
export function mercadoFinanceiroHistoria(t){return t?.modalidade==='historia'&&t.motorTecnicoVersao===2;}
export function inicializarOrcamentoMercadoHistoria(c){
 if(!mercadoFinanceiroHistoria(c.tecnico)||!Array.isArray(c.mundo?.jogadores))return c;
 const m=c.mundo,g=c.tecnico.gestao,caixa={...m.caixaClubes},tetos={...m.tetosMercadoInicialHistoria},planos={...m.planosSalariaisIniciaisHistoria},financas={...m.financasClubesV2},gestoes={...m.gestoesClubes},grupos=new Map();
 for(const p of m.jogadores){if(!p||p.aposentado||!p.clubeNome)continue;if(!grupos.has(p.clubeNome))grupos.set(p.clubeNome,[]);grupos.get(p.clubeNome).push(p);}
 const folhas=folhasSalariaisHistoria(m.jogadores,p=>p.salario??salarioMensalEuro(p));
 const nomes=new Set([...grupos.keys(),...folhas.keys(),...(g?.clube?[g.clube]:[])]);
 let atual=g;
 for(const nome of nomes){
  const elenco=grupos.get(nome)||[],fin=financas[nome],gestao=nome===g?.clube?g:gestoes[nome];
  if(caixa[nome]==null){
   if(valido(fin?.saldo))caixa[nome]=fin.saldo;
   else if(valido(gestao?.saldo))caixa[nome]=gestao.saldo;
   else if((m.temporada??0)===0)caixa[nome]=Math.max(0,verbaTransferenciasEuro(elenco.map(p=>({valor:valorMercadoEuro(p)})))+(m.receitasMercado?.[nome]||0));
  }
  const folha=(folhas.get(nome)||0)+(gestao?.comissao||[]).filter(p=>p.ano===c.tecnico.ano).reduce((n,p)=>n+(p.salario||0),0);
  let plano;
  if(fin){
   plano=fin.tetoSalarialVersao===VERSAO_TETO_SALARIAL_HISTORIA?fin:planejarTetoSalarialHistoria({meta:fin.tetoSalarial,folha,saldo:caixa[nome],divida:fin.divida});
   if(plano!==fin||fin.folhaMensal!==folha)financas[nome]={...fin,...plano,folhaMensal:folha};
  }else if(valido(caixa[nome])){
   plano=planos[nome];
   if(plano?.tetoSalarialVersao!==VERSAO_TETO_SALARIAL_HISTORIA){
    // Sem receitas anuais consolidadas, a primeira meta é a folha real, não um elenco provisório.
    plano=planejarTetoSalarialHistoria({meta:folha,folha,saldo:caixa[nome]});
    planos[nome]=plano;
   }
   tetos[nome]=plano.tetoSalarial;
  }
  if(plano){
   const {tetoSalarial,metaSalarial,folhaBaseOrcamento,margemContingencia,tetoSalarialVersao}=plano;
   const dados={tetoSalarial,metaSalarial,folhaBaseOrcamento,margemContingencia,tetoSalarialVersao};
   if(gestoes[nome])gestoes[nome]={...gestoes[nome],...dados};
   if(nome===g?.clube)atual={...g,...dados,...(valido(caixa[nome])?{saldo:caixa[nome]}:{})};
  }
 }
 return {...c,mundo:{...m,caixaClubes:caixa,tetosMercadoInicialHistoria:tetos,planosSalariaisIniciaisHistoria:planos,financasClubesV2:financas,gestoesClubes:gestoes},tecnico:{...c.tecnico,gestao:atual}};
}
export function contextoFinanceiroOfertasHistoria(c){
 const m=c.mundo||{},g=c.tecnico?.gestao||{},atletas=new Map((Array.isArray(g.elenco)?g.elenco:[]).filter(j=>j&&(j.mundoId??j.id)!=null).map(j=>[String(j.mundoId??j.id),j]));
 const folhas=folhasSalariaisHistoria(m.jogadores||[],p=>p.salario??salarioMensalEuro(p)),ocupacao=new Map();
 for(const p of m.jogadores||[])if(p&&!p.aposentado&&p.clubeNome)ocupacao.set(p.clubeNome,(ocupacao.get(p.clubeNome)||0)+1);
 const custo=(o,j)=>o.tipo==='emprestimo'?dividirSalarioEmprestimo(j.salario,o.salarioPago===50?50:100).cessionario:j.salario;
 const disponivel=(nome,pendentes=[],ignorar=null)=>{
  const fin=m.financasClubesV2?.[nome],gestao=m.gestoesClubes?.[nome],saldo=m.caixaClubes?.[nome],teto=fin?.tetoSalarial??m.tetosMercadoInicialHistoria?.[nome]??gestao?.tetoSalarial;
  if(!valido(saldo)||!valido(teto))return null;
  let caixa=saldo,folha=teto-(folhas.get(nome)||0)-(gestao?.comissao||[]).filter(p=>p.ano===c.tecnico.ano).reduce((s,p)=>s+(p.salario||0),0),vagas=30-(ocupacao.get(nome)||0);
  for(const o of pendentes){if(!o||o.id===ignorar||o.clube!==nome||o.status!=='pendente')continue;const j=atletas.get(String(o.mundoId));if(!j||!valido(j.salario)||(o.tipo!=='emprestimo'&&!valido(o.valor)))continue;caixa-=o.tipo==='emprestimo'?0:o.valor;folha-=custo(o,j);vagas--;}
  return {caixa,folha,vagas};
 };
 const comporta=(o,j,pendentes=[],ignorar=null)=>{
  if(!o?.clube||!['definitiva','emprestimo'].includes(o.tipo))return false;
  const d=disponivel(o.clube,pendentes,ignorar),v=o.tipo==='emprestimo'?0:o.valor;
  return !!d&&valido(v)&&valido(j?.salario)&&j.salario>0&&v<=d.caixa&&custo(o,j)<=d.folha&&d.vagas>0;
 };
 return {disponivel,comporta,atletas};
}
// Ofertas antigas inviáveis não continuam aparecendo como propostas ativas.
export function conciliarOfertasFinanceirasHistoria(c){
 const g=c.tecnico?.gestao;
 if(!mercadoFinanceiroHistoria(c.tecnico)||!g||g.ofertas?.ano!==g.ano||!Array.isArray(g.ofertas?.itens))return c;
 const ctx=contextoFinanceiroOfertasHistoria(c),validas=[];
 const itens=g.ofertas.itens.filter(Boolean).map(o=>{
  if(o.status!=='pendente')return o;
  const j=ctx.atletas.get(String(o.mundoId));
  if(!j||!ctx.comporta(o,j,validas))return {...o,status:'retirada',motivoRetirada:'capacidade-financeira-ou-inscricao'};
  validas.push(o);return o;
 });
 return {...c,tecnico:{...c.tecnico,gestao:{...g,ofertas:{...g.ofertas,itens}}}};
}
