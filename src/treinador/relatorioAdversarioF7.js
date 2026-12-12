// F7.6 — relatório do adversário antes do jogo de liga (História V2). Só lê o
// que a temporada já registrou: tabela, jogos da liga (entre outros clubes e
// contra o usuário) e autores de gols das súmulas arquivadas. Não simula nada,
// não grava nada e não estima o que não foi registrado.
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.temporadaPausada?.tipo==='calendario';
const finito=n=>Number.isFinite(n);
export const JOGOS_FORMA_F7=5;
export function relatorioAdversarioF7(c,adversario){
 const t=c?.tecnico;
 if(!habilitado(t)||!adversario||adversario===t.clube)return null;
 const p=t.temporadaPausada;
 const linha=(p.classificacao||[]).find(x=>x?.nome===adversario)||null;
 const jogos=[];
 for(const j of p.partidasLiga||[]){
  if(!j||!finito(j.golsCasa)||!finito(j.golsFora)||(j.casa!==adversario&&j.fora!==adversario))continue;
  if(j.casa===t.clube||j.fora===t.clube)continue; // o jogo contra o usuário vem dos confrontos
  jogos.push({rodada:j.rodada,casa:j.casa,fora:j.fora,golsCasa:j.golsCasa,golsFora:j.golsFora,lances:j.lancesAtletas||null});
 }
 for(const x of p.confrontos||[]){
  const r=x?.registroPartida;
  if(x?.nome!==adversario||!r||!finito(r.golsCasa)||!finito(r.golsFora))continue;
  jogos.push({rodada:x.rodada,casa:r.casa,fora:r.fora,golsCasa:r.golsCasa,golsFora:r.golsFora,lances:null,contraVoce:true});
 }
 jogos.sort((a,b)=>(a.rodada??0)-(b.rodada??0));
 const visao=j=>{const casa=j.casa===adversario,pro=casa?j.golsCasa:j.golsFora,contra=casa?j.golsFora:j.golsCasa;
  return {rodada:j.rodada,rival:casa?j.fora:j.casa,mandante:casa,golsPro:pro,golsContra:contra,resultado:pro>contra?'V':pro<contra?'D':'E',...(j.contraVoce?{contraVoce:true}:{})};};
 const todos=jogos.map(visao);
 const resumo=lista=>({jogos:lista.length,vitorias:lista.filter(x=>x.resultado==='V').length,empates:lista.filter(x=>x.resultado==='E').length,derrotas:lista.filter(x=>x.resultado==='D').length,
  golsPro:lista.reduce((s,x)=>s+x.golsPro,0),golsContra:lista.reduce((s,x)=>s+x.golsContra,0)});
 // Artilharia: só jogos com autores registrados (entre outros clubes).
 const nomes=new Map((Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:[]).filter(j=>j?.id!=null).map(j=>[String(j.id),j.nome]));
 const gols=new Map();let comAutores=0;
 for(const j of jogos){
  const lado=Array.isArray(j.lances)?j.lances[j.casa===adversario?0:1]:null;
  if(!lado||!Array.isArray(lado.gols))continue;
  comAutores++;
  for(const g of lado.gols){const k=String(g?.[0]??'');if(k)gols.set(k,(gols.get(k)||0)+1);}
 }
 const artilheiros=[...gols].map(([id,n])=>({id,nome:nomes.get(id)||null,gols:n})).filter(x=>x.nome)
  .sort((a,b)=>b.gols-a.gols||a.nome.localeCompare(b.nome)).slice(0,3);
 return {versao:1,adversario,ano:t.ano,
  tabela:linha?{posicao:linha.posicao??null,pontos:linha.pontos??null,jogos:linha.jogos??null,golsPro:linha.golsPro??null,golsContra:linha.golsContra??null}:null,
  forma:todos.slice(-JOGOS_FORMA_F7).reverse(),geral:resumo(todos),
  mandante:resumo(todos.filter(x=>x.mandante)),visitante:resumo(todos.filter(x=>!x.mandante)),
  artilheiros,jogosComAutores:comAutores,decisao:false};
}
