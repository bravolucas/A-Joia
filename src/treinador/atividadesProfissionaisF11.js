import {registrarReforcosF11} from './aproveitamentoReforcosF11.js';
import {registrarFluxoF11} from './fluxoMercadoF11.js';
import {registrarPromocoesF11} from './aproveitamentoBaseF11.js';
// Evidências de atividades efetivamente confirmadas pelo motor.
// Não são notas de habilidade, nem alteram resultados ou candidaturas.
const tipos=Object.freeze({'promocao-base-historia':['promocao-base'],'investimento-base-historia':['investimento-base'],compra:['compra'],'compra-scouting':['compra'],venda:['venda'],'venda-intermediaria':['venda'],renovacao:['renovacao'],'renovacao-intermediaria':['renovacao'],emprestimo:['emprestimo-entrada'],'emprestimo-scouting':['emprestimo-entrada'],'opcao-compra-historia':['compra'],'dispensa-historia':['dispensa'],'oferta-aceitar':['venda','emprestimo-saida'],comissao:['comissao'],'comissao-nominal-historia':['comissao'],'convidar-comissao-pessoal-f7':['comissao'],'trazer-comissao-pessoal-f7':['comissao']});
const categorias=Object.freeze(['promocao-base','investimento-base','compra','venda','renovacao','emprestimo-entrada','emprestimo-saida','dispensa','comissao']);
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const texto=x=>typeof x==='string'&&x.trim();
const chaveMov=m=>JSON.stringify([m.tipo,m.ano,m.jogador??m.mundoId??null,m.cargo??null,m.profissionalId??null,m.valor??null,m.destino??null,m.origem??null,m.contrato??null]);
function registrosValidos(t){
 const linhas=Array.isArray(t?.atividadesF11)?t.atividadesF11:[],map=new Map();
 for(const x of linhas){
  if(!Number.isSafeInteger(x?.ano)||!texto(x.clube)||!categorias.includes(x.tipo)||!Number.isSafeInteger(x.total)||x.total<1)continue;
  const k=JSON.stringify([x.ano,x.clube,x.tipo]);if(!map.has(k))map.set(k,{ano:x.ano,clube:x.clube,tipo:x.tipo,total:x.total});
 }
 return map;
}
export function registrarAtividadeGestaoF11(antes,depois,tipo){
 const t=antes?.tecnico,n=depois?.tecnico,g=t?.gestao,h=n?.gestao,permitidos=tipos[tipo];
 if(!historia(t)||!historia(n)||!permitidos||!texto(t.clube)||t.tipoEquipe==='selecao'||n.tipoEquipe==='selecao'||t.clube!==n.clube||!Number.isSafeInteger(t.ano)||t.ano!==n.ano||g?.clube!==t.clube||h?.clube!==t.clube||g.ano!==t.ano||h.ano!==t.ano||!Array.isArray(g.movimentos)||!Array.isArray(h.movimentos))return depois;
 // A transação canônica acrescenta registros, não substitui o histórico.
 // Recusar alterações de prefixo evita creditar a reimportação de movimentos.
 if(h.movimentos.length<=g.movimentos.length||g.movimentos.some((x,i)=>chaveMov(x)!==chaveMov(h.movimentos[i])))return depois;
 const novos=h.movimentos.slice(g.movimentos.length).filter(x=>x.ano===t.ano&&permitidos.includes(x.tipo));
 if(!novos.length)return depois;
 const map=registrosValidos(t);
 for(const x of novos){
  const k=JSON.stringify([t.ano,t.clube,x.tipo]),r=map.get(k)||{ano:t.ano,clube:t.clube,tipo:x.tipo,total:0};
  map.set(k,{...r,total:r.total+1});
 }
 return {...depois,tecnico:{...n,atividadesF11:[...map.values()],financasAtividadesF11:registrarFluxoF11(t,novos),...(novos.some(x=>['compra','emprestimo-entrada'].includes(x.tipo))?{reforcosF11:registrarReforcosF11(t,novos)}:{}),...(novos.some(x=>x.tipo==='promocao-base')?{promocoesAcompanhadasF11:registrarPromocoesF11(t,novos)}:{})}};
}
export function relatorioAtividadesF11(t){
 if(!historia(t))return null;
 const registros=[...registrosValidos(t).values()].sort((a,b)=>b.ano-a.ano||a.clube.localeCompare(b.clube,'pt-BR')||a.tipo.localeCompare(b.tipo));
 const totais=Object.fromEntries(categorias.map(x=>[x,0]));
 for(const r of registros)totais[r.tipo]+=r.total;
 // Formação usada em campanhas, não mudança de formação nem prova de domínio.
 const formacoes=new Map(),vistos=new Set();
 for(const a of t.temporadas||[]){
  if(!Number.isSafeInteger(a?.ano)||!texto(a.clube)||a.interrompida||a.avaliacaoDiretoria?.pendente||a.avaliacaoSelecaoPendente||!Number.isSafeInteger(a.jogos)||a.jogos<1||!texto(a.formacao))continue;
  const k=JSON.stringify([a.ano,a.clube]);if(vistos.has(k))continue;vistos.add(k);formacoes.set(a.formacao,(formacoes.get(a.formacao)||0)+1);
 }
 return {registros,totais,anosRegistrados:new Set(registros.map(x=>x.ano)).size,formacoes:[...formacoes].map(([formacao,campanhas])=>({formacao,campanhas})).sort((a,b)=>b.campanhas-a.campanhas||a.formacao.localeCompare(b.formacao))};
}
