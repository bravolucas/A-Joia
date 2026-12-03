// Premiações e continuidade anuais do Express. Rivais e regras são entradas; nenhum universo pesado é criado aqui.
import {rngExpress} from './motorAnual.js';
function limitar(v,a,b){return Math.max(a,Math.min(b,v));}
function grupoPosicao(pos){return pos==='GOL'?'GOL':['ZAG','LD','LE','ALE','ALD'].includes(pos)?'DEF':['VOL','MC','MEI','ME','MD'].includes(pos)?'MEI':'ATA';}

function pesoTitulo(t){const n=String(t.nome||'').toLowerCase();return /copa do mundo$/.test(n)?8:/champions league$|libertadores/.test(n)?5:/eurocopa|copa américa/.test(n)?5:t.tipo==='liga'?2.5:t.tipo==='continental'?3:t.tipo==='copa'?1.6:t.tipo==='mundial'?3:t.tipo==='estadual'?.4:0;}

export function pontuarPremioExpress(a){
 const g=grupoPosicao(a.posicao),j=Math.max(1,a.jogos||0),nota=a.nota??6,ovr=a.ovr??50;
 const producao=g==='GOL'?limitar((a.cleanSheets||0)/j*18+(a.defesas||0)/j*1.2,0,15):g==='DEF'?limitar((a.gols||0)*.8+(a.assist||0)*.65,0,15):g==='MEI'?limitar(((a.gols||0)+(a.assist||0)*1.25)/j*17,0,19):limitar(((a.gols||0)+(a.assist||0)*.7)/j*18,0,23);
 const nivel=limitar(a.nivelLiga??.75,.5,1);
 const titulos=(a.titulos||[]).reduce((s,t)=>s+pesoTitulo(t),0);
 return +(ovr*.52+(nota-6)*12+producao*nivel+Math.min(titulos,15)+Math.min(j,55)*.16+(nivel-.5)*12).toFixed(3);
}

export function rankingPremioExpress({perfil,card,rivais=[],nivelLiga=1,semente}){
 const rng=rngExpress(`${semente}|premios`),candidatos=rivais.filter(r=>r.id&&r.id!=='usuario'&&r.jogos>=20&&Number.isFinite(r.ovr)&&Number.isFinite(r.nota));
 if(new Set(candidatos.map(r=>r.id)).size!==candidatos.length)throw Error('Rivais duplicados.');
 const elegivel=perfil.idade>=18&&card.jogos>=25&&perfil.ovr>=75;
 if(elegivel)candidatos.push({...card,id:'usuario',nome:perfil.nome,posicao:perfil.posicao,ovr:perfil.ovr,nivelLiga});
 const ranking=[...candidatos].sort((a,b)=>a.id.localeCompare(b.id)).map(a=>({id:a.id,nome:a.nome,clube:a.clube,posicao:a.posicao,pontos:+(pontuarPremioExpress(a)+rng()*2).toFixed(3)})).sort((a,b)=>b.pontos-a.pontos||a.id.localeCompare(b.id));
 const posicao=ranking.findIndex(a=>a.id==='usuario')+1;
 return {top3:ranking.slice(0,3),posicao:posicao||null,premios:posicao===1&&ranking.length>=3?[{tipo:'premio',nome:'Bola de Ouro'}]:[],valido:ranking.length>=3};
}

export function classificarProximaTemporadaExpress({classificacao,regra,campeaoCopa=null}){
 if(!Array.isArray(classificacao)||new Set(classificacao.map(x=>x.nome)).size!==classificacao.length)throw Error('Tabela inválida');
 const usados=new Set(),vagas={};
 for(const [nome,q] of Object.entries(regra.vagas||{})){
 if(!Number.isInteger(q)||q<0)throw Error('Vagas inválidas');
 const lista=[];
 if(regra.copaPara===nome&&campeaoCopa&&classificacao.some(c=>c.nome===campeaoCopa)&&!usados.has(campeaoCopa)&&q>0){lista.push(campeaoCopa);usados.add(campeaoCopa);}
 for(const c of classificacao){if(lista.length>=q)break;if(!usados.has(c.nome)){lista.push(c.nome);usados.add(c.nome);}}
 vagas[nome]=lista;
 }
 const descenso=regra.descenso??0;
 if(!Number.isInteger(descenso)||descenso<0||descenso>=classificacao.length)throw Error('Descenso inválido');
 return {vagas,rebaixados:descenso?classificacao.slice(-descenso).map(x=>x.nome):[]};
}

export function fecharHistoricoExpress({estado,card,perfilNovo}){
 const historico=estado.temporadas||[];
 if(historico.some(x=>x.ano===card.ano))return estado;
 if(card.ano!==estado.ano||!Number.isInteger(card.ano)||perfilNovo.idade!==estado.perfil.idade+1||(historico.length&&historico.at(-1).ano+1!==card.ano))throw Error('Sequência de temporada inválida.');
 const campos=['jogos','gols','assist','defesas','cleanSheets'];
 if(campos.some(k=>!Number.isInteger(card[k]??0)||(card[k]??0)<0)||card.cleanSheets>card.jogos)throw Error('Estatísticas inválidas.');
 const totais=Object.fromEntries(campos.map(k=>[k,(estado.totais?.[k]||0)+(card[k]||0)]));
 const titulos=[...new Map((card.titulos||[]).filter(t=>t.nome).map(t=>[t.tipo+':'+t.nome,{...t}])).values()];
 const premios=[...new Map((card.premios||[]).filter(t=>t.nome).map(t=>[t.nome,{...t}])).values()];
 const registro={...card,titulos,premios};
 const recordes={...estado.recordes};
 for(const k of campos){if(!recordes[k]||registro[k]>recordes[k].valor)recordes[k]={valor:registro[k]||0,ano:card.ano,clube:card.clube};}
 const pico=Math.max(estado.perfil.pico||0,perfilNovo.pico||0,perfilNovo.ovr);
 return {...estado,ano:card.ano+1,perfil:{...perfilNovo,pico},temporadas:[...historico,registro],totais,recordes};
}
