import {aplicarCreditoMensalAtletaF2,creditoAplicadoValidoF2} from '../src/simulacao/creditoPermanenteF2.js';
import {sincronizarEvolucaoMensalF2} from '../src/treinador/sincronizarEvolucaoMensalF2.js';
const id=p=>String(p.mundoId??p.id);
export function diagnosticarPilotoF2(c){
 const t=c?.tecnico,s=t?.saldoMensalF2,g=t?.gestao;
 const ctx={ano:t?.ano,temporada:(c?.mundo?.temporada||0)+1,seed:String(c?.codigo||c?.nome||'mundo')};
 const validos=s?.ano===t?.ano&&s?.clube===t?.clube&&Array.isArray(s?.atletas)?s.atletas:[];
 const mundo=new Map((c?.mundo?.jogadores||[]).filter(p=>p.clubeNome===t?.clube&&!p.aposentado).map(p=>[id(p),p]));
 const gestao=new Map((g?.elenco||[]).map(p=>[id(p),p]));
 const motivos={},detalhes=[];
 const contar=k=>{motivos[k]=(motivos[k]||0)+1;};
 let maxGanho=0,maxUso=0,maiorLacuna=0,creditosInteiros=0,aplicaveis=0;
 for(const [chave,p] of mundo){
  if(p.voce||!Number.isInteger(p.idade)||p.idade<15||p.idade>22||!Number.isInteger(p.ovr)||!Number.isInteger(p.potencial)||p.potencial<=p.ovr)continue;
  maiorLacuna=Math.max(maiorLacuna,p.potencial-p.ovr);
  const r=validos.find(x=>String(x.id)===chave),cr=creditoAplicadoValidoF2(p,ctx);
  if(p.emprestimo||p.chegadaIntermediariaHistoria){contar('emprestimo-ou-chegada');continue;}
  if(!r){contar('sem-registro-mensal');continue;}
  const ganho=Number.isFinite(r.ganho)?r.ganho:0,uso=r.utilizacoes?.length?r.utilizacoes.reduce((a,b)=>a+b,0)/r.utilizacoes.length:0;
  maxGanho=Math.max(maxGanho,ganho);maxUso=Math.max(maxUso,uso);
  if(Math.floor(ganho)>(cr?.aplicado||0))creditosInteiros++;
  let motivo;
  if(!gestao.has(chave))motivo='fora-da-gestao';
  else if(gestao.get(chave).qualidade!==p.ovr)motivo='qualidade-divergente';
  else if(!Number.isFinite(p.salario))motivo='salario-indisponivel';
  else if(Math.floor(ganho)<=(cr?.aplicado||0))motivo='sem-novo-inteiro';
  else if(aplicarCreditoMensalAtletaF2(p,r,ctx)===p)motivo='nucleo-recusou-credito';
  else {motivo='aplicavel';aplicaveis++;}
  contar(motivo);
  if(ganho>=1||motivo==='nucleo-recusou-credito')detalhes.push({id:chave,idade:p.idade,ovr:p.ovr,potencial:p.potencial,ganho,uso,meses:r.utilizacoes?.length||0,motivo});
 }
 // A rotina é pura: prova a transação, sem substituir o estado do jogo.
 let sincronizacao=null;
 if(aplicaveis>0){const x=sincronizarEvolucaoMensalF2(c);sincronizacao={ok:x.ok,motivo:x.motivo??null,mudancas:x.mudancas?.length||0};}
 return {ano:t?.ano,clube:t?.clube,mes:s?.mesAberto??null,flag:t?.pilotoEvolucaoMensalF2===true,registros:validos.length,mesesFechados:s?.mesesFechados?.length||0,maiorLacuna,maxGanho,maxUso,creditosInteiros,aplicaveis,motivos,sincronizacao,detalhes:detalhes.slice(0,30)};
}
