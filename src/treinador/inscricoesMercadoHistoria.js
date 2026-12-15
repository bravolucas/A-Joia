// Política provisória do jogo: uma inscrição por clube na mesma edição de copa.
 // Se a participação anterior não é comprovável, bloqueia a inscrição, não inventa dados.
import {jogosDaEdicao} from '../simulacao/mundoVivo.js';
import {jogosDaCampanha} from '../competicoes/jogosCampanha.js';
import {disponibilidadeFisicaHistoria} from './condicaoFisicaHistoria.js';
import {indisponibilidadeMedicaHistoria,reabilitacaoHistoria} from './departamentoMedicoHistoria.js';
import {disponibilidadeDisciplinaHistoria,registrosCopaDisciplinaHistoria} from './disciplinaEntrePartidasHistoria.js';
const id=p=>String(p.id);
const envolve=(j,clube)=>j?.casa===clube||j?.fora===clube;
function participacao(j,clube,chave){
 const lado=j.casa===clube?0:1;
 const ficha=j.lancesAtletas?.[lado];
 if(Array.isArray(ficha?.ids))return ficha.ids.some(k=>String(k)===chave);
 const minutos=j.sumula?.[lado]?.minutos;
 if(Array.isArray(minutos))return minutos.some((k,i)=>i%2===0&&String(k)===chave&&minutos[i+1]>0);
 return null;
}
export function inscricaoCopaAposTransferenciaHistoria(campanha,atleta,origem){
 if(!origem||!campanha?.forcas||!Object.hasOwn(campanha.forcas,origem))return {liberado:true};
 const jogos=[...jogosDaCampanha(campanha),...(campanha.jogosUsuario||[]),campanha.pernaIda].filter(j=>envolve(j,origem));
 if(!jogos.length)return {liberado:true};
 let incerto=false;
 for(const j of jogos){const v=participacao(j,origem,id(atleta));if(v===true)return {liberado:false,motivo:'Já disputou a edição por outro clube.'};if(v===null)incerto=true;}
 return incerto?{liberado:false,motivo:'Participação anterior não verificável.'}:{liberado:true};
}
export function sincronizarCopasMercadoHistoria(agenda,mudancas,forcas,clube,{clubesForca=[],proximaDataLigaF2=null}={}){
 if(!agenda)return {ok:true,agenda};
 // A pausa da agenda pode ser um marco FUTURO, selecionado meses antes
 // de chegar sua data. A liga continua jogando antes dele. Só evolução
 // sem transferências pode atualizar forças nesse intervalo; o marco,
 // inscrições, decisões, chaves e confrontos pendentes são preservados.
 const marcoFuturoF2=mudancas.length===0&&clubesForca.length===1&&clubesForca[0]===clube&&agenda.calendarioVersao===1&&agenda.clube===clube&&agenda.indice===-1&&agenda.pausa?.tipo==='liga'&&Number.isFinite(proximaDataLigaF2)&&Number.isFinite(agenda.dataAtual)&&agenda.pausa.data===agenda.dataAtual&&proximaDataLigaF2<agenda.dataAtual;
 if(agenda.pausa&&!marcoFuturoF2)return {ok:false,motivo:'Conclua o marco da competição antes da operação.'};
 const afetados=new Set([...mudancas.flatMap(m=>[m.de,m.para]),...clubesForca].filter(Boolean));
 const campanhas=[];
 for(const cp of agenda.campeonatos||[]){
  if(cp.fase==='fim'){campanhas.push(cp);continue;}
  const nomes=[...afetados].filter(n=>Object.hasOwn(cp.forcas||{},n));
  if(!nomes.length){campanhas.push(cp);continue;}
  if(cp.resultado||cp.pernaIda)return {ok:false,motivo:'Conclua o confronto de copa em andamento.'};
  const novas={...cp.forcas};for(const n of nomes)if(Number.isFinite(forcas[n]))novas[n]=forcas[n];
  const atualizar=e=>e&&nomes.includes(e.nome)?{...e,forca:novas[e.nome]}:e;
  const registros={...cp.inscricoesMercadoHistoria};
  for(const m of mudancas){
   if(m.para!==clube||m.de===clube)continue;
   const v=inscricaoCopaAposTransferenciaHistoria(cp,m,m.de);
   if(!v.liberado)registros[id(m)]={clube,motivo:v.motivo};
  }
  campanhas.push({...cp,forcas:novas,...(nomes.includes(cp.usuario)?{forcaUsuario:novas[cp.usuario]}:{}),...(Array.isArray(cp.pool)?{pool:cp.pool.map(atualizar)}:{}),...(Array.isArray(cp.times)?{times:cp.times.map(atualizar)}:{}),...(cp.adversario?{adversario:atualizar(cp.adversario)}:{}),inscricoesMercadoHistoria:registros});
 }
 return {ok:true,agenda:{...agenda,campeonatos:campanhas}};
}
// Enquanto não houver tradução bidirecional das memórias, impedir a saída
// de atleta com pendência ativa, em vez de apagar lesão, fadiga ou cartões.
export function verificarSaidaDisponibilidadeHistoria(t,chave,data){
 if(!Number.isFinite(data))return {ok:false,motivo:'Data de referência indisponível.'};
 const ctx={data,ano:t.ano};
 if(indisponibilidadeMedicaHistoria(t,ctx).has(chave)||reabilitacaoHistoria(t,ctx).has(chave))return {ok:false,motivo:'Atleta em tratamento ou reabilitação.'};
 if((disponibilidadeFisicaHistoria(t,ctx).get(chave)||0)>0)return {ok:false,motivo:'Atleta possui carga física recente.'};
 const saldos=[disponibilidadeDisciplinaHistoria(t),...(t.copasEmJogo?.campeonatos||[]).filter(c=>c.fase!=='fim').map(c=>disponibilidadeDisciplinaHistoria(t,{tipo:c.tipo,competicao:c.nome,registros:registrosCopaDisciplinaHistoria(c)}))];
 if(saldos.some(s=>{const a=s.get(chave);return a&&(a.amarelos>0||a.suspensao>0);}))return {ok:false,motivo:'Atleta possui saldo disciplinar a conciliar.'};
 return {ok:true};
}


// Compra de um atleta já observado no calendário externo: preservar a
// memória original, mas só permitir a passagem se não existir estado físico
// ou disciplinar ativo a converter. Rodada externa não é data do usuário.
export function verificarEntradaMemoriaHistoria(t,atleta){
 const m=t?.temporadaPausada?.mundo,k=String(atleta?.id),mem=m?.memoria?.[k];
 if(mem==null)return {ok:true};
 const falha=motivo=>({ok:false,motivo});
 const campos=new Set(['rodada','carga','minutos','forma','lesionadoAte','amarelos','suspenso','disciplina']);
 if(!mem||typeof mem!=='object'||Array.isArray(mem)||Object.keys(mem).some(x=>!campos.has(x)))return falha('Memória externa não reconhecida.');
 if(!Number.isFinite(mem.rodada)||mem.rodada<0||!Number.isFinite(mem.carga)||mem.carga<0||mem.carga>110||!Number.isInteger(mem.minutos)||mem.minutos<0)return falha('Memória externa incompleta.');
 if(mem.forma!=null&&(!Number.isFinite(mem.forma)||Math.abs(mem.forma)>5))return falha('Forma externa inválida.');
 const saldos=[mem];
 if(mem.disciplina!=null){
  if(typeof mem.disciplina!=='object'||Array.isArray(mem.disciplina))return falha('Disciplina externa não reconhecida.');
  saldos.push(...Object.values(mem.disciplina));
 }
 for(const x of saldos){
  if(!x||typeof x!=='object'||Array.isArray(x)||(x!==mem&&Object.keys(x).some(k=>!['amarelos','suspenso'].includes(k))))return falha('Disciplina externa não reconhecida.');
  if((x.amarelos!=null&&x.amarelos!==0)||(x.suspenso!=null&&x.suspenso!==false))return falha('Atleta possui saldo disciplinar externo a conciliar.');
 }
 if(mem.lesionadoAte!=null&&(!Number.isFinite(mem.lesionadoAte)||mem.lesionadoAte<0))return falha('Histórico médico externo inválido.');
 const equipe=m.equipes?.find(e=>e.nome===atleta.clubeNome&&e.liga===atleta.liga),edicao=m.ligas?.[atleta.liga];
 if(!equipe||!edicao||!m.elencos?.[equipe.nome]?.some(p=>String(p.id)===k))return falha('Calendário de origem não verificável.');
 // Usa somente placares concluídos do próprio clube, não progresso previsto,
 // rodada futura ou média de partidas da liga.
 let ultima=-Infinity;
 try{for(const j of jogosDaEdicao(edicao,{incluirSumulas:false}))if((j.casa===equipe.nome||j.fora===equipe.nome)&&Number.isInteger(j.rodada)&&Number.isInteger(j.golsCasa)&&j.golsCasa>=0&&Number.isInteger(j.golsFora)&&j.golsFora>=0)ultima=Math.max(ultima,j.rodada);}
 catch{return falha('Partidas externas ilegíveis.');}
 if(!Number.isFinite(ultima)||ultima<mem.rodada)return falha('Última rodada externa não confirmada.');
 if((mem.lesionadoAte??-1)>=ultima)return falha('Atleta em tratamento no calendário externo.');
 if(Math.max(0,mem.carga-24*(ultima-mem.rodada))>0)return falha('Atleta possui carga física externa recente.');
 if(Object.values(m.decisoes||{}).flatMap(x=>Array.isArray(x)?x:[]).some(x=>String(x.atleta)===k&&x.tipo==='emprestimo'))return falha('Atleta vinculado a empréstimo no calendário externo.');
 return {ok:true,ultimaRodada:ultima};
}
