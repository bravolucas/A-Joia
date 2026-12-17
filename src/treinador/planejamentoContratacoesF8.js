import {planejarElencoHistoria} from './planejamentoElencoHistoria.js';
import {pesquisarScoutingHistoria} from './scoutingHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';
const numero=n=>Number.isFinite(n)&&n>=0;
const ordem={urgente:0,alta:1,planejar:2,coberta:3};
// Planejamento, não oferta: valor e salário estimados não garantem aceitação.
// Só utiliza dados públicos ou bandas de relatórios vigentes.
export function shortlistContratacoesF8(c,{limite=6,idadeMax=null,investimentoMax=null,salarioTotalMax=null}={}){
 const t=c?.tecnico,g=t?.gestao,p=planejarElencoHistoria(t,elencoPainelTecnico(c));
 if(!p||g?.clube!==t.clube||g.ano!==t.ano||!numero(g.saldo)||!numero(g.tetoSalarial))return null;
 const elenco=g.elenco||[];
 const folha=g.folhaJogadoresHistoria??elenco.reduce((s,j)=>s+(numero(j.salario)?j.salario:0),0);
 if(!numero(g.folhaJogadoresHistoria)&&elenco.some(j=>!numero(j.salario)))return null;
 const staff=(g.comissao||[]).filter(j=>j.ano===t.ano);
 if(staff.some(j=>!numero(j.salario)))return null;
 let caixa=g.saldo,margem=g.tetoSalarial-folha-staff.reduce((s,j)=>s+j.salario,0),vagas=Math.max(0,30-elenco.filter(j=>!j.aposentado).length);
 const candidatos=pesquisarScoutingHistoria(c,{idadeMax,incluirSecundarias:true}).filter(j=>!j.emprestado&&numero(j.valor)&&numero(j.salario)&&j.salario>0);
 if((investimentoMax!==null&&!numero(investimentoMax))||(salarioTotalMax!==null&&!numero(salarioTotalMax)))return null;
 const caixaOriginal=caixa,margemOriginal=margem;
 caixa=Math.min(caixa,investimentoMax??Infinity);margem=Math.min(margem,salarioTotalMax??Infinity);
 const caixaLimite=caixa,margemLimite=margem;
 const escolhidos=[],ids=new Set(),n=Math.min(12,Math.max(0,Number.isInteger(limite)?limite:6));
 for(const necessidade of p.necessidades.filter(x=>x.prioridade!=='coberta').sort((a,b)=>ordem[a.prioridade]-ordem[b.prioridade])){
  if(escolhidos.length>=n||vagas<=0)break;
  const opcoes=candidatos.filter(j=>!ids.has(j.id)&&j.valor<=caixa&&j.salario<=margem&&(j.posicao===necessidade.posicao||j.secundarias.includes(necessidade.posicao)));
  opcoes.sort((a,b)=>(b.relatorio?.faixa?.[0]??-1)-(a.relatorio?.faixa?.[0]??-1)||Number(b.posicao===necessidade.posicao)-Number(a.posicao===necessidade.posicao)||a.valor-b.valor||a.salario-b.salario||a.id.localeCompare(b.id));
  const j=opcoes[0];if(!j)continue;
  ids.add(j.id);caixa-=j.valor;margem-=j.salario;vagas--;
  escolhidos.push({id:j.id,nome:j.nome,clube:j.clube,posicao:j.posicao,necessidade:necessidade.posicao,prioridade:necessidade.prioridade,valorEstimado:j.valor,salarioEstimado:j.salario,faixaObservada:j.relatorio?.faixa??null});
 }
 return {versao:1,clube:t.clube,ano:t.ano,escolhidos,caixaProjetado:caixaOriginal-(caixaLimite-caixa),margemSalarialProjetada:margemOriginal-(margemLimite-margem),vagasProjetadas:vagas,estimativa:true};
}
