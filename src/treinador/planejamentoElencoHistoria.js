import {diagnosticarElenco,MINIMOS_ELENCO,normalizarPosicao} from '../simulacao/profundidadeElenco.js';
import {escalarVagasAptas} from '../simulacao/escalacaoApta.js';
import {FORMACOES_POSICIONAIS_TECNICO} from './escalacaoPosicionalTecnico.js';
import {indisponibilidadeMedicaHistoria} from './departamentoMedicoHistoria.js';

const posicoes=Object.keys(MINIMOS_ELENCO);
const id=j=>String(j.mundoId??j.id);
const nota=j=>Number.isFinite(j.ovr)&&j.ovr>0?j.ovr:Number.isFinite(j.qualidade)&&j.qualidade>0?j.qualidade:null;
const contrato=j=>Number.isInteger(j.contrato)&&j.contrato>=0?j.contrato:null;
const idade=j=>Number.isFinite(j.idade)&&j.idade>0?j.idade:null;
const ordem=(a,b)=>id(a).localeCompare(id(b));
const perfil=j=>({id:id(j),nome:j.nome||'Atleta sem nome',posicao:normalizarPosicao(j.posicao),ovr:nota(j),idade:idade(j),contrato:contrato(j)});
const emprestado=j=>!!j.emprestimo;
const riscoIdade=j=>idade(j)!==null&&idade(j)>=(normalizarPosicao(j.posicao)==='GOL'?37:34);
export function elegivelPlanejamentoHistoria(t){
 return !!(t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&t.clube&&!t.desempregado&&!t.demitido);
}
export function elencoUnicoPlanejamentoHistoria(elenco=[]){
 const atletas=new Map();
 for(const j of Array.isArray(elenco)?elenco:[]){
  if(!j||j.aposentado||(j.id==null&&j.mundoId==null))continue;
  if(!atletas.has(id(j)))atletas.set(id(j),j);
 }
 return [...atletas.values()].sort(ordem);
}
function fotografia(atletas,vagas){
 const minimo=diagnosticarElenco(atletas,{contarSecundarias:true});
 const xi=escalarVagasAptas(atletas,vagas);
 const abertas=Object.fromEntries(posicoes.map(p=>[p,0]));
 for(let i=0;i<vagas.length;i++)if(!xi[i])abertas[vagas[i]]++;
 return {total:atletas.length,contagem:minimo.contagem,faltantes:minimo.faltantes,totalFaltante:minimo.totalFaltante,
  vagasXI:abertas,totalVagasXI:xi.filter(j=>!j).length};
}
/** Simulação de continuidade sem renovar/contratar. Horizontes são viradas anuais,
 * não promessas de que a janela real abrirá numa data específica. */
export function planejarElencoHistoria(t,elenco=[],{data}={}){
 if(!elegivelPlanejamentoHistoria(t))return null;
 const atletas=elencoUnicoPlanejamentoHistoria(elenco);
 const formacao=Object.hasOwn(FORMACOES_POSICIONAIS_TECNICO,t.formacao)?t.formacao:'4-4-2';
 const vagas=FORMACOES_POSICIONAIS_TECNICO[formacao];
 const lesoes=indisponibilidadeMedicaHistoria(t,{data});
 const desfalques=atletas.filter(j=>j.indisponivel||j.suspenso||j.lesao?.jogosRestantes>0||lesoes.has(id(j)));
 const indisponiveis=new Set(desfalques.map(id));
 const permanentes=atletas.filter(j=>!emprestado(j));
 const projetados=h=>permanentes.filter(j=>contrato(j)===null||contrato(j)>h);
 const atual=fotografia(atletas,vagas),disponivel=fotografia(atletas.filter(j=>!indisponiveis.has(id(j))),vagas);
 const prox=fotografia(projetados(1),vagas),seguinte=fotografia(projetados(2),vagas);
 const linhas=posicoes.map(pos=>{
  const principais=atletas.filter(j=>normalizarPosicao(j.posicao)===pos);
  const vencem=principais.filter(j=>!emprestado(j)&&contrato(j)!==null&&contrato(j)<=1);
  const retornam=principais.filter(emprestado),vencemDepois=principais.filter(j=>!emprestado(j)&&contrato(j)===2);
  const veteranos=principais.filter(riscoIdade);
  const sucessores=principais.filter(j=>!emprestado(j)&&idade(j)!==null&&idade(j)<=23&&contrato(j)!==null&&contrato(j)>2).sort((a,b)=>(nota(b)??0)-(nota(a)??0)||ordem(a,b));
  const veteranosOrdenados=[...veteranos].sort((a,b)=>(nota(b)??0)-(nota(a)??0)||ordem(a,b));
  const paresSucessao=veteranosOrdenados.map((v,i)=>{
   const s=sucessores[i],nv=nota(v),ns=s?nota(s):null;
   const diferenca=nv!==null&&ns!==null?Math.max(0,nv-ns):null;
   return {veterano:perfil(v),sucessor:s?perfil(s):null,diferenca,estado:!s?'sem-sucessor':diferenca===null?'avaliar':diferenca<=3?'pronto':'desenvolver'};
  });
  const prioridade=atual.vagasXI[pos]>0||atual.faltantes[pos]>0?'urgente':
   prox.vagasXI[pos]>0||prox.faltantes[pos]>0?'alta':
   seguinte.vagasXI[pos]>0||seguinte.faltantes[pos]>0||veteranos.length?'planejar':'coberta';
  return {posicao:pos,minimo:MINIMOS_ELENCO[pos],principais:principais.length,atual:atual.contagem[pos],faltantes:atual.faltantes[pos],
   xiAbertas:atual.vagasXI[pos],xiDesfalques:Math.max(0,disponivel.vagasXI[pos]-atual.vagasXI[pos]),
   proximaFalta:prox.faltantes[pos],proximaXI:prox.vagasXI[pos],seguinteFalta:seguinte.faltantes[pos],seguinteXI:seguinte.vagasXI[pos],
   prioridade,recomendacoes:[...(vencem.length?['avaliar-renovacao']:[]),...(paresSucessao.some(p=>p.estado==='sem-sucessor')?['buscar-base-ou-mercado']:[]),...(paresSucessao.some(p=>p.estado==='desenvolver')?['priorizar-treino-individual']:[]),...(atual.faltantes[pos]>0?['repor-imediatamente']:[])],vencem:vencem.map(perfil),retornam:retornam.map(perfil),vencemDepois:vencemDepois.map(perfil),veteranos:veteranos.map(perfil),sucessores:sucessores.map(perfil),paresSucessao,riscoSucessao:paresSucessao.some(p=>p.estado!=='pronto')};
 });
 const peso={urgente:0,alta:1,planejar:2,coberta:3};
 const renovacoes=linhas.flatMap(l=>l.vencem.map(p=>({...p,prioridade:l.prioridade,riscoSucessao:l.riscoSucessao}))).sort((a,b)=>peso[a.prioridade]-peso[b.prioridade]||Number(b.riscoSucessao)-Number(a.riscoSucessao)||(b.ovr??0)-(a.ovr??0)||a.id.localeCompare(b.id));
 const necessidades=[...linhas].sort((a,b)=>peso[a.prioridade]-peso[b.prioridade]||b.xiAbertas-a.xiAbertas||b.faltantes-a.faltantes||b.proximaXI-a.proximaXI||posicoes.indexOf(a.posicao)-posicoes.indexOf(b.posicao));
 const desenvolvimento=necessidades.flatMap(l=>l.paresSucessao.filter(p=>p.estado==='desenvolver').map(p=>({atleta:p.sucessor,veterano:p.veterano,prioridade:l.prioridade,diferenca:p.diferenca,objetivoOvr:Math.max(p.sucessor.ovr,p.veterano.ovr-3)})));
 const reposicoes=necessidades.filter(l=>l.prioridade!=='coberta').map(l=>({posicao:l.posicao,prioridade:l.prioridade,quantidade:Math.max(l.faltantes,l.xiAbertas,l.proximaFalta,l.proximaXI,l.seguinteFalta,l.seguinteXI,l.paresSucessao.filter(p=>p.estado==='sem-sucessor').length),riscoSucessao:l.riscoSucessao})).filter(l=>l.quantidade>0);
 return {versao:1,financas:projetarFolhaPlanejamentoHistoria(t,atletas),desenvolvimento,reposicoes,clube:t.clube,ano:t.ano,formacao,atual,disponivel,prox,seguinte,necessidades,renovacoes,
  desfalques:desfalques.map(j=>({...perfil(j),motivo:lesoes.has(id(j))?'lesao':j.suspenso?'suspensao':'indisponibilidade'})),
  contratosDesconhecidos:permanentes.filter(j=>contrato(j)===null).map(perfil),
  semPosicao:atletas.filter(j=>!normalizarPosicao(j.posicao)).map(perfil),
  saidasEmprestimo:atletas.filter(emprestado).map(perfil),
  fimContrato:permanentes.filter(j=>contrato(j)!==null&&contrato(j)<=1).map(perfil)};
}

// Projeção conservadora, em EUR mil/mês: somente salários conhecidos.
export function projetarFolhaPlanejamentoHistoria(t,elenco=[]){
 if(!elegivelPlanejamentoHistoria(t))return null;
 const atletas=elencoUnicoPlanejamentoHistoria(elenco),permanentes=atletas.filter(j=>!emprestado(j));
 const conhecidos=permanentes.filter(j=>Number.isFinite(j.salario)&&j.salario>=0);
 const soma=lista=>lista.reduce((n,j)=>n+j.salario,0);
 const atual=soma(conhecidos),horizontes=[1,2].map(h=>{
  const mantidos=conhecidos.filter(j=>contrato(j)===null||contrato(j)>h),folha=soma(mantidos);
  return {ano:t.ano+h,folhaMensalConhecida:folha,economiaMensal:atual-folha,economiaAnual:(atual-folha)*12};
 });
 return {folhaMensalConhecida:atual,horizontes,salariosDesconhecidos:permanentes.length-conhecidos.length,emprestimosExcluidos:atletas.length-permanentes.length};
}

// Cenário consultivo de orçamento; não reserva caixa nem modifica contratos.
export function simularOrcamentoPlanejamentoHistoria({caixa,teto,folha,renovacoes=[],contratacoes=[]}={}){
 const valido=n=>Number.isFinite(n)&&n>=0;
 if(![caixa,teto,folha].every(valido)||!Array.isArray(renovacoes)||!Array.isArray(contratacoes))return null;
 if(renovacoes.some(r=>!r||![r.salarioAtual,r.salarioNovo].every(valido))||contratacoes.some(r=>!r||![r.valor,r.salario].every(valido)))return null;
 const aumento=renovacoes.reduce((n,r)=>n+r.salarioNovo-r.salarioAtual,0);
 const investimento=contratacoes.reduce((n,r)=>n+r.valor,0),salarios=contratacoes.reduce((n,r)=>n+r.salario,0);
 const folhaProjetada=folha+aumento+salarios,caixaRestante=caixa-investimento;
 if(!Number.isFinite(folhaProjetada)||!Number.isFinite(caixaRestante)||folhaProjetada<0)return null;
 return {folhaProjetada,caixaRestante,investimento,variacaoAnual:(aumento+salarios)*12,margemSalarial:teto-folhaProjetada,viavel:caixaRestante>=0&&folhaProjetada<=teto};
}
