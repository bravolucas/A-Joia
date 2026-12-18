// F6.3: meta de desempenho combinada com o atleta (Treinador História V2).
// Medida apenas com súmulas já registradas: nenhuma simulação extra por rodada.
// Não garante titularidade, não altera moral, OVR ou contrato automaticamente.
export const JOGOS_META_F6=6;
export const TIPOS_META_F6=Object.freeze({
 'participacao-gols':{nome:'Participação em gols',descricao:'Gols + assistências nas próximas 6 partidas elegíveis em que entrar em campo',metas:[1,2,3,4]},
 'jogos-sem-sofrer':{nome:'Jogos sem sofrer gol',descricao:'Partidas sem sofrer gol, como goleiro em campo por 90 minutos, nas próximas 6 elegíveis',metas:[1,2,3]},
});
const goleiro=p=>String(p||'').toUpperCase()==='GOL';
export function tiposMetaF6(posicao){return Object.keys(TIPOS_META_F6).filter(k=>k==='jogos-sem-sofrer'?goleiro(posicao):!goleiro(posicao));}
export function criarMetaDesempenhoF6(tipo,alvo,posicao){
 const def=TIPOS_META_F6[tipo];
 if(!def||!tiposMetaF6(posicao).includes(tipo)||!def.metas.includes(alvo))return null;
 return {versao:1,tipo,alvo,jogos:0,realizado:0,partidas:[],status:'em-andamento'};
}
// Uma partida só conta se o atleta jogou (minutos > 0). Partida repetida é ignorada.
export function registrarMetaDesempenhoF6(m,{partidaId,minutos,gols=0,assist=0,golsSofridos=null,duracao=90}={}){
 if(m?.versao!==1||m.status!=='em-andamento'||!TIPOS_META_F6[m.tipo]||!Array.isArray(m.partidas)||!Number.isInteger(m.jogos)||m.jogos>=JOGOS_META_F6)return m;
 if(!partidaId||m.partidas.includes(partidaId)||!Number.isFinite(minutos)||minutos<=0)return m;
 let ganho=0;
 if(m.tipo==='participacao-gols'){
  if(![gols,assist].every(x=>Number.isInteger(x)&&x>=0))return m;
  ganho=gols+assist;
 }else{
  if(!Number.isInteger(golsSofridos)||golsSofridos<0)return m;
  ganho=golsSofridos===0&&minutos>=duracao?1:0;
 }
 const jogos=m.jogos+1,realizado=m.realizado+ganho;
 const status=realizado>=m.alvo?'cumprida':jogos>=JOGOS_META_F6?'descumprida':'em-andamento';
 return {...m,jogos,realizado,partidas:[...m.partidas,partidaId].slice(-JOGOS_META_F6),status};
}
// Lê gols/assistências da ficha da partida (lancesAtletas) do clube controlado.
export function producaoNaPartidaF6(j,clube,id){
 const lado=j?.casa===clube?0:j?.fora===clube?1:null;
 const ficha=lado===null?null:j.lancesAtletas?.[lado];
 if(!ficha||!Array.isArray(ficha.gols))return null;
 const k=String(id);let gols=0,assist=0;
 for(const g of ficha.gols){if(!Array.isArray(g))continue;if(String(g[0])===k)gols++;if(g[1]!=null&&String(g[1])===k)assist++;}
 // Gols sofridos pela cronologia do jogo (evento com o time adversário), não pelo placar resumido.
 const golsSofridos=Array.isArray(j.cronologia)?j.cronologia.filter(e=>e?.tipo==='gol'&&e.time&&e.time!==clube).length:null;
 return {gols,assist,golsSofridos};
}
