// Balanço ficcional simplificado, em € mil. Não representa contas reais.
import {valorBaseOvr,fatorLiga,salarioMensalEuro,valorMercadoEuro,verbaTransferenciasEuro} from '../simulacao/economia.js';
import {despesaSalarialAnualHistoria} from './ajustesSalariaisHistoria.js';
import {folhasSalariaisHistoria} from './emprestimoHistoria.js';
import {planejarTetoSalarialHistoria} from './tetoSalarialHistoria.js';
import {perfilInstitucionalClube} from './perfilInstitucional.js';
const n=(v,d=0)=>Number.isFinite(v)?v:d;
const money=v=>Math.max(0,Math.round(n(v)));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function prepararFinancasClubesV2({mundo,clubes,ano,temporada,clubeControlado=null,gestaoAtual=null,historia=false}){
 const elencos=new Map(),resultados=new Map(),premios=new Map(),vistos=new Set(),caixa={},balancos={};
 for(const p of mundo.jogadores||[])if(!p.aposentado&&p.clubeNome){if(!elencos.has(p.clubeNome))elencos.set(p.clubeNome,[]);elencos.get(p.clubeNome).push(p);}
 for(const [liga,t] of Object.entries(temporada?.classificacoesMundo||{})){
  const linhas=Array.isArray(t)?t:t?.classificacao||t?.tabela||[];
  if(linhas.length>=2)linhas.forEach((l,i)=>{const nome=typeof l==='string'?l:l.nome||l.clube;if(nome)resultados.set(nome,{liga,posicao:i+1,total:linhas.length});});
 }
 for(const t of [...(temporada?.torneios||[]),...(temporada?.torneiosMundo||[])]){
  if(!t?.nome||!t.campeao||t.finalPendente||['liga','copaMundo','selecao'].includes(t.tipo)||vistos.has(t.nome))continue;
  vistos.add(t.nome);const premio=['continental','mundial','mundialClubes'].includes(t.tipo)?.045:t.tipo==='estadual'?.004:.016;
  premios.set(t.campeao,(premios.get(t.campeao)||0)+premio);
 }
 const folhas=folhasSalariaisHistoria(mundo.jogadores,p=>p.salario??salarioMensalEuro(p));
 const custosAnuais=mundo.ajustesSalariaisHistoria?despesaSalarialAnualHistoria(mundo,ano):null;
 for(const c of clubes){
  if(!c.nome||Object.hasOwn(caixa,c.nome))continue;
  const nome=c.nome,elenco=elencos.get(nome)||[],ant=mundo.financasClubesV2?.[nome],r=resultados.get(nome),perfil=perfilInstitucionalClube(nome);
  const g=gestaoAtual?.clube===nome&&nome===clubeControlado?gestaoAtual:mundo.gestoesClubes?.[nome];
  if(ant?.ultimoAno>=ano){caixa[nome]=money(mundo.caixaClubes?.[nome]??ant.saldo);continue;}
  const abertura=money((nome===clubeControlado?g?.saldo:undefined)??(ant?mundo.caixaClubes?.[nome]:g?.saldo)??mundo.caixaClubes?.[nome]??g?.saldo??(verbaTransferenciasEuro(elenco.map(p=>({valor:valorMercadoEuro(p)})))+n(mundo.receitasMercado?.[nome])));
  // Marca, torcida e estrutura comercial não desaparecem com uma má temporada.
  // A divisão atual continua a determinar o poder econômico; a base comercial
  // nominal não acompanha automaticamente o aumento das despesas ou da dívida.
  const liga=r?.liga||c.liga,forcaInstitucional=n(c.forcaInstitucional,n(ant?.forcaInstitucional,n(c.forca,60)));
  const forcaComercial=forcaInstitucional*.65+n(c.forca,60)*.35;
  const pisoReferencia=salarioMensalEuro({ovr:40,liga})*22*12/.19;
  const referencia=Math.max(200,pisoReferencia,valorBaseOvr(forcaComercial)*fatorLiga(liga)*22);
  const pos=r?clamp((r.total-r.posicao)/(r.total-1),0,1):.5;
  const receitaTV=money(referencia*.175),bilheteria=money(referencia*(.060+.028*pos)),patrocinio=money(referencia*(.045+.025*pos));
  const premiacoes=money(referencia*((r?.posicao===1?.023:r?pos*.009:0)+(premios.get(nome)||0))),receita=receitaTV+bilheteria+patrocinio+premiacoes;
  // A abertura já é líquida do custo de comissão contratado na pré-temporada.
  // Reconhece a despesa anual no demonstrativo, mas cobra só a parcela não paga.
  const equipe=(g?.comissao||[]).filter(p=>p.ano===ano);
  const salariosJogadores=custosAnuais?(custosAnuais.get(nome)||0):12*(folhas.get(nome)||0);
  const salariosComissao=12*equipe.reduce((s,p)=>s+money(p.salario),0);
  const comissaoPrePaga=equipe.reduce((s,p)=>s+Math.min(12*money(p.salario),money(p.custo)),0);
  const salarios=salariosJogadores+salariosComissao-comissaoPrePaga,operacao=money(referencia*.065);
  const dividaInicial=money(ant?.divida),juros=money(dividaInicial*.04),resultado=receita-salarios-operacao-juros,disponivel=abertura+resultado;
  const novoCredito=money(-disponivel),amortizacao=money(Math.min(dividaInicial,Math.max(0,resultado)*.35,Math.max(0,disponivel)*.5));
  const divida=dividaInicial+novoCredito-amortizacao,saldoAntesMercado=money(disponivel+novoCredito-amortizacao);
  const metaSalarial=money((receitaTV+bilheteria+patrocinio)*(['economico','vendedor'].includes(perfil.id)?.66:.76)/12);
  const teto=historia?planejarTetoSalarialHistoria({meta:metaSalarial,folha:folhas.get(nome)||0,saldo:saldoAntesMercado,divida}):{tetoSalarial:metaSalarial};
  caixa[nome]=saldoAntesMercado;
  balancos[nome]={ano,liga,forcaInstitucional,forcaComercial,referenciaComercial:Math.round(referencia),posicao:r?.posicao??null,abertura,receitaTV,bilheteria,patrocinio,premiacoes,receita,salarios,salariosJogadores,...(custosAnuais?{ajusteSalarialIntermediario:salariosJogadores-12*(folhas.get(nome)||0)}:{}),salariosComissao,comissaoPrePaga,operacao,juros,resultado,dividaInicial,novoCredito,amortizacao,divida,saldoAntesMercado,...teto,compras:0,vendas:0};
 }
 return {caixa,balancos};
}
export function registrarMovimentoFinanceiroV2(balancos,de,para,valor){
 if(!Number.isFinite(valor)||valor<=0)return;
 if(balancos[de])balancos[de].vendas+=valor;if(balancos[para])balancos[para].compras+=valor;
}
export function finalizarFinancasClubesV2(mundo,preparo,jogadores){
 const financas={...mundo.financasClubesV2},gestoes={...mundo.gestoesClubes},receitasMercado={...mundo.receitasMercado},folhas=folhasSalariaisHistoria(jogadores||[],p=>p.salario??salarioMensalEuro(p));
 for(const [nome,b] of Object.entries(preparo.balancos)){
  const saldo=money(preparo.caixa[nome]),g=gestoes[nome],historia=b.tetoSalarialVersao===2;
  const folhaMensal=(folhas.get(nome)||0)+(g?.comissao||[]).filter(p=>!historia||p.ano===b.ano+1).reduce((s,p)=>s+money(p.salario),0);
  const teto=historia?planejarTetoSalarialHistoria({meta:b.metaSalarial,folha:folhaMensal,saldo,divida:b.divida}):{tetoSalarial:b.tetoSalarial};
  financas[nome]={ultimoAno:b.ano,forcaInstitucional:b.forcaInstitucional,saldo,divida:b.divida,...teto,folhaMensal,historico:[...(financas[nome]?.historico||[]).slice(-11),{...b,...teto,saldo,folhaMensal,resultadoMercado:b.vendas-b.compras}]};
  if(g)gestoes[nome]={...g,saldo,...teto,orcamentoInicial:saldo,financasAno:b.ano};
  delete receitasMercado[nome];
 }
 return {financasClubesV2:financas,gestoesClubes:gestoes,receitasMercado,...(mundo.ajustesSalariaisHistoria?{ajustesSalariaisHistoria:null}:{})};
}
