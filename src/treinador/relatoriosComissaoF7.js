import {atributosBolasParadasF46} from './atributosBolasParadasF46.js';
import {planejarRotinaBolasParadasHistoria,preferenciasBolasParadasHistoria} from './rotinasBolasParadasHistoria.js';
import {diagnosticoFormacaoF9} from './diagnosticoFormacaoF9.js';
import {planejarElencoHistoria,elegivelPlanejamentoHistoria} from './planejamentoElencoHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {shortlistContratacoesF8} from './planejamentoContratacoesF8.js';
import {recomendarCobradoresF7} from './cobradoresComissaoF7.js';
const inteiro=n=>Number.isInteger(n)&&n>=0;
const cargoAtivo=(t,id)=>t.gestao?.clube===t.clube&&t.gestao.ano===t.ano?(t.gestao.comissao||[]).find(p=>p.id===id&&p.ano===t.ano&&p.profissionalId!=null):null;
export function relatoriosComissaoF7(c){
 const t=c?.tecnico;if(!elegivelPlanejamentoHistoria(t)||!Number.isInteger(t.ano)||t.aposentado)return null;
 const analista=cargoAtivo(t,'analista-desempenho'),diretor=cargoAtivo(t,'diretor-base');
const r={clube:t.clube,ano:t.ano,desempenho:null,formacao:null,mercado:null,recrutamento:null,bolasParadas:null};
 if(analista){
  const vistos=new Set(),jogos=[];
  for(const j of t.calendarioRecentes||[]){
   if(j?.ano!==t.ano||!j.partidaId||vistos.has(String(j.partidaId))||j.wo||j.agregado||j.finalPendente||j.dinamicaHistoria?.encerramento||!inteiro(j.golsCasa)||!inteiro(j.golsFora)||!((j.casa===t.clube)!==(j.fora===t.clube)))continue;
   vistos.add(String(j.partidaId));const casa=j.casa===t.clube;const pro=casa?j.golsCasa:j.golsFora,contra=casa?j.golsFora:j.golsCasa;
   jogos.push({id:String(j.partidaId),adversario:casa?j.fora:j.casa,pro,contra,resultado:pro>contra?'V':pro<contra?'D':'E'});
   if(jogos.length>=8)break;
  }
  const soma=campo=>jogos.reduce((n,j)=>n+j[campo],0);
  r.desempenho={responsavel:analista.nome||'Analista',amostra:jogos.length,jogos,vitorias:jogos.filter(j=>j.resultado==='V').length,empates:jogos.filter(j=>j.resultado==='E').length,derrotas:jogos.filter(j=>j.resultado==='D').length,golsPro:soma('pro'),golsContra:soma('contra'),semSofrer:jogos.filter(j=>j.contra===0).length};
 }
 if(diretor){
  const dados=diagnosticoFormacaoF9(c.mundo?.academiasV2?.[t.clube],t.ano),plano=planejarElencoHistoria(t,elencoPainelTecnico(c));
  const prioridades=(plano?.necessidades||[]).filter(p=>p.prioridade!=='coberta').slice(0,5).map(p=>({posicao:p.posicao,prioridade:p.prioridade,faltantes:p.faltantes,proximaFalta:p.proximaFalta}));
  r.formacao={responsavel:diretor.nome||'Diretor de base',dados,prioridades};
 }
 const esportivo=cargoAtivo(t,'diretor-esportivo');
 if(esportivo){
  r.recrutamento={responsavel:esportivo.nome||'Diretor esportivo',plano:shortlistContratacoesF8(c,{limite:5})};
  const plano=planejarElencoHistoria(t,elencoPainelTecnico(c));
  r.mercado={responsavel:esportivo.nome||'Diretor esportivo',total:plano.atual.total,proximaTemporada:plano.prox.total,fimContrato:plano.fimContrato,saidasEmprestimo:plano.saidasEmprestimo,prioridades:plano.necessidades.filter(p=>p.prioridade!=='coberta').slice(0,5).map(p=>({posicao:p.posicao,prioridade:p.prioridade,faltantes:p.faltantes,proximaFalta:p.proximaFalta}))};
 }
 const especialista=cargoAtivo(t,'especialista-bolas-paradas');
 if(especialista)r.bolasParadas={responsavel:especialista.nome||'Especialista',...sugerirCobradoresF7(elencoPainelTecnico(c)),rotina:planejarRotinaBolasParadasHistoria(elencoPainelTecnico(c),preferenciasBolasParadasHistoria(t))};
 return r;
}

// Estimativas consultivas, não atributos específicos de bola parada.
export function sugerirCobradoresF7(elenco=[]){
 const vistos=new Set(),aptos=[];
 for(const p of elenco){
  if(!p||p.aposentado||p.indisponivel||p.suspenso||p.lesao?.jogosRestantes>0||p.posicao==='GOL'||(p.mundoId==null&&p.id==null))continue;
  const id=String(p.mundoId??p.id);if(vistos.has(id))continue;vistos.add(id);
  const atributos=atributosBolasParadasF46(p),atributo=k=>atributos[k];
  aptos.push({id,nome:p.nome||'Atleta',passe:atributo('passe'),finalizacao:atributo('finalizacao')});
 }
 const ranking=fn=>aptos.map(p=>({id:p.id,nome:p.nome,nota:fn(p)})).filter(p=>Number.isFinite(p.nota)).sort((a,b)=>b.nota-a.nota||a.id.localeCompare(b.id)).slice(0,3);
 return {penaltis:ranking(p=>p.finalizacao),faltas:ranking(p=>p.passe==null||p.finalizacao==null?null:.5*p.passe+.5*p.finalizacao),escanteios:ranking(p=>p.passe)};
}
