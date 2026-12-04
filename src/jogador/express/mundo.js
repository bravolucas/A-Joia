// Mundo leve e persistente: força de catálogo é a âncora, não uma constante.
import {rngExpress} from './motorAnual.js';
const limite=(v,a,b)=>Math.max(a,Math.min(b,v));
export function forcaClubeExpress(estado,clube){
 const v=estado?.forcasClubes?.[clube.nome];
 return Number.isFinite(v)?limite(v,10,99):clube.forca;
}
export function evoluirClubesExpress({clubes,base,torneios,campeoes,divisoes,semente}){
 const originais=new Map(),titulos=new Map();
 for(const c of base)if(!originais.has(c.nome))originais.set(c.nome,c.forca);
 const esperados=new Map(),linhas=new Map();
 for(const t of Object.values(torneios)){
  const tabela=t.classificacao||[];
  for(const l of tabela)linhas.set(l.nome,l);
  [...tabela].sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome)).forEach((l,i)=>esperados.set(l.nome,i+1));
 }
 for(const t of campeoes){titulos.set(t.clube,(titulos.get(t.clube)||0)+(t.tipo==='continental'?1.1:t.tipo==='liga'?.65:.35));}
 const out={};
 for(const c of clubes){
  const inicial=originais.get(c.nome)??c.forca;
  const tabela=torneios[c.liga]?.classificacao||[],linha=linhas.get(c.nome);
  const esperado=esperados.get(c.nome)||0;
  const surpresa=linha&&esperado?limite((esperado-linha.posicao)/Math.max(4,tabela.length-1)*3,-1.4,1.4):0;
  const rng=rngExpress(semente+'|forca-clube|'+c.nome),ruido=(rng()+rng()-1)*2.8;
  const mudou=divisoes[c.nome]&&divisoes[c.nome]!==c.liga;
  const movimento=mudou?(linha&&linha.posicao<=Math.ceil(tabela.length/3)?.55:-.8):0;
  const delta=limite((inicial-c.forca)*.12+surpresa+(titulos.get(c.nome)||0)*.55+ruido+movimento,-3,3);
  out[c.nome]=Math.round(limite(c.forca+delta,Math.max(10,inicial-13),Math.min(99,inicial+13))*10)/10;
 }
 return out;
}
// Reconhecimento local baseado apenas em temporadas efetivamente disputadas pelo atleta.
export function legadoClubesExpress(temporadas=[]){
 const out={};
 for(const c of temporadas){
  if(!c.clube)continue;
  const p=out[c.clube]??={temporadas:0,jogos:0,gols:0,assist:0,titulos:0,pontos:0};
  const stats=(c.porCompeticao||[]).filter(x=>x.nome!==c.selecao?.nome);
  const jogos=Array.isArray(c.porCompeticao)?stats.reduce((s,x)=>s+(x.jogos||0),0):c.jogos||0;
  const gols=Array.isArray(c.porCompeticao)?stats.reduce((s,x)=>s+(x.gols||0),0):c.gols||0;
  const assist=Array.isArray(c.porCompeticao)?stats.reduce((s,x)=>s+(x.assist||0),0):c.assist||0;
  const titulos=(c.titulos||[]).filter(t=>t.tipo!=='selecao');
  p.temporadas+=Number(jogos>0);p.jogos+=jogos;p.gols+=gols;p.assist+=assist;p.titulos+=titulos.length;
  p.pontos+=jogos>0?Math.min(12,jogos*.24)+Math.min(5,gols*.13+assist*.15)+Math.max(0,(c.nota??6.5)-6.5)*3+titulos.reduce((s,t)=>s+(t.tipo==='continental'?9:t.tipo==='liga'?6:4),0):0;
 }
 for(const p of Object.values(out)){
  p.pontos=Math.round(p.pontos);
  p.status=p.temporadas>=6&&p.jogos>=180&&p.pontos>=95?'Ídolo':p.temporadas>=3&&p.jogos>=75&&p.pontos>=40?'Querido pela torcida':p.jogos>=20?'Reconhecido':'Em afirmação';
 }
 return out;
}
