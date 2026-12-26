// Premiações e continuidade anuais do Express. Rivais e regras são entradas; nenhum universo pesado é criado aqui.
import {rngExpress} from './motorAnual.js';
import {simularAtletaExpress} from './atleta.js';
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

/** Prêmios da temporada além da Bola de Ouro. Os mundiais comparam com os rivais simulados;
 * os do campeonato, com a tabela daquela liga; o Craque da Galera, com o próprio elenco. */
export function premiosTemporadaExpress({perfil,card,rivais=[],anteriores=[],liga=[],forcaClube=null,semente=''}){
 const out=[],dar=nome=>out.push({tipo:'premio',nome}),aptos=rivais.filter(r=>r.jogos>=20);
 if(!aptos.length||card.jogos<20)return out;
 const rng=rngExpress(`${semente}|premios-liga-v1`),goleiro=perfil.posicao==='GOL';
 if(card.bolaOuro?.posicao&&card.bolaOuro.posicao<=5&&rng()<[.72,.34,.18,.1,.06][card.bolaOuro.posicao-1])dar('The Best');
 const campeonato=card.porCompeticao?.find(c=>c.nome===card.ligaNome),n=liga.length;
 if(campeonato&&campeonato.jogos>=15&&n>=10){
  const outros=liga.filter(c=>c.nome!==card.clube);
  const artilheiro=Math.max(...outros.map(c=>c.golsPro*(.24+rng()*.16))),garcom=Math.max(...outros.map(c=>c.golsPro*(.12+rng()*.1)));
  const colocacao=(card.posLiga||n)/n,merito=card.nota+(1-colocacao)*.55+(rng()-.5)*.35;
  if(!goleiro&&campeonato.gols>=10&&campeonato.gols>artilheiro)dar('Artilheiro do Campeonato');
  if(!goleiro&&campeonato.assist>=6&&campeonato.assist>garcom)dar('Rei das Assistências');
  if(merito>=8.05&&colocacao<=.25&&(!anteriores.length||rng()<.6))dar('Craque do Campeonato');
  if(merito>=7.7)dar('Seleção do Campeonato');
 }
 if(!goleiro){if(card.gols>=25&&card.gols>Math.max(...aptos.map(r=>r.gols||0)))dar('Chuteira de Ouro');}
 else{
  const goleiros=aptos.filter(r=>r.posicao==='GOL');
  if(card.jogos>=25&&card.cleanSheets>=12&&card.cleanSheets>Math.max(0,...goleiros.map(r=>r.cleanSheets||0)))dar('Luva de Ouro');
 }
 // Voto da arquibancada: melhor do próprio elenco no ano.
 if(Number.isFinite(forcaClube)&&card.jogos>=25&&card.nota>=6.9&&rng()<limitar(.12+(perfil.ovr-forcaClube)*.045+(card.nota-7)*.35,0,.6))dar('Craque da Galera');
 if(perfil.idade<=21&&perfil.ovr>=68&&card.jogos>=25&&card.nota>=6.9&&!anteriores.some(a=>a.premios?.some(p=>p.nome==='Joia do Ano')))dar('Joia do Ano');
 return out;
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

/** Adversários leves e fictícios: somente candidatos aos prêmios, não elencos.
 * Nomes e clubes podem ser fornecidos por um catálogo de candidatos da carreira.
 * A amostra varia por ano, sem perpetuar atletas reais aposentados.
 */
export function gerarRivaisPremiosExpress({clubes,ligas,semente,quantidade=32,campeoes=[],posicoesCatalogo=[],estatisticas={},fluxoDireto=false}){
 const rng=rngExpress(`${semente}|rivais-premios`);
 const pool=clubes.filter(c=>c.nome&&Number.isFinite(c.forca)&&c.forca>=74&&ligas[c.liga]&&!ligas[c.liga].naoJogavel).sort((a,b)=>a.nome.localeCompare(b.nome));
 const usados=new Set(),out=[];
 const titulosPorClube=new Map();
 for(const t of campeoes){if(!t.clube||!t.nome||!['liga','copa','continental'].includes(t.tipo))continue;const lista=titulosPorClube.get(t.clube)||[];if(!lista.some(x=>x.tipo===t.tipo&&x.nome===t.nome))lista.push({tipo:t.tipo,nome:t.nome});titulosPorClube.set(t.clube,lista);}
 // Incluir os principais campeões observados antes do sorteio geral.
 const prioritarios=pool.filter(c=>titulosPorClube.has(c.nome)).sort((a,b)=>titulosPorClube.get(b.nome).reduce((s,t)=>s+pesoTitulo(t),0)-titulosPorClube.get(a.nome).reduce((s,t)=>s+pesoTitulo(t),0)||b.forca-a.forca||a.nome.localeCompare(b.nome)).slice(0,Math.ceil(quantidade/2));
 const posicoes=['ATA','PD','MEI','MC','ZAG','GOL'];
 const nomes=['Miguel','Daniel','Gabriel','Rafael','Lucas','Nicolas','Matteo','Adam','Victor','Léo','André','Hugo','Martin','Noah','Oscar','Samuel','Emil','David','Thiago','Alex'];
 const sobrenomes=['Silva','Costa','Santos','Mendes','Rossi','Martin','Lopes','Moreau','Cruz','Dias','Reis','Meyer','Fernandes','Vidal','Lima','Ramos','Pereira','Alves','Klein','Soler'];
 for(let i=0;i<Math.min(quantidade,pool.length);i++){
   const disponiveis=pool.filter(c=>!usados.has(c.nome));
   const pesos=disponiveis.map(c=>Math.exp((c.forca-82)*.13));
   let escolha=rng()*pesos.reduce((s,p)=>s+p,0),idx=0;
   while(idx<pesos.length-1&&escolha>=pesos[idx])escolha-=pesos[idx++];
   const c=prioritarios[i]||disponiveis[idx];usados.add(c.nome);
   const posicao=posicoes[i%posicoes.length],g=grupoPosicao(posicao);
   const ovr=Math.round(limitar(c.forca+(rng()-.5)*12,75,97));
   const jogos=30+Math.floor(rng()*24),nota=+(6.65+(ovr-75)*.045+rng()*.8).toFixed(2);
   const gols=Math.round(jogos*(g==='ATA'?.32+rng()*.5:g==='MEI'?.1+rng()*.25:g==='DEF'?rng()*.1:0));
   const assist=Math.round(jogos*(g==='MEI'?.16+rng()*.3:g==='ATA'?.07+rng()*.2:g==='DEF'?.03+rng()*.14:0));
   const perfilRival={codigo:'rival-'+i,nome:'Rival',posicao,idade:25+Math.floor(rng()*5),ovr,potencial:ovr,forma:0,moral:65};
   const competicoes=estatisticas[c.nome];
   // Quando a temporada fornece dados de campo, usar o mesmo motor individual
   // do usuário. Não comparar notas artificiais de escalas diferentes.
   const simulado=competicoes?.length&&posicoesCatalogo.some(p=>p.id===posicao)?simularAtletaExpress({perfil:perfilRival,clube:c,competicoes,posicoes:posicoesCatalogo,semente:semente+'|rival|'+i,fluxoDireto,equilibrioVersao:fluxoDireto?2:1}).card:null;
   out.push({id:'rival-'+i,nome:nomes[Math.floor(rng()*nomes.length)]+' '+sobrenomes[Math.floor(rng()*sobrenomes.length)],clube:c.nome,posicao,ovr,jogos,nota,gols,assist,defesas:g==='GOL'?Math.round(jogos*(2+rng()*2)):0,cleanSheets:g==='GOL'?Math.round(jogos*(.2+rng()*.35)):0,...(simulado?{jogos:simulado.jogos,nota:simulado.nota,gols:simulado.gols,assist:simulado.assist,defesas:simulado.defesas,cleanSheets:simulado.cleanSheets}:{}),nivelLiga:ligas[c.liga].mult??.75,titulos:titulosPorClube.get(c.nome)||[],ficticio:true});
 }
 return out;
}
