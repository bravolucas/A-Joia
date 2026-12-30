// Universo nacional agregado do Express, sem inventar atletas.
import {rngExpress,simularLigaExpress} from './motorAnual.js';
import {copaMundoExpress,gruposExpress} from './competicoes.js';
import {placarMotorTecnico} from '../../simulacao/motorPartidaTecnico.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const red=v=>Math.round(v*10)/10;
export function selecoesExpressV2(catalogo,anterior={},ano,seed){
 const lista=catalogo.filter(n=>n.nac&&n.nome&&Number.isFinite(n.forca));
 return lista.map(n=>{const velho=anterior[n.nac],r=rngExpress(seed+'|selecao|'+n.nac+'|'+ano),fase=velho?.ano===ano?velho.fase:red(clamp((velho?.fase||0)*.78+(r()+r()-1)*4,-9,9));return {...n,ano,fase,forca:clamp(n.forca+fase,10,99),motorTecnico:2};});
}
export function ofertasSelecaoTecnicoExpress({tecnico,selecoes,ano,seed}){
 if(tecnico.temporadas.length<2||tecnico.reputacao<65)return [];
 const rng=rngExpress(seed+'|vagas-selecoes|'+ano),atual=tecnico.selecao;
 return selecoes.filter(n=>n.nac!==atual&&n.forca<=tecnico.reputacao+12&&n.forca>=tecnico.reputacao-22)
 .filter(()=>rng()<(ano%4===3?.38:.12)).map(n=>({...n,nota:Math.abs(n.forca-tecnico.reputacao)+rng()*8}))
 .sort((a,b)=>a.nota-b.nota||a.nac.localeCompare(b.nac)).slice(0,2).map(({nac,nome,forca,confederacao})=>({nac,nome,forca,confederacao,motivo:'Interesse da federação na sua trajetória'}));
}
// Calendário de quatro anos: Copa do Mundo no ano%4===2 e, nos outros, o torneio do continente e as eliminatórias.
const CONTINENTAIS={UEFA:['Eurocopa',0,24],CONMEBOL:['Copa América',0,16],CAF:['Copa Africana de Nações',3,12],AFC:['Copa da Ásia',3,12],CONCACAF:['Copa Ouro',1,8],OFC:['Copa das Nações da Oceania',0,8]};
const VAGAS_COPA={UEFA:16,CAF:9,AFC:8,CONMEBOL:6,CONCACAF:6,OFC:1};
const TERCEIROS={24:4,12:2};
/** O que a seleção disputa no ano; usado no convite e no motor. */
export function agendaSelecaoExpress({confederacao,ano,nac=null,mundo=null}){
 const [nome,resto]=CONTINENTAIS[confederacao]||[],a=((ano%4)+4)%4,fora=mundo?.vagas?.ano===ano&&nac&&!mundo.vagas.ids.includes(nac),semEuro=mundo?.vagaContinental?.ano===ano&&mundo.vagaContinental.nac===nac&&!mundo.vagaContinental.dentro;
 const itens=[...(a===2&&!fora?['Copa do Mundo']:[]),...(nome&&a===resto&&!semEuro?[nome]:[]),...(a===1?['Eliminatórias da Copa']:[]),...(a===3&&confederacao==='UEFA'?['Eliminatórias da Eurocopa']:[])];
 return itens.length?itens:['Amistosos internacionais'];
}
/** Efeito do ano na reputação do treinador da seleção. */
export function merecimentoSelecaoExpress(card){
 const c=card.competicoes.map(x=>x.titulo?(x.nome==='Copa do Mundo'?10:7):x.resultado==='Vice-campeão'?4:x.resultado===4?2:['Não classificada','Não se classificou'].includes(x.resultado)?-3:null).filter(x=>x!==null);
 return c.length?c.reduce((a,b)=>a+b,0):card.vitorias>card.derrotas?1:-1;
}
const somaPartidas=(eu,partidas)=>{const p=partidas.filter(x=>x.a===eu||x.b===eu).map(x=>x.a===eu?[x.ga,x.gb]:[x.gb,x.ga]),vitorias=p.filter(([a,b])=>a>b).length,empates=p.filter(([a,b])=>a===b).length;return {jogos:p.length,vitorias,empates,derrotas:p.length-vitorias-empates,golsPro:p.reduce((n,x)=>n+x[0],0),golsContra:p.reduce((n,x)=>n+x[1],0)};};
/** Grupo em pontos corridos, ida e volta, sorteado por potes de força. */
function eliminatorias({nome,eu,rivais,vagas,seed}){
 const todos=[...rivais,eu].sort((a,b)=>b.forca-a.forca||a.nac.localeCompare(b.nac)),grupos=eu.confederacao==='CONMEBOL'?1:Math.max(1,Math.round(todos.length/6)),rng=rngExpress(seed+'|grupo');
 const grupo=[];for(let i=0;i+grupos<=todos.length;i+=grupos){const pote=todos.slice(i,i+grupos);grupo.push(pote.includes(eu)?eu:pote[Math.floor(rng()*grupos)]);}
 if(!grupo.includes(eu))grupo[grupo.length-1]=eu;
 const {posicao,jogos,vitorias,empates,derrotas,golsPro,golsContra}=simularLigaExpress({clubes:grupo,semente:seed}).classificacao.find(l=>l.nome===eu.nome),passa=posicao<=Math.max(1,Math.floor(vagas/grupos));
 return {passa,item:{nome,resultado:passa?'Classificada em '+posicao+'º':'Não se classificou',titulo:false,jogos,vitorias,empates,derrotas,golsPro,golsContra}};
}
export function simularSelecoesTecnicoExpress({catalogo,anterior={},ano,seed,classificar,usuario=null,estilo='equilibrado'}){
 if(anterior.ultimoAno>=ano)return {mundo:anterior,card:null};
 const lista=selecoesExpressV2(catalogo,anterior.selecoes,ano,seed),mapa=Object.fromEntries(lista.map(n=>[n.nac,n]));
 let vagas=anterior.vagas||null,edicao=null,vagaContinental=anterior.vagaContinental||null;
 const eu=mapa[usuario]&&{...mapa[usuario],estilo},competicoes=[],regra=CONTINENTAIS[eu?.confederacao],vizinhos=eu?lista.filter(n=>n.confederacao===eu.confederacao&&n.nac!==usuario):[];
 const torneio=(r,nome)=>competicoes.push({nome,resultado:r.faseUsuario,titulo:r.campeao===eu.nome,campeao:r.campeao,vice:r.vice,...somaPartidas(eu.nome,r.partidas)});
 if(ano%4===1&&lista.length>=48){
  vagas={ano:ano+1,ids:classificar(lista,seed+'|vagas|'+(ano+1)).map(n=>n.nac)};
  // Com o usuário no comando, a vaga sai da tabela, não do sorteio.
  if(vizinhos.length>=3){
   const {passa,item}=eliminatorias({nome:'Eliminatórias da Copa',eu,rivais:vizinhos,vagas:VAGAS_COPA[eu.confederacao]||1,seed:seed+'|eliminatorias|'+ano});competicoes.push(item);
   const ids=vagas.ids,tem=ids.includes(usuario);
   if(passa&&!tem){const sai=ids.findLastIndex(id=>mapa[id].confederacao===eu.confederacao);ids.splice(sai>=0?sai:ids.length-1,1,usuario);}
   if(!passa&&tem){const entra=vizinhos.filter(n=>!ids.includes(n.nac)).sort((a,b)=>b.forca-a.forca)[0]||lista.filter(n=>n.nac!==usuario&&!ids.includes(n.nac)).sort((a,b)=>b.forca-a.forca)[0];if(entra)ids.splice(ids.indexOf(usuario),1,entra.nac);}
  }
 }
 if(ano%4===2&&lista.length>=48){
  const fixas=vagas?.ano===ano?vagas.ids.map(id=>mapa[id]).filter(Boolean):[];
  const equipes=(fixas.length===48?fixas:classificar(lista,seed+'|vagas|'+ano)).map(n=>n.nac===usuario?eu:n);
  if(equipes.length===48){
   const r=copaMundoExpress({equipes,semente:seed+'|copa|'+ano,usuario:eu?.nome,detalhar:true});edicao={ano,nome:r.nome,campeao:r.campeao,vice:r.vice,participantes:equipes.map(n=>n.nac)};
   if(eu&&equipes.includes(eu))torneio(r,r.nome);else if(eu)competicoes.push({nome:r.nome,resultado:'Não classificada',titulo:false,campeao:r.campeao,vice:r.vice,jogos:0,vitorias:0,empates:0,derrotas:0,golsPro:0,golsContra:0});
  }
 }
 if(regra&&ano%4===regra[1]&&vizinhos.length>=7){
  const [nome,,maximo]=regra,rng=rngExpress(seed+'|vagas-continental|'+ano),vaga=vagaContinental?.ano===ano&&vagaContinental.nac===usuario?vagaContinental.dentro:null;
  const pool=[...vizinhos,eu].map(n=>({n,nota:n.nac===usuario&&vaga!==null?(vaga?999:-999):n.forca+rng()*14})).sort((a,b)=>b.nota-a.nota).map(x=>x.n);
  // A Copa América completa a chave com convidadas da Concacaf.
  if(nome==='Copa América')pool.push(...lista.filter(n=>n.confederacao==='CONCACAF').sort((a,b)=>b.forca-a.forca));
  const total=[24,16,12,8].find(n=>n<=maximo&&n<=pool.length),equipes=pool.slice(0,total);
  const r=gruposExpress({equipes,semente:seed+'|continental|'+ano,usuario:eu.nome,terceiros:TERCEIROS[total]||0,nome,detalhar:true});
  if(equipes.includes(eu))torneio(r,nome);else competicoes.push({nome,resultado:'Não classificada',titulo:false,campeao:r.campeao,vice:r.vice,jogos:0,vitorias:0,empates:0,derrotas:0,golsPro:0,golsContra:0});
 }
 if(eu?.confederacao==='UEFA'&&ano%4===3&&vizinhos.length>=24){
  const {passa,item}=eliminatorias({nome:'Eliminatórias da Eurocopa',eu,rivais:vizinhos,vagas:24*.75,seed:seed+'|eliminatorias|'+ano});competicoes.push(item);vagaContinental={ano:ano+1,nac:usuario,dentro:passa};
 }
 let card=null;
 if(eu){
  if(!competicoes.some(c=>c.jogos)){
   const rng=rngExpress(seed+'|amistosos|'+ano+'|'+usuario),partidas=[];
   for(const r of lista.filter(n=>n.nac!==usuario).map(n=>({...n,nota:Math.abs(n.forca-eu.forca)+rng()*15})).sort((a,b)=>a.nota-b.nota).slice(0,4)){const p=placarMotorTecnico(eu,r,0,rng);partidas.push({a:eu.nome,b:r.nome,ga:p.pro,gb:p.contra});}
   competicoes.push({nome:'Amistosos internacionais',resultado:'Amistosos',titulo:false,...somaPartidas(eu.nome,partidas)});
  }
  const nota=c=>c.nome==='Copa do Mundo'?3:c.campeao?2:c.resultado==='Amistosos'?0:1,principal=[...competicoes].sort((a,b)=>nota(b)-nota(a))[0];
  card={nac:eu.nac,nome:eu.nome,forca:eu.forca,competicao:principal.nome,resultado:principal.resultado,campeao:principal.campeao,vice:principal.vice,titulo:competicoes.some(c=>c.titulo),competicoes};
  for(const k of ['jogos','vitorias','empates','derrotas','golsPro','golsContra'])card[k]=competicoes.reduce((n,c)=>n+c[k],0);
 }
 return {mundo:{ultimoAno:ano,selecoes:mapa,vagas,vagaContinental,edicoes:[...(anterior.edicoes||[]),...(edicao?[edicao]:[])]},card};
}
