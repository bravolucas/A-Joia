// H6: candidato independente para calibracao e aplicacao opt-in.
import {periodosPlacar} from '../../comum/periodosPartida.js';
import {intervaloCopaH6} from './prorrogacaoH6.js';
const pesos={ATA:[.36,.14],SA:[.30,.20],PE:[.24,.24],PD:[.24,.24],ME:[.18,.22],MD:[.18,.22],MEI:[.20,.30],MC:[.10,.20],VOL:[.06,.10],ZAG:[.05,.03],LD:[.04,.12],LE:[.04,.12],ALE:[.04,.12],ALD:[.04,.12],GOL:[0,.01]};
const valido=x=>Number.isFinite(x)&&x>=1&&x<=99;
const inteiro=x=>Number.isSafeInteger(x)&&x>=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function perfilProducaoH6(c,card){
 const v=c?.historia2;
 if(v?.versao!==1||v.ativo!==true||v.motorLiga!==1||v.motorEstatisticas!==1||v.motorProducao!==1||c.tecnico||c.aposentado||typeof c.museuId!=='string'||!c.museuId||card?.ano!==c.ano||!Object.hasOwn(pesos,c.posicao)||!['finalizacao','passe','drible'].every(a=>valido(c.attrs?.[a])))return null;
 return {versao:1,...(v.motorProducaoAtiva===1?{modo:'ativo',...(v.motorNotas===1?{avaliacao:1,reguaNota:1}:{}),...(v.motorCopasAutomaticas===1?{copasAutomaticas:1}:{}),...(v.motorPlayoffs===1?{playoffs:1}:{}),...(v.motorProrrogacao===1?{prorrogacao:1}:{}),...(v.motorPosicional===1&&valido(c.attrs.defesa)?{posicional:1,defesa:c.attrs.defesa}:{})}:{}),atletaId:c.museuId,ano:c.ano,clube:card.clube,posicao:c.posicao,finalizacao:c.attrs.finalizacao,passe:c.attrs.passe,drible:c.attrs.drible};
}
function aleatorio(chave){
 let h=2166136261;for(const x of chave)h=Math.imul(h^x.charCodeAt(0),16777619);
 return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};
}
export function simularProducaoH6(perfil,p,{forma=null,periodo=false}={}){
 const f=p?.ficha;
 if(perfil?.versao!==1||!Object.hasOwn(pesos,perfil.posicao)||!['finalizacao','passe','drible'].every(a=>valido(perfil[a]))||typeof p?.id!=='string'||![p.casa,p.fora].includes(perfil.clube)||p.casa===p.fora||!f||typeof f.jogou!=='boolean'||!([90,120].includes(p.duracao)||periodo&&p.duracao===30)||!inteiro(f.minutos)||f.minutos>p.duracao||f.jogou!==(f.minutos>0)||!inteiro(p.golsCasa)||!inteiro(p.golsFora))return null;
 const gp=p.casa===perfil.clube?p.golsCasa:p.golsFora;
 const [pg0,pa0]=pesos[perfil.posicao],fracao=f.minutos/p.duracao;
 const fator=Number.isFinite(forma)?clamp(1+(forma-.35)*.08,.9,1.12):1;
 const pg=clamp(pg0*(.5+perfil.finalizacao/100)*fracao*fator,0,.65);
 const pa=clamp(pa0*(.5+(perfil.passe*.75+perfil.drible*.25)/100)*fracao*fator,0,.65-pg);
 const rng=aleatorio(JSON.stringify([perfil.atletaId,perfil.ano,p.id,'producao-h6-v1']));
 let gols=0,assistencias=0;
 for(let i=0;i<gp;i++){const x=rng();if(x<pg)gols++;else if(x<pg+pa)assistencias++;}
 return {gols,assistencias,versao:1};
}
export function resumirProducaoH6(livro){
 const p=livro?.perfilProducao;
 if(p?.versao!==1||p.atletaId!==livro.atletaId||p.ano!==livro.ano||p.clube!==livro.clube||livro.conflito||!Array.isArray(livro.partidas))return null;
 const ids=new Set();let fichas=0,gols=0,assistencias=0,golsObservados=0,assistenciasObservadas=0;
 for(const j of livro.partidas){if(!j||ids.has(j.id))return null;ids.add(j.id);const a=simularProducaoH6(p,j);if(!a)continue;
  if(!inteiro(j.ficha.gols)||!inteiro(j.ficha.assistencias))return null;
  fichas++;gols+=a.gols;assistencias+=a.assistencias;golsObservados+=j.ficha.gols;assistenciasObservadas+=j.ficha.assistencias;
 }
 return {versao:1,partidas:livro.partidas.length,fichas,gols,assistencias,golsObservados,assistenciasObservadas,escopo:'comparacao experimental; somente fichas conhecidas; nao altera totais oficiais'};
}

// A chave da partida vem do mesmo motor que produz os lances. Nenhuma
// leitura do orçamento anual ou dos gols/assistências já contabilizados.
export function producaoAtivaH6(card,jogo,usuario,chave,minutos,contexto=null,participacao=null){
 const h=card?.livroH6,p=h?.perfilProducao;
 if(p?.modo!=='ativo'||h.versao!==1||h.conflito||p.atletaId!==h.atletaId||p.ano!==h.ano||p.ano!==card.ano||p.clube!==h.clube||p.clube!==card.clube||p.clube!==usuario||p.posicao!==card.posicao||typeof chave!=='string'||!chave||jogo?.agregado===true)return null;
 const duracao=jogo?.prorrogacao===true||jogo?.prorrogacao&&typeof jogo.prorrogacao==='object'?120:90;
 const a=contexto?.evolucao?.atributos;
 const efetivo=a&&['finalizacao','passe','drible'].every(k=>valido(a[k]))?{...p,finalizacao:a.finalizacao,passe:a.passe,drible:a.drible}:p;
 const periodos=p.prorrogacao===1&&participacao?periodosPlacar(jogo):null;
 if(periodos){
  const intervalo=intervaloCopaH6(participacao,120);
  if(!intervalo||participacao.minutos!==minutos)return null;
  let gols=0,assistencias=0;const eventos=[];
  for(const fase of periodos){
   const inicio=Math.max(fase.inicio,intervalo.inicio),fim=Math.min(fase.fim,intervalo.fim);
   const m=Math.max(0,fim-inicio+1),id=JSON.stringify([p.ano,p.clube,chave,'periodo',fase.inicio]);
   const resultado=simularProducaoH6(efetivo,{...jogo,...fase,id,duracao:fase.fim-fase.inicio+1,ficha:{jogou:m>0,minutos:m}},{forma:contexto?.producao,periodo:true});
   if(!resultado)return null;
   gols+=resultado.gols;assistencias+=resultado.assistencias;
   const rng=aleatorio(id+'|minutos-h6');
   for(const [tipo,n] of [['gol',resultado.gols],['assistencia',resultado.assistencias]])for(let i=0;i<n;i++)eventos.push({tipo,minuto:inicio+Math.floor(rng()*m)});
  }
  eventos.sort((a,b)=>a.minuto-b.minuto);
  return {gols,assistencias,versao:1,eventos,periodosH6:true};
 }
 return simularProducaoH6(efetivo,{...jogo,id:JSON.stringify([p.ano,p.clube,chave]),duracao,ficha:{jogou:minutos>0,minutos}},{forma:contexto?.producao});
}
