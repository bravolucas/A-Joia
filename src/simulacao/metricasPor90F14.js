// F14.3 — métricas individuais por 90 minutos a partir das súmulas arquivadas
// (lancesAtletas). Só contam jogos em que o atleta tem minutos registrados;
// partidas sem minutos entram apenas na cobertura, nunca na divisão.
import {indexarLances,atuacaoDoAtleta,goleirosDaFicha} from './lancesMundo.js';
import {setorJogador} from './forcaEquipe.js';

export const MINUTOS_MINIMOS_POR90=270;
const vazio=()=>({jogos:0,jogosComMinutos:0,minutos:0,gols:0,assistencias:0,amarelos:0,vermelhos:0,defesas:0,golsSofridos:0,minutosSofridos:0,notas:0,somaNotas:0,goleiro:0});
const por90=(n,min)=>min>0?Math.round(n/min*90*100)/100:null;

// Descompressão por edição guardada enquanto o arquivo for o mesmo objeto/texto:
// a ficha abre a métrica e a comparação sem ler o arquivo duas vezes. Limitado
// às últimas edições lidas para não manter o arquivo inteiro descomprimido.
const LIMITE_CACHE_FICHAS=60,cacheFichas=new WeakMap(),ordemCache=[];
function fichasDaEdicao(edicao){
 if(!edicao||typeof edicao!=='object')return [];
 const arquivo=edicao.lancesAtletas||edicao.jogos?.lancesAtletas,salvo=cacheFichas.get(edicao);
 if(salvo&&salvo.arquivo===arquivo)return salvo.fichas;
 let mapa=null;
 try{mapa=indexarLances(edicao);}catch{mapa=null;}
 const fichas=[];
 if(mapa)for(const lista of mapa.values())for(const lados of lista)for(const ficha of lados||[])if(ficha&&Array.isArray(ficha.ids))fichas.push(ficha);
 if(!salvo){ordemCache.push(edicao);if(ordemCache.length>LIMITE_CACHE_FICHAS)cacheFichas.delete(ordemCache.shift());}
 cacheFichas.set(edicao,{arquivo,fichas});
 return fichas;
}

// Índice atleta → edições em que aparece, montado uma vez por arquivo. O arquivo
// histórico é imutável (cada fechamento cria objetos novos), então o índice vale
// até a próxima virada; depois disso cada ficha lê só as edições do atleta, e não
// o arquivo inteiro (numa carreira de 9 temporadas: ~30 de 640 edições).
const indices=new WeakMap();
function edicoesDoAtleta(edicoes,alvo){
 if(!Array.isArray(edicoes))return [];
 let ind=indices.get(edicoes);
 if(!ind||ind.tamanho!==edicoes.length||ind.arquivos.some((a,i)=>a!==(edicoes[i]?.lancesAtletas||edicoes[i]?.jogos?.lancesAtletas))){
  const mapa=new Map(),arquivos=[];
  edicoes.forEach((edicao,i)=>{
   arquivos.push(edicao?.lancesAtletas||edicao?.jogos?.lancesAtletas);
   let lances=null;
   try{lances=indexarLances(edicao);}catch{lances=null;}
   if(!lances)return;
   const vistos=new Set();
   for(const lista of lances.values())for(const lados of lista)for(const ficha of lados||[])if(Array.isArray(ficha?.ids))for(const k of ficha.ids)vistos.add(String(k));
   for(const k of vistos){const l=mapa.get(k);if(l)l.push(i);else mapa.set(k,[i]);}
  });
  ind={tamanho:edicoes.length,arquivos,mapa};indices.set(edicoes,ind);
 }
 return (ind.mapa.get(alvo)||[]).map(i=>edicoes[i]);
}

/** Lê sob demanda as edições do universo; não grava nada no save. */
export function metricasPor90Atleta(c={},id,{ano=null}={}){
 const u=c?.tecnico?.universo||c?.universo||{},alvo=String(id),porAno=new Map();
 for(const edicao of edicoesDoAtleta(u.edicoes,alvo)){
  if(ano!=null&&edicao?.ano!==ano)continue;
  for(const ficha of fichasDaEdicao(edicao)){
   const a=ficha?atuacaoDoAtleta(ficha,alvo):null;
   if(!a)continue;
   const r=porAno.get(edicao.ano)||vazio();
   r.jogos++;
   if(Number.isFinite(a.minutos)&&a.minutos>0){
    r.jogosComMinutos++;r.minutos+=a.minutos;r.gols+=a.gols||0;r.assistencias+=a.assistencias||0;
    r.amarelos+=a.amarelos||0;r.vermelhos+=a.vermelhos||0;
    if(Number.isFinite(a.defesas)){r.goleiro++;r.defesas+=a.defesas;}
    if(Number.isFinite(a.golsSofridos)){r.golsSofridos+=a.golsSofridos;r.minutosSofridos+=a.minutos;}
    if(Number.isFinite(a.nota)){r.notas++;r.somaNotas+=a.nota;}
   }
   porAno.set(edicao.ano,r);
  }
 }
 const total=vazio();
 for(const r of porAno.values())for(const k of Object.keys(total))total[k]+=r[k];
 const resumo=r=>({jogos:r.jogos,jogosComMinutos:r.jogosComMinutos,minutos:r.minutos,cobertura:r.jogos?r.jogosComMinutos/r.jogos:0,
  amostraSuficiente:r.minutos>=MINUTOS_MINIMOS_POR90,
  golsPor90:por90(r.gols,r.minutos),assistenciasPor90:por90(r.assistencias,r.minutos),participacoesPor90:por90(r.gols+r.assistencias,r.minutos),
  cartoesPor90:por90(r.amarelos+r.vermelhos,r.minutos),minutosPorGol:r.gols?Math.round(r.minutos/r.gols):null,
  defesasPor90:r.goleiro?por90(r.defesas,r.minutos):null,sofridosPor90:por90(r.golsSofridos,r.minutosSofridos),
  notaMedia:r.notas?Math.round(r.somaNotas/r.notas*100)/100:null,
  totais:{gols:r.gols,assistencias:r.assistencias,amarelos:r.amarelos,vermelhos:r.vermelhos}});
 return {...resumo(total),temporadas:[...porAno.entries()].sort((a,b)=>a[0]-b[0]).map(([a,r])=>({ano:a,...resumo(r)}))};
}

// F14.3 — comparação por posição: o atleta contra os colegas do mesmo setor
// (GOL/DEF/MEI/ATA) nas mesmas edições em que ele atuou. Só minutos registrados;
// colegas sem posição conhecida no cadastro ficam fora e são contados.
export const MINUTOS_MINIMOS_COMPARACAO=900;
const ROTULOS_SETOR={GOL:'goleiros',DEF:'defensores',MEI:'meio-campistas',ATA:'atacantes'};
const mediana=v=>{const o=[...v].sort((a,b)=>a-b),m=o.length>>1;return o.length?(o.length%2?o[m]:(o[m-1]+o[m])/2):null;};
export function comparacaoPosicaoPor90(c={},id,{posicao=null}={}){
 const u=c?.tecnico?.universo||c?.universo||{},alvo=String(id);
 const cadastro=new Map();
 for(const p of Array.isArray(c?.mundo?.jogadores)?c.mundo.jogadores:[])if(p?.id!=null&&p.posicao)cadastro.set(String(p.id),p.posicao);
 const posAlvo=posicao||cadastro.get(alvo);
 if(!posAlvo)return null;
 const setor=setorJogador({posicao:posAlvo}),acum=new Map();
 for(const edicao of edicoesDoAtleta(u.edicoes,alvo)){
  const fichas=fichasDaEdicao(edicao);
  for(const f of fichas){
   const gks=new Map(goleirosDaFicha(f).map(g=>[String(g[0]),g]));
   f.ids.forEach((pid,i)=>{
    const min=f.minutos?.[i];
    if(!Number.isFinite(min)||min<=0)return;
    const k=String(pid),r=acum.get(k)||{minutos:0,gols:0,assistencias:0,defesas:0,sofridos:0,minutosSofridos:0,notas:0,somaNotas:0};
    r.minutos+=min;
    const nota=f.notas?.[i];if(Number.isFinite(nota)){r.notas++;r.somaNotas+=nota;}
    for(const g of f.gols||[]){if(g[0]===k)r.gols++;if(g[1]===k)r.assistencias++;}
    const gk=gks.get(k);
    if(gk){r.defesas+=gk[1]||0;if(Number.isFinite(gk[3])){r.sofridos+=gk[3];r.minutosSofridos+=min;}}
    acum.set(k,r);
   });
  }
 }
 const eu=acum.get(alvo);
 const chaves=[...(setor==='GOL'?[['defesasPor90','Defesas / 90',1],['sofridosPor90','Gols sofridos / 90',-1]]:[['golsPor90','Gols / 90',1],['assistenciasPor90','Assistências / 90',1],['participacoesPor90','Participações / 90',1]]),['notaMedia','Nota média',1]];
 const valores=r=>({golsPor90:por90(r.gols,r.minutos),assistenciasPor90:por90(r.assistencias,r.minutos),participacoesPor90:por90(r.gols+r.assistencias,r.minutos),
  defesasPor90:por90(r.defesas,r.minutos),sofridosPor90:r.minutosSofridos?por90(r.sofridos,r.minutosSofridos):null,notaMedia:r.notas?Math.round(r.somaNotas/r.notas*100)/100:null});
 let semPosicao=0;const pares=[];
 for(const [k,r] of acum){
  if(k===alvo||r.minutos<MINUTOS_MINIMOS_COMPARACAO)continue;
  const pos=cadastro.get(k);
  if(!pos){semPosicao++;continue;}
  if(setorJogador({posicao:pos})===setor)pares.push(valores(r));
 }
 const base={setor,rotulo:ROTULOS_SETOR[setor],pares:pares.length,semPosicao,minimoMinutos:MINUTOS_MINIMOS_COMPARACAO,minutos:eu?.minutos||0,
  amostraSuficiente:(eu?.minutos||0)>=MINUTOS_MINIMOS_POR90};
 if(!eu||!pares.length)return {...base,metricas:[]};
 const meus=valores(eu);
 return {...base,metricas:chaves.map(([chave,rotulo,sentido])=>{
  const v=meus[chave],lista=pares.map(p=>p[chave]).filter(Number.isFinite);
  if(!Number.isFinite(v)||!lista.length)return null;
  const piores=lista.filter(x=>sentido>0?x<v:x>v).length,iguais=lista.filter(x=>x===v).length;
  return {chave,rotulo,valor:v,mediana:Math.round(mediana(lista)*100)/100,amostra:lista.length,percentil:Math.round((piores+iguais/2)/lista.length*100),menorMelhor:sentido<0};
 }).filter(Boolean)};
}

// F14.3 — visão do elenco numa temporada: minutos, nota média e participações
// em gol por 90 de cada atleta, só nas edições em que o clube jogou e só no
// lado do clube em cada súmula (um atleta transferido no meio do ano não leva
// minutos do outro clube). Lê sob demanda; não grava nada no save.
const cacheElenco=new WeakMap();
export function metricasElencoTemporadaF14(c={},{clube,ano,ids=[]}={}){
 const u=c?.tecnico?.universo||c?.universo||{},edicoes=Array.isArray(u.edicoes)?u.edicoes:null;
 if(!clube||!Number.isFinite(+ano)||!edicoes)return new Map();
 const chaveCache=clube+'|'+ano,porEdicoes=cacheElenco.get(edicoes)||new Map();
 const salvo=porEdicoes.get(chaveCache);if(salvo&&salvo.tamanho===edicoes.length)return salvo.mapa;
 const alvos=new Set(ids.map(String)),acum=new Map();
 for(const edicao of edicoes){
  if(edicao?.ano!==+ano)continue;
  const nomes=edicao.jogos?.nomes;
  if(Array.isArray(nomes)&&!nomes.includes(clube))continue;
  let mapa=null;try{mapa=indexarLances(edicao);}catch{mapa=null;}
  if(!mapa)continue;
  for(const [chave,lista] of mapa){
   let casa,fora;try{[casa,fora]=JSON.parse(chave);}catch{continue;}
   const lado=casa===clube?0:fora===clube?1:-1;if(lado<0)continue;
   for(const lados of lista){
    const ficha=lados?.[lado];if(!Array.isArray(ficha?.ids))continue;
    for(const id of ficha.ids){
     if(!alvos.has(id))continue;
     const a=atuacaoDoAtleta(ficha,id),r=acum.get(id)||vazio();
     r.jogos++;
     if(Number.isFinite(a?.minutos)&&a.minutos>0){r.jogosComMinutos++;r.minutos+=a.minutos;r.gols+=a.gols||0;r.assistencias+=a.assistencias||0;}
     if(Number.isFinite(a?.nota)){r.notas++;r.somaNotas+=a.nota;}
     acum.set(id,r);
    }
   }
  }
 }
 const resultado=new Map();
 for(const [id,r] of acum)resultado.set(id,{jogos:r.jogos,minutos:r.minutos,cobertura:r.jogos?r.jogosComMinutos/r.jogos:0,
  amostraSuficiente:r.minutos>=MINUTOS_MINIMOS_POR90,participacoesPor90:por90(r.gols+r.assistencias,r.minutos),
  notaMedia:r.notas?Math.round(r.somaNotas/r.notas*100)/100:null});
 porEdicoes.set(chaveCache,{tamanho:edicoes.length,mapa:resultado});cacheElenco.set(edicoes,porEdicoes);
 return resultado;
}
