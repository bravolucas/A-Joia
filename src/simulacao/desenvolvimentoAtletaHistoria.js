// Evolução anual exclusiva do Treinador História V2. Valores de design,
// não reprodução da fórmula proprietária de outro jogo.
import {capacidadeHistoria,personalidadeAtletaHistoria} from './perfilAtletaHistoria.js';
import {normalizarPosicao} from './profundidadeElenco.js';
import {jogosLigaComRegistrosHistoria} from '../treinador/autoriaPartidaHistoria.js';
import {jogosDaCampanha,torneiosDaEdicao} from '../competicoes/jogosCampanha.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const numero=(v,padrao)=>Number.isFinite(v)?v:padrao;
const picoPos={GOL:31,ZAG:29,VOL:29,MC:29,MEI:28,ATA:28,LD:27,LE:27,PD:27,PE:27};
function sorteio(s){let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0)/4294967296;}
function lerMinutos(j,lado){
 const duracao=j.prorrogacao?120:90,ficha=j.sumula?.[lado],lances=j.lancesAtletas?.[lado];
 let pares=[];
 if(Array.isArray(lances?.ids)&&Array.isArray(lances.minutos)&&lances.ids.length===lances.minutos.length&&lances.minutos.every(Number.isFinite)){
  pares=lances.ids.map((id,i)=>[id,lances.minutos[i]]);
 }else if(Array.isArray(ficha?.minutos)&&ficha.minutos.length%2===0){
  for(let i=0;i<ficha.minutos.length;i+=2)pares.push([ficha.minutos[i],ficha.minutos[i+1]]);
 }else return null;
 const mapa=new Map();let total=0;
 for(const [id,m] of pares){const k=String(id);if(id==null||mapa.has(k)||!Number.isInteger(m)||m<0||m>duracao)return null;mapa.set(k,m);total+=m;}
 if(total<7*duracao||total>11*duracao)return null;
 return {mapa,duracao};
}
// Denominador inclui partidas sem ficha. Não inferir 90 minutos de um gol,
// uma nota ou escalação reconstruída. A ausência de dados é neutra.
export function participacaoDesenvolvimentoHistoria(card,atletas=[]){
 const clubes=new Set(atletas.filter(p=>!p.aposentado&&p.clubeNome).map(p=>p.clubeNome)),porClube=new Map(),vistos=new Set();
 const ligas=Object.entries(card?.classificacoesMundo||{}).map(([id,t])=>[id,id===card.liga?jogosLigaComRegistrosHistoria(t.jogos,card.confrontos):t.jogos||[]]);
 const copas=torneiosDaEdicao(card||{}).filter(t=>!['copinha','selecao','mundial-selecoes'].includes(t.tipo)).map(t=>[t.nome,jogosDaCampanha(t)]);
 for(const [comp,jogos] of [...ligas,...copas])for(const j of jogos){
  if(!Number.isFinite(j.golsCasa)||!Number.isFinite(j.golsFora))continue;
  if(j.partidaId&&vistos.has(String(j.partidaId)))continue;if(j.partidaId)vistos.add(String(j.partidaId));
  for(const [lado,nome] of [[0,j.casa],[1,j.fora]]){
   if(!clubes.has(nome))continue;
   if(!porClube.has(nome))porClube.set(nome,{possiveis:0,observados:0,minutos:new Map(),jogos:0,fichas:0});
   const r=porClube.get(nome),f=lerMinutos(j,lado);r.possiveis+=j.prorrogacao?120:90;r.jogos++;
   if(!f)continue;r.observados+=f.duracao;r.fichas++;for(const [id,m] of f.mapa)r.minutos.set(id,(r.minutos.get(id)||0)+m);
  }
 }
 return porClube;
}
export function usoDesenvolvimentoHistoria(p,registro){
 if(!registro?.possiveis)return {utilizacao:.5,cobertura:0,minutos:null};
 const minutos=registro.minutos.get(String(p.id))||0;
 // Reforço intermediário não tem denominador confiável antes da chegada.
 // Até calcular oportunidades pós-inscrição, usar referência neutra.
 if(p.chegadaIntermediariaHistoria)return {utilizacao:.5,cobertura:0,minutos};
 const cobertura=clamp(registro.observados/registro.possiveis,0,1);
 return {utilizacao:clamp((minutos+(registro.possiveis-registro.observados)*.5)/registro.possiveis,0,1),cobertura,minutos:registro.fichas?minutos:null};
}
export function evolucaoIndividualHistoria(p,{ano,seed='mundo',utilizacao=.5,estrutura=55,treino=0,variacao=0}={}){
 const cap=capacidadeHistoria(p);if(!cap)return p.ovr;
 const atual=cap.atual,idade=numero(p.idade,25),pos=normalizarPosicao(p.posicao);
 const basePico=picoPos[pos]??28,pico=clamp(Math.round((numero(p.picoIdade,basePico)+basePico)/2),basePico-2,basePico+2);
 const uso=clamp(numero(utilizacao,.5),0,1),qualidade=clamp(numero(estrutura,55),0,100),t=clamp(numero(treino,0),0,1);
 const {profissionalismo,determinacao}=personalidadeAtletaHistoria(p);
 const mental=.7+.4*(profissionalismo*.65+determinacao*.35)/100;
 const r=sorteio(seed+'|'+ano+'|'+String(p.id)+'|evolucao-historia');
 if(idade>pico){
  const fator=pos==='GOL'?.55:['LD','LE','PD','PE'].includes(pos)?1.18:.9;
  const perda=Math.min(7,Math.max(0,(-Math.min(0,numero(variacao,0))*.45+Math.max(0,idade-pico-1)*.55+(.5-uso)*.8)*fator*(1.12-.25*profissionalismo/100)-t*.3));
  const queda=Math.floor(perda)+(r<perda%1?1:0);
  return Math.max(Math.min(atual,35),atual-queda);
 }
 if(cap.potencial===null||!cap.lacuna)return atual;
 const taxa=(idade<=20?.25:idade<=23?.19:idade<=26?.12:.06)*(.25+.75*uso)*mental*(.7+qualidade/200)*(1+.18*t);
 const bruto=Math.min(cap.lacuna,idade<=20?6:idade<=23?4:idade<=26?3:2,cap.lacuna*taxa);
 const ganho=Math.floor(bruto)+(r<bruto%1?1:0);
 return Math.min(cap.potencial,atual+ganho);
}


// F2.1: perfis simulados e estáveis por identidade, sem dado biográfico
// inventado. Não consome o gerador de partidas ou de mercado.
export function perfilDesenvolvimentoF2(p){
 const r=sorteio(String(p?.mundoId??p?.id??'')+'|perfil-desenvolvimento-f2');
 return r<.20?'precoce':r<.80?'regular':'tardio';
}
function fatorPerfilF2(perfil,idade){
 if(perfil==='precoce')return idade<=20?1.22:idade<=23?1.05:.78;
 if(perfil==='tardio')return idade<=20?.78:idade<=23?1.10:1.25;
 return 1;
}
// Motor fracionário puro. Os 12 passos são uma projeção anual com contexto
// constante; não representam doze meses de estatísticas realmente observadas.
// Limite anual de crescimento e potencial continuam canônicos.
export function progressoDesenvolvimentoF2(p,{utilizacao=.5,estrutura=55,treino=0,meses=12}={}){
 const cap=capacidadeHistoria(p);
 if(!cap)return null;
 const idade=numero(p.idade,25),pos=normalizarPosicao(p.posicao),basePico=picoPos[pos]??28;
 const pico=clamp(Math.round((numero(p.picoIdade,basePico)+basePico)/2),basePico-2,basePico+2);
 const perfil=perfilDesenvolvimentoF2(p),n=clamp(Math.trunc(numero(meses,12)),0,12);
 const limite=idade<=20?6:idade<=23?4:idade<=26?3:2;
 let valor=cap.atual;
 if(idade>pico||!cap.lacuna)return {perfil,atual:valor,ganho:0,meses:n};
 const uso=clamp(numero(utilizacao,.5),0,1),q=clamp(numero(estrutura,55),0,100),t=clamp(numero(treino,0),0,1);
 const {profissionalismo,determinacao}=personalidadeAtletaHistoria(p);
 const mental=.7+.4*(profissionalismo*.65+determinacao*.35)/100;
 const taxa=clamp((idade<=20?.25:idade<=23?.19:idade<=26?.12:.06)*(.25+.75*uso)*mental*(.7+q/200)*(1+.18*t)*fatorPerfilF2(perfil,idade),0,.95);
 const mensal=1-Math.pow(1-taxa,1/12);
 const teto=Math.min(cap.potencial,cap.atual+limite);
 for(let i=0;i<n;i++)valor=Math.min(teto,valor+(cap.potencial-valor)*mensal);
 return {perfil,atual:valor,ganho:valor-cap.atual,meses:n};
}
// Adaptador anual História V2: conserva a regra de declínio até o bloco F2.6.
// Um único arredondamento por ano, com a mesma semente de evolução existente.
export function evolucaoProgressivaHistoria(p,ctx={}){
 const cap=capacidadeHistoria(p);if(!cap)return p.ovr;
 const idade=numero(p.idade,25),basePico=picoPos[normalizarPosicao(p.posicao)]??28;
 const pico=clamp(Math.round((numero(p.picoIdade,basePico)+basePico)/2),basePico-2,basePico+2);
 if(idade>pico)return evolucaoIndividualHistoria(p,ctx);
 if(!cap.lacuna)return cap.atual;
 const {ganho}=progressoDesenvolvimentoF2(p,{...ctx,meses:12});
 const r=sorteio((ctx.seed??'mundo')+'|'+ctx.ano+'|'+String(p.id)+'|evolucao-historia');
 return Math.min(cap.potencial,cap.atual+Math.floor(ganho)+(r<ganho%1?1:0));
}
