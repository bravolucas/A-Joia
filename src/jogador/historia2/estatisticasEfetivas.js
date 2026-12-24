// H6/H14: fechamento estrito de estatísticas de clube por fichas.
// Não reconstrói minutos ausentes, não altera campanhas nem títulos.
import {partidasOficiaisCopaH6} from './coberturaCopas.js';
import {arquivoPlayoffH6,NOME_PLAYOFF_H6} from './playoffsH6.js';
import {resumirNotasH6,ORIGEM_NOTA_H6} from './notaPartida.js';
const arr=x=>Array.isArray(x)?x:[];
const int=x=>Number.isSafeInteger(x)&&x>=0;
const txt=x=>typeof x==='string'&&x.trim();
const tiposClube=new Set(['copa','estadual','continental','mundial']);
const chave=(ano,liga,r)=>JSON.stringify([ano,'liga','liga|'+liga+'|'+r.rodada]);
const duracaoOficial=p=>p?.prorrogacao===true||p?.prorrogacao&&typeof p.prorrogacao==='object'?120:90;
const assinatura=(p,duracao)=>JSON.stringify([p.casa,p.fora,p.golsCasa,p.golsFora,duracao]);
function fichaValida(p,clube){
 const f=p?.ficha,pro=p?.casa===clube?p.golsCasa:p?.golsFora;
 return !!f&&typeof f.jogou==='boolean'&&[90,120].includes(p.duracao)&&[p.golsCasa,p.golsFora,f.minutos,f.gols,f.assistencias].every(int)&&f.minutos<=p.duracao&&f.gols+f.assistencias<=pro&&(f.jogou?f.minutos>0:f.minutos===0&&f.gols===0&&f.assistencias===0);
}
function linha(nome,ps,clube,pos){
 const fs=ps.map(p=>p.ficha),jogos=fs.filter(f=>f.jogou).length;
 return {nome,clube,jogos,gols:fs.reduce((s,f)=>s+f.gols,0),assist:fs.reduce((s,f)=>s+f.assistencias,0),minutos:fs.reduce((s,f)=>s+f.minutos,0),partidas:ps.length,
  ...(pos==='GOL'?{cleanSheets:ps.filter(p=>p.ficha.jogou&&p.ficha.minutos===p.duracao&&(p.casa===clube?p.golsFora:p.golsCasa)===0).length}:{}),
  origem:'fichas-h6'};
}
export function conciliarEstatisticasClubeH6(card){
 const h=card?.livroH6,l=card?.ligaPropria,problemas=[],linhas=[];
 const falha=motivo=>({versao:1,aplicavel:false,problemas:[motivo],linhas:[]});
 if(h?.versao!==1||h.ano!==card.ano||h.clube!==card.clube||h.conflito||!Array.isArray(h.partidas))return falha('livro-ausente-ou-conflitante');
 if(!l?.concluida||!Array.isArray(l.rodadas)||!l.rodadas.length||l.indice!==l.rodadas.length||!txt(l.liga))return falha('liga-incompleta');
 if(card.calendarioCopas||card.playoffSerieBPendente)return falha('calendario-aberto');
 const playoff=arquivoPlayoffH6(card);
 if(!playoff.valido)return falha('playoff-sem-fichas-integradas');
 // H8: partidas do clube de origem (trechoH8) são conciliadas à parte, abaixo.
 const atuais=h.partidas.filter(p=>p?.trechoH8==null),trechos=arr(card.trechosH8);
 if(h.partidas.some(p=>p?.trechoH8!=null&&!trechos[p.trechoH8]))return falha('trecho-h8-sem-registro');
 const ids=new Map();
 for(const p of h.partidas){
  if(!p||!txt(p.id)||ids.has(p.id))return falha('registro-duplicado-ou-invalido');
  ids.set(p.id,p);
 }
 const arquivoLiga=card.classificacoesMundo?.[l.liga]?.jogos;
 if(!Array.isArray(arquivoLiga))return falha('arquivo-liga-ausente');
 // Chegada no meio da edição: só as rodadas disputadas depois da transferência.
 const rodadasTrecho=l.trechoH8?new Set(l.rodadas.map(r=>r.rodada)):null;
 const oficiaisLiga=arquivoLiga.filter(j=>(j?.casa===card.clube||j?.fora===card.clube)&&(!rodadasTrecho||rodadasTrecho.has(j.rodada)));
 if(oficiaisLiga.length!==l.rodadas.length||new Set(oficiaisLiga.map(j=>j.rodada)).size!==oficiaisLiga.length)return falha('arquivo-liga-incompleto');
 const oficiaisPorRodada=new Map(oficiaisLiga.map(j=>[j.rodada,j]));
 const usados=new Set(),liga=[];
 for(const r of l.rodadas){
  const p=ids.get(chave(card.ano,l.liga,r)),oficial=oficiaisPorRodada.get(r.rodada);
  if(!oficial||!p||assinatura(oficial,duracaoOficial(oficial))!==assinatura(p,p.duracao)||usados.has(p.id)||p.competicao!=='liga'||p.data!==r.data||p.casa!==(r.casa?card.clube:r.adversario)||p.fora!==(r.casa?r.adversario:card.clube)||!fichaValida(p,card.clube)){problemas.push('liga-sem-ficha:'+r.rodada);continue;}
  usados.add(p.id);liga.push(p);
 }
 if(liga.length===l.rodadas.length)linhas.push(linha(card.ligaNome||'Liga nacional',liga,card.clube,card.posicao));
 if(playoff.partidas.length){
  const ps=atuais.filter(p=>p.competicao===NOME_PLAYOFF_H6);
  const pares=[];
  for(const j of playoff.partidas){
   const candidatos=ps.filter(p=>!usados.has(p.id)&&assinatura(p,p.duracao)===assinatura(j,90)&&Number.isFinite(p.data)&&fichaValida(p,card.clube));
   if(candidatos.length!==1){problemas.push('playoff-sem-ficha:'+j.fase);continue;}
   const p=candidatos[0];usados.add(p.id);pares.push(p);
  }
  if(pares.length===2&&pares[0].data<pares[1].data)linhas.push(linha(NOME_PLAYOFF_H6,pares,card.clube,card.posicao));
  else problemas.push('playoff-incompleto-ou-ordem-invalida');
 }
 const nomes=new Set();
 for(const t of arr(card.torneios)){
  if(t?.selecao||['copaMundo','continentalSelecao'].includes(t?.tipo)||t?.trechoH8!=null)continue;
  if(!tiposClube.has(t?.tipo)){problemas.push('tipo-torneio-nao-coberto');continue;}
  if(t.ano!==card.ano||!txt(t.nome)||nomes.has(t.nome)){problemas.push('copa-invalida-ou-duplicada');continue;}
  nomes.add(t.nome);
  const oficial=partidasOficiaisCopaH6(t,card.clube);
  if(!oficial||oficial.invalidas){problemas.push('arquivo-copa-invalido:'+t.nome);continue;}
  if(!oficial.partidas.length){problemas.push('copa-sem-arquivo:'+t.nome);continue;}
  const ps=atuais.filter(p=>p.competicao===t.nome),mapa=new Map();
  for(const p of ps){const k=assinatura(p,p.duracao);if(!mapa.has(k))mapa.set(k,[]);mapa.get(k).push(p);}
  const pares=[];
  for(const j of oficial.partidas){const p=mapa.get(assinatura(j,duracaoOficial(j)))?.shift();if(!p||usados.has(p.id)||!fichaValida(p,card.clube)){problemas.push('copa-sem-ficha:'+t.nome);continue;}usados.add(p.id);pares.push(p);}
  if(pares.length===oficial.partidas.length)linhas.push(linha(t.nome,pares,card.clube,card.posicao));
 }
 // Trechos anteriores (H8): liga conferida contra o arquivo oficial da liga de
 // origem; copas pelas próprias fichas, que só existem para partidas disputadas.
 trechos.forEach((t,i)=>{
  const ps=h.partidas.filter(p=>p?.trechoH8===i),arquivo=card.classificacoesMundo?.[t?.ligaId]?.jogos;
  if(!txt(t?.clube)||!txt(t?.ligaId)||!Array.isArray(arquivo)){problemas.push('trecho-h8-invalido:'+i);return;}
  const porRodada=new Map(arquivo.filter(j=>j?.casa===t.clube||j?.fora===t.clube).map(j=>[j.rodada,j]));
  const grupos=new Map();
  for(const p of ps){
   if(!fichaValida(p,t.clube)){problemas.push('trecho-h8-ficha-invalida:'+i);continue;}
   if(p.competicao==='liga'){const r=Number(String(p.id).match(/\|(\d+)"\]$/)?.[1]),oficial=porRodada.get(r);if(!oficial||assinatura(oficial,duracaoOficial(oficial))!==assinatura(p,p.duracao)){problemas.push('trecho-h8-liga-sem-arquivo:'+i);continue;}}
   usados.add(p.id);
   const nome=p.competicao==='liga'?(t.ligaNome||'Liga nacional'):p.competicao;
   if(!grupos.has(nome))grupos.set(nome,[]);grupos.get(nome).push(p);
  }
  for(const [nome,lista] of grupos)linhas.unshift(linha(nome,lista,t.clube,card.posicao));
 });
 if(h.partidas.some(p=>!usados.has(p.id)))problemas.push('registro-nao-conciliado');
 // Não inferir que a lista de torneios é completa se a edição anuncia copa
 // disputada, mas não há o respectivo arquivo oficial.
 for(const [nome,t] of [['estadual',card.estadual],['copa',card.copaNac],['continental',card.continental]]){
  if(t&&(t.disputado===true||t.fase||t.faseNome)&&!arr(card.torneios).some(x=>x.tipo===nome&&nomes.has(x.nome)))problemas.push('arquivo-esperado-ausente:'+nome);
 }
 const totais=Object.fromEntries(['jogos','gols','assist','minutos',...(card.posicao==='GOL'?['cleanSheets']:[])].map(k=>[k,linhas.reduce((s,t)=>s+t[k],0)]));
 return {versao:1,aplicavel:problemas.length===0,problemas:[...new Set(problemas)],linhas,totais,partidas:h.partidas.length,escopo:'clubes; fichas H6 conciliadas com liga e arquivos de copas'};
}
export function aplicarEstatisticasH6(c,card){
 const v=c?.historia2;
 if(v?.versao!==1||v.ativo!==true||v.motorLiga!==1||v.motorEstatisticas!==1||c.tecnico||c.aposentado||card?.livroH6?.atletaId!==c.museuId||card.ano!==c.ano||Object.hasOwn(card,'conciliacaoEstatisticasH6'))return card;
 const a=conciliarEstatisticasClubeH6(card);
 const avaliacao=v.motorNotas===1&&card.livroH6.perfilProducao?.avaliacao===1?resumirNotasH6(card.livroH6.partidas):null;
 const notaAplicada=a.aplicavel&&avaliacao?.completa===true&&avaliacao.avaliadas>0;
 const registro={...a,aplicado:a.aplicavel,...(avaliacao?{avaliacao,notaAplicada}:{}),legado:{jogos:card.jogos,gols:card.gols,assist:card.assist,nota:card.nota}};
 if(!a.aplicavel)return {...card,conciliacaoEstatisticasH6:registro};
 // Nota e defesas continuam legadas: H6 não observa todos os lances.
 const defesasDecisivas=c.posicao==='GOL'||card.posicao==='GOL'?{defesasDecisivas:arr(card.momentos).filter(m=>m?.acertou&&(m.mini==='defesa'||m.decisaoJogo?.acao==='defender')).length}:{};
 return {...card,...a.totais,...defesasDecisivas,porCompeticao:a.linhas,conciliacaoEstatisticasH6:registro,...(notaAplicada?{nota:avaliacao.media,origemNota:ORIGEM_NOTA_H6}:{origemNota:'simulacao-temporada'})};
}
