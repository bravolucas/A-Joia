import {planejarElencoHistoria} from './planejamentoElencoHistoria.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
// Convocação pontual da academia, sem criar atletas, contrato profissional ou salário adicional.
export const habilitaBaseTemporariaHistoria=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube;
const id=p=>String(p.mundoId??p.id);
export function candidatosTemporariosHistoria(c,t=c?.tecnico){
 if(!habilitaBaseTemporariaHistoria(t))return [];
 const profissionais=new Set((Array.isArray(c?.mundo?.jogadores)?c.mundo.jogadores:[]).filter(p=>p&&(p.mundoId??p.id)!=null).map(id)),vistos=new Set();
 const candidatos=c?.mundo?.academiasV2?.[t.clube]?.candidatos;
 return (Array.isArray(candidatos)?candidatos:[]).filter(p=>{
  if(!p||p.id==null||p.aposentado||p.indisponivel||p.suspenso||p.emprestimo||p.lesao?.jogosRestantes>0||p.idade<16||p.idade>20||!Number.isFinite(p.idade)||p.clubeNome!==t.clube)return false;
  const chave=id(p);if(vistos.has(chave)||profissionais.has(chave))return false;vistos.add(chave);return true;
 }).map(p=>({...p,baseTemporariaHistoria:true}));
}

// Lista consultiva de jovens da própria academia para posições prioritárias.
export function recomendarBaseTemporariaHistoria(c,t=c?.tecnico){
 const plano=planejarElencoHistoria(t,t?.gestao?.elenco);
 if(!plano)return [];
 const prioridades=new Map(plano.necessidades.map((p,i)=>[p.posicao,{...p,ordem:i}]));
 return candidatosTemporariosHistoria(c,t).map(p=>({p,linha:prioridades.get(normalizarPosicao(p.posicao))})).filter(({linha})=>linha&&(linha.prioridade!=='coberta'||linha.riscoSucessao)).sort((a,b)=>a.linha.ordem-b.linha.ordem||(Number.isFinite(b.p.ovr)?b.p.ovr:0)-(Number.isFinite(a.p.ovr)?a.p.ovr:0)||id(a.p).localeCompare(id(b.p))).map(({p,linha})=>({...p,prioridade:linha.prioridade,riscoSucessao:linha.riscoSucessao}));
}
