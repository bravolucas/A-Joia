// Orquestrador anual independente do modo História.
// O catálogo é injetado para permitir testes e não carregar elencos completos.
import {rngExpress,simularLigaExpress,simularMataMataExpress} from './motorAnual.js';
import {criarPerfilExpress,simularAtletaExpress,papelExpress} from './atleta.js';
import {clubesIniciaisExpress,ofertasTransferenciaExpress} from './mercado.js';
import {gruposExpress,faseLigaUefaExpress,playoffSerieBExpress,temporadaSelecaoExpress} from './competicoes.js';
import {fecharHistoricoExpress,rankingPremioExpress,gerarRivaisPremiosExpress} from './legado.js';

export const TREINOS_EXPRESS=[
 {id:'equilibrio',nome:'Temporada equilibrada',desc:'Desenvolvimento e desempenho sem especialização.'},
 {id:'evolucao',nome:'Evoluir o nível',desc:'Mais potencial de crescimento, com maior risco de lesão.'},
 {id:'ataque',nome:'Foco ofensivo',desc:'Maior participação nos gols.'},
 {id:'preservar',nome:'Preservar o físico',desc:'Menor risco de lesões e declínio.'}
];
const PARES=[['brasileirao','serieB',4],['inglaterra','inglaterra2',3],['espanha','espanha2',3],['italia','italia2',3],['alemanha','alemanha2',2],['franca','franca2',2],['portugal','portugal2',2]];
const UEFA=['inglaterra','espanha','italia','alemanha','franca','portugal','holanda','turquia'];
const COPAS={brasileirao:'Copa do Brasil',argentina:'Copa Argentina',inglaterra:'FA Cup',espanha:'Copa del Rey',italia:'Coppa Italia',alemanha:'DFB-Pokal',franca:'Coupe de France',portugal:'Taça de Portugal',holanda:'KNVB Cup',turquia:'Copa da Turquia',arabia:'Copa do Rei Saudita'};
const fase=n=>({32:'16 avos',16:'Oitavas de final',8:'Quartas de final',4:'Semifinal',2:'Final'})[n]||n;
const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
function sortear(lista,rng){const a=[...lista].sort((x,y)=>x.nome.localeCompare(y.nome));for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function clubesAtuais(estado,cat){
 const vistos=new Set();
 return cat.clubes.filter(c=>c.nome&&Number.isFinite(c.forca)&&cat.ligas[c.liga]&&!vistos.has(c.nome)&&vistos.add(c.nome)).map(c=>({...c,liga:estado.divisoes?.[c.nome]||c.liga}));
}
function rankingInicial(clubes,ligas){
 const out={};for(const id of Object.keys(ligas))out[id]=clubes.filter(c=>c.liga===id).sort((a,b)=>b.forca-a.forca||a.nome.localeCompare(b.nome)).map(c=>c.nome);
 return out;
}
export function vagasExpress(ranking,clubes,campeoes=[],divisoes={}){
 const mapa=new Map(clubes.map(c=>[c.nome,c])),vistos=new Set(),out={};
 const permanece=(n,id)=>mapa.has(n)&&(divisoes[n]||mapa.get(n).liga)===id;
 const grupos=UEFA.map(id=>(ranking[id]||[]).filter(n=>permanece(n,id)));
 const fila=[];for(let i=0;i<24;i++)for(const g of grupos)if(g[i])fila.push(g[i]);
 for(const nome of ['Champions League','Europa League','Conference League']){
 const reserva=nome==='Europa League'?campeoes.filter(t=>t.tipo==='copa'&&mapa.has(t.clube)&&UEFA.includes(PARES.find(p=>p[1]===mapa.get(t.clube).liga)?.[0]||mapa.get(t.clube).liga)).map(t=>t.clube):[];
 out[nome]=[...new Set([...reserva,...fila])].filter(n=>!vistos.has(n)).slice(0,36);out[nome].forEach(n=>vistos.add(n));
 }
 // O catálogo sul-americano é reduzido: dividir as vagas extras entre Brasil e Argentina.
 // Priorizar campeões de copas nacionais efetivamente registrados, inclusive da segunda divisão.
 const reservaSul=campeoes.filter(t=>t.tipo==='copa'&&['Copa do Brasil','Copa Argentina'].includes(t.nome)).map(t=>t.clube);
 const bra=(ranking.brasileirao||[]).filter(n=>permanece(n,'brasileirao')),arg=(ranking.argentina||[]).filter(n=>permanece(n,'argentina')),outros=(ranking.sulamericano||[]).filter(n=>permanece(n,'sulamericano'));
 const sul=[...reservaSul,...bra.slice(0,9),...arg.slice(0,9),...outros,...bra.slice(9).flatMap((n,i)=>[n,arg[i+9]].filter(Boolean)),...arg.slice(9)];
 out.Libertadores=[...new Set(sul.filter(n=>mapa.has(n)))].slice(0,32);
 // Vagas são uma aproximação experimental do catálogo. Não representam os coeficientes oficiais.
 return out;
}
function torneioNacional(clube,clubes,semente){
 const principal=PARES.find(p=>p[1]===clube.liga)?.[0]||clube.liga,nome=COPAS[principal];
 if(!nome)return null;
 const segundo=PARES.find(p=>p[0]===principal)?.[1];
 const pool=clubes.filter(c=>c.liga===principal||c.liga===segundo||(principal==='brasileirao'&&['serieC','serieD'].includes(c.liga)));
 const tamanho=2**Math.floor(Math.log2(Math.min(pool.length,64)));
 if(tamanho<2)return null;
 const selecionados=[clube,...sortear(pool.filter(c=>c.nome!==clube.nome),rngExpress(semente)).slice(0,tamanho-1)];
 const r=simularMataMataExpress({clubes:selecionados,semente,usuario:clube.nome});
 const jogos=r.campanha;
 return {nome,campeao:r.campeao,vice:r.vice,resultado:r.campeao===clube.nome?'Campeão':r.vice===clube.nome?'Vice-campeão':fase(jogos.at(-1)?.fase)||'Eliminado',jogos:jogos.length,golsPro:jogos.reduce((s,j)=>s+j.golsPro,0),cleanSheets:jogos.filter(j=>j.golsContra===0).length,formato:'reduzido'};
}
function classificarMundial(selecoes,semente){
 const rng=rngExpress(semente),cotas={UEFA:16,CAF:9,AFC:8,CONMEBOL:6,CONCACAF:6,OFC:1};
 const ordenadas=[...selecoes].sort((a,b)=>a.nome.localeCompare(b.nome)).map(s=>({...s,nota:s.forca-4*Math.log(-Math.log(limitar(rng(),1e-9,1-1e-9)))})).sort((a,b)=>b.nota-a.nota);
 const vagas=[];for(const [conf,q] of Object.entries(cotas))vagas.push(...ordenadas.filter(n=>n.confederacao===conf).slice(0,q));
 for(const s of ordenadas){if(vagas.length>=48)break;if(!vagas.some(n=>n.nome===s.nome))vagas.push(s);}
 return vagas.slice(0,48);
}
export function criarCarreiraExpress(dados,cat){
 const perfil=criarPerfilExpress(dados),estado={versao:1,etapa:'clube',ano:cat.anoInicio??2026,perfil,clube:null,temporadas:[],divisoes:{},transferencias:[],totais:{},recordes:{}};
 const clubes=clubesAtuais(estado,cat);
 return {...estado,vagas:vagasExpress(rankingInicial(clubes,cat.ligas),clubes),ofertas:clubesIniciaisExpress({perfil,clubes,ligas:cat.ligas})};
}
function simularAno(estado,cat,treino){
 const {perfil,ano}=estado,seed=perfil.codigo+'|'+ano,clubes=clubesAtuais(estado,cat),clube=clubes.find(c=>c.nome===estado.clube);
 if(!clube)throw Error('Clube da carreira não encontrado.');
 const papel=papelExpress(perfil.ovr,clube.forca,perfil.idade);
 const efetiva={...clube,forca:limitar(clube.forca+(perfil.ovr-clube.forca+5)*papel.share*.16,10,99)};
 const torneios={},ranking={},titulos=[],campanhas=[],stats=[],campeoes=[],estatisticas={};
 for(const id of Object.keys(cat.ligas)){
 const equipes=clubes.filter(c=>c.liga===id);
 if(equipes.length<2)continue;
 const r=simularLigaExpress({clubes:equipes.map(c=>c.nome===clube.nome?efetiva:c),semente:seed+'|liga|'+id,criterios:['brasileirao','serieB'].includes(id)?['pontos','vitorias','saldo','golsPro']:['pontos','saldo','golsPro']});
 torneios[id]=r;ranking[id]=r.classificacao.map(c=>c.nome);
 for(const l of r.classificacao)estatisticas[l.nome]=[{nome:cat.ligas[id].nome,jogos:l.jogos,golsPro:l.golsPro,cleanSheets:l.cleanSheets}];
 if(!cat.ligas[id].naoJogavel)campeoes.push({tipo:'liga',nome:cat.ligas[id].nome,clube:r.campeao});
 }
 const liga=torneios[clube.liga],linha=liga?.classificacao.find(c=>c.nome===clube.nome);
 if(!linha)throw Error('Liga sem classificação.');
 const nomeLiga=cat.ligas[clube.liga].nome;
 stats.push({nome:nomeLiga,jogos:linha.jogos,golsPro:linha.golsPro,cleanSheets:linha.cleanSheets});
 campanhas.push({nome:nomeLiga,tipo:'liga',resultado:linha.posicao+'º lugar',campeao:liga.campeao});
 if(liga.campeao===clube.nome)titulos.push({tipo:'liga',nome:nomeLiga});
 const copa=torneioNacional(clube,clubes,seed+'|nacional');
 if(copa){campeoes.push({tipo:'copa',nome:copa.nome,clube:copa.campeao});campanhas.push({...copa,tipo:'copa'});stats.push(copa);if(copa.campeao===clube.nome)titulos.push({tipo:'copa',nome:copa.nome});}
 const mapa=new Map(clubes.map(c=>[c.nome,c]));
 for(const [nome,nomes] of Object.entries(estado.vagas||{})){
 const participante=nomes.includes(clube.nome);
 const equipes=nomes.map(n=>mapa.get(n)).filter(Boolean).map(c=>c.nome===clube.nome?efetiva:c);
 const r=nome==='Libertadores'&&equipes.length===32?gruposExpress({equipes,semente:seed+'|'+nome,usuario:clube.nome,turnos:2,pernasMata:2,nome}):nome!=='Libertadores'&&equipes.length===36?faseLigaUefaExpress({equipes,semente:seed+'|'+nome,usuario:clube.nome,nome}):null;
 if(!r)continue;
 campeoes.push({tipo:'continental',nome,clube:r.campeao});
 if(!participante)continue;
 campanhas.push({nome,tipo:'continental',resultado:fase(r.faseUsuario),campeao:r.campeao,vice:r.vice});
 stats.push({nome,...r.usuario});
 if(r.campeao===clube.nome)titulos.push({tipo:'continental',nome});
 }
 const divisoes={...estado.divisoes};
 let acesso=null;
 for(const [a,b,q] of PARES){
 const t1=torneios[a]?.classificacao,t2=torneios[b]?.classificacao;
 if(!t1||!t2||t1.length<=q||t2.length<=q)continue;
 const p=b==='serieB'&&t2.length===20?playoffSerieBExpress({classificacao:t2,semente:seed+'|playoff',usuario:clube.nome}):null;
 const sobem=p?p.promovidos:t2.slice(0,q).map(c=>c.nome),descem=t1.slice(-q).map(c=>c.nome);
 sobem.forEach(n=>divisoes[n]=a);descem.forEach(n=>divisoes[n]=b);
 if(sobem.includes(clube.nome))acesso='Acesso';
 if(descem.includes(clube.nome))acesso='Rebaixamento';
 if(p&&p.usuario.jogos){stats.push({nome:'Playoffs Série B',...p.usuario});campanhas.push({nome:'Playoffs Série B',tipo:'liga',resultado:sobem.includes(clube.nome)?'Acesso':'Eliminado'});}
 }
 const selecao=cat.selecoes?.find(n=>n.nac===perfil.nac);
 const mundial=ano%4===2?classificarMundial(cat.selecoes||[],seed+'|eliminatorias'):[];
 const selecaoRes=mundial.length===48?temporadaSelecaoExpress({ano,perfil,selecao,equipes:mundial,ultima:estado.temporadas.at(-1),semente:seed+'|mundial'}):null;
 if(selecaoRes?.convocado){campanhas.push({nome:selecaoRes.nome,tipo:'selecao',resultado:fase(selecaoRes.resultado),campeao:selecaoRes.campeao});stats.push({nome:selecaoRes.nome,...selecaoRes.usuario});}
 const atleta=simularAtletaExpress({perfil,clube,competicoes:stats,posicoes:cat.posicoes,semente:seed,treino});
 // Título de seleção exige pelo menos um jogo do atleta; convocação sozinha não basta.
 if(selecaoRes?.titulo&&atleta.card.porCompeticao.find(x=>x.nome===selecaoRes.nome)?.jogos>0)titulos.push({nome:selecaoRes.nome,tipo:'selecao',clube:selecao.nome});
 const card={...atleta.card,ano,idade:perfil.idade,clube:clube.nome,ligaId:clube.liga,ligaNome:nomeLiga,posLiga:linha.posicao,titulos,campanhas,acesso,selecao:selecaoRes,treino};
 const rivais=gerarRivaisPremiosExpress({clubes,ligas:cat.ligas,semente:seed,campeoes,posicoesCatalogo:cat.posicoes,estatisticas});
 const premio=rankingPremioExpress({perfil,card,rivais,nivelLiga:cat.ligas[clube.liga].mult,semente:seed});
 card.premios=premio.premios;card.bolaOuro=premio;
 const fechado=fecharHistoricoExpress({estado,card,perfilNovo:atleta.perfil});
 return {...fechado,etapa:'resumo',divisoes,vagas:vagasExpress(ranking,clubes,campeoes,divisoes),ofertas:[]};
}
export function avancarCarreiraExpress(estado,acao,cat){
 if(!estado||estado.versao!==1)return estado;
 const {etapa,perfil}=estado;
 if(etapa==='clube'&&acao.tipo==='clube'){
 const o=estado.ofertas.find(x=>x.clube===acao.clube);if(!o)return estado;
 return {...estado,clube:o.clube,etapa:'decisao',ofertas:[],transferencias:[{ano:estado.ano,clube:o.clube,origem:null}]};
 }
 if(etapa==='decisao'&&acao.tipo==='simular'&&TREINOS_EXPRESS.some(x=>x.id===acao.treino))return simularAno(estado,cat,acao.treino);
 if(etapa==='resumo'&&(acao.tipo==='continuar'||acao.tipo==='aposentar')){
 if(perfil.idade>=40||(acao.tipo==='aposentar'&&perfil.idade>=33))return {...estado,etapa:'fim'};
 if(acao.tipo==='aposentar')return estado;
 const clubes=clubesAtuais(estado,cat),atual=clubes.find(c=>c.nome===estado.clube);
 const ofertas=ofertasTransferenciaExpress({perfil,atual,clubes,ligas:cat.ligas,ano:estado.ano,ultima:estado.temporadas.at(-1),recentes:estado.ultimasOfertas||[]});
 return {...estado,etapa:'mercado',ofertas,ultimasOfertas:ofertas.map(o=>o.clube)};
 }
 if(etapa==='mercado'&&acao.tipo==='clube'){
 if(acao.clube===estado.clube)return {...estado,etapa:'decisao',ofertas:[]};
 const o=estado.ofertas.find(x=>x.clube===acao.clube);if(!o)return estado;
 return {...estado,clube:o.clube,perfil:{...perfil,exClubes:[...new Set([...(perfil.exClubes||[]),estado.clube])]},etapa:'decisao',ofertas:[],transferencias:[...estado.transferencias,{ano:estado.ano,clube:o.clube,origem:estado.clube}]};
 }
 return estado;
}
