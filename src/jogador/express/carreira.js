// Orquestrador anual independente do modo História.
// O catálogo é injetado para permitir testes e não carregar elencos completos.
import {rngExpress,simularLigaExpress} from './motorAnual.js';
import {criarPerfilExpress,simularAtletaExpress,papelExpress,momentoExpress} from './atleta.js';
import {clubesIniciaisExpress,ofertasTransferenciaExpress,ofertaEmprestimoExpress} from './mercado.js';
import {gruposExpress,faseLigaUefaExpress,playoffSerieBExpress,temporadaSelecaoExpress,copaNacionalExpress} from './competicoes.js';
import {fecharHistoricoExpress,rankingPremioExpress,gerarRivaisPremiosExpress} from './legado.js';

import {contratoExpress,situacaoContratoExpress,propostaRenovacaoExpress,reputacaoExpress} from './contratos.js';
import {ganhosTemporadaExpress} from './economia.js';
import {eventoCarreiraExpress} from './eventosCarreira.js';
import {forcaClubeExpress,evoluirClubesExpress,legadoClubesExpress} from './mundo.js';
export const TREINOS_EXPRESS=[
 {id:'equilibrio',nome:'Temporada equilibrada',desc:'Desenvolvimento e desempenho sem especialização.'},
 {id:'evolucao',nome:'Evoluir o nível',desc:'Mais potencial de crescimento, com maior risco de lesão.'},
 {id:'ataque',nome:'Foco ofensivo',desc:'Maior participação nos gols.'},
 {id:'preservar',nome:'Preservar o físico',desc:'Menor risco de lesões e declínio.'}
];
const PARES=[['brasileirao','serieB',4],['inglaterra','inglaterra2',3],['espanha','espanha2',3],['italia','italia2',3],['alemanha','alemanha2',2],['franca','franca2',2],['portugal','portugal2',2]];
const UEFA=['inglaterra','espanha','italia','alemanha','franca','portugal','holanda','turquia'];
const COPAS={brasileirao:'Copa do Brasil',argentina:'Copa Argentina',inglaterra:'FA Cup',espanha:'Copa del Rey',italia:'Coppa Italia',alemanha:'DFB-Pokal',franca:'Coupe de France',portugal:'Taça de Portugal',holanda:'KNVB Cup',turquia:'Copa da Turquia',arabia:'Copa do Rei Saudita'};
const fase=n=>({64:'32 avos',32:'16 avos',16:'Oitavas de final',8:'Quartas de final',4:'Semifinal',2:'Final'})[n]||n;
const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
function clubesAtuais(estado,cat){
 const vistos=new Set();
 return cat.clubes.filter(c=>c.nome&&Number.isFinite(c.forca)&&cat.ligas[c.liga]&&!vistos.has(c.nome)&&vistos.add(c.nome)).map(c=>({...c,forca:forcaClubeExpress(estado,c),liga:estado.divisoes?.[c.nome]||c.liga}));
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
 const europeu=t=>mapa.has(t.clube)&&UEFA.includes(PARES.find(p=>p[1]===mapa.get(t.clube).liga)?.[0]||mapa.get(t.clube).liga);
 const titulares=campeoes.filter(t=>t.tipo==='continental'&&europeu(t)&&(nome==='Champions League'?['Champions League','Europa League'].includes(t.nome):nome==='Europa League'&&t.nome==='Conference League')).map(t=>t.clube);
 const copas=nome==='Europa League'?campeoes.filter(t=>t.tipo==='copa'&&europeu(t)).map(t=>t.clube):[];
 const reserva=[...titulares,...copas];
 out[nome]=[...new Set([...reserva,...fila])].filter(n=>!vistos.has(n)).slice(0,36);out[nome].forEach(n=>vistos.add(n));
 }
 // O catálogo sul-americano é reduzido: dividir as vagas extras entre Brasil e Argentina.
 // Priorizar campeões de copas nacionais efetivamente registrados, inclusive da segunda divisão.
 const sulAmericano=t=>mapa.has(t.clube)&&['brasileirao','serieB','serieC','serieD','argentina','sulamericano'].includes(mapa.get(t.clube).liga);
 const titularesSul=campeoes.filter(t=>t.tipo==='continental'&&['Libertadores','Sudamericana','Sul-Americana','Copa Sul-Americana'].includes(t.nome)&&sulAmericano(t)).map(t=>t.clube);
 const reservaSul=[...titularesSul,...campeoes.filter(t=>t.tipo==='copa'&&['Copa do Brasil','Copa Argentina'].includes(t.nome)&&sulAmericano(t)).map(t=>t.clube)];
 const bra=(ranking.brasileirao||[]).filter(n=>permanece(n,'brasileirao')),arg=(ranking.argentina||[]).filter(n=>permanece(n,'argentina')),outros=(ranking.sulamericano||[]).filter(n=>permanece(n,'sulamericano'));
 const sul=[...reservaSul,...bra.slice(0,9),...arg.slice(0,9),...outros,...bra.slice(9).flatMap((n,i)=>[n,arg[i+9]].filter(Boolean)),...arg.slice(9)];
 out.Libertadores=[...new Set(sul.filter(n=>mapa.has(n)))].slice(0,32);
 // Vagas são uma aproximação experimental do catálogo. Não representam os coeficientes oficiais.
 return out;
}
function torneiosNacionais(clubes,usuario,semente){
 const resultados=[];
 for(const [principal,nome] of Object.entries(COPAS)){
  const segundo=PARES.find(p=>p[0]===principal)?.[1];
  const equipes=clubes.filter(c=>c.liga===principal||c.liga===segundo||(principal==='brasileirao'&&['serieC','serieD'].includes(c.liga)));
  if(equipes.length<2)continue;
  resultados.push(copaNacionalExpress({equipes,usuario,semente:semente+'|'+principal,nome}));
 }
 return resultados;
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
function simularAno(estado,cat,treino,decisao=null){
 const {perfil,ano}=estado,seed=perfil.codigo+'|'+ano,clubes=clubesAtuais(estado,cat),clube=clubes.find(c=>c.nome===estado.clube);
 if(!clube)throw Error('Clube da carreira não encontrado.');
 const papel=papelExpress(perfil.ovr,clube.forca,perfil.idade);
 const momento=momentoExpress({perfil,semente:seed,efeitos:decisao?.efeitos});
 const participacao=limitar(papel.share+(decisao?.efeitos?.share||0)+(momento.moral-65)/350+momento.forma*.025,0,1);
 const impacto=limitar((perfil.ovr-clube.forca+5)*.16+momento.forma*.55,-2.5,3.5)*participacao;
 const efetiva={...clube,forca:limitar(clube.forca+impacto,10,99)};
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
 for(const copa of torneiosNacionais(clubes.map(c=>c.nome===clube.nome?efetiva:c),clube.nome,seed+'|nacional')){
  campeoes.push({tipo:'copa',nome:copa.nome,clube:copa.campeao});
  for(const [nome,dados] of Object.entries(copa.estatisticas))(estatisticas[nome]??=[]).push(dados);
  if(!copa.participantes.includes(clube.nome))continue;
  const resumo={nome:copa.nome,campeao:copa.campeao,vice:copa.vice,resultado:fase(copa.faseUsuario)||'Eliminado',...copa.usuario,formato:copa.formato};
  campanhas.push({...resumo,tipo:'copa'});stats.push(resumo);
  if(copa.campeao===clube.nome)titulos.push({tipo:'copa',nome:copa.nome});
 }
 const mapa=new Map(clubes.map(c=>[c.nome,c]));
 for(const [nome,nomes] of Object.entries(estado.vagas||{})){
 const participante=nomes.includes(clube.nome);
 const equipes=nomes.map(n=>mapa.get(n)).filter(Boolean).map(c=>c.nome===clube.nome?efetiva:c);
 const r=nome==='Libertadores'&&equipes.length===32?gruposExpress({equipes,semente:seed+'|'+nome,usuario:clube.nome,turnos:2,pernasMata:2,nome}):nome!=='Libertadores'&&equipes.length===36?faseLigaUefaExpress({equipes,semente:seed+'|'+nome,usuario:clube.nome,nome}):null;
 if(!r)continue;
 campeoes.push({tipo:'continental',nome,clube:r.campeao});
 for(const [n,dados] of Object.entries(r.estatisticas||{}))(estatisticas[n]??=[]).push(dados);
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
 if(p)for(const c of p.confrontos)for(const n of [c.classificado,c.eliminado]){const js=c.jogos;const dados={nome:'Playoffs Série B',jogos:js.length,golsPro:js.reduce((sum,j)=>sum+(j.a===n?j.ga:j.gb),0),cleanSheets:js.filter(j=>(j.a===n?j.gb:j.ga)===0).length};(estatisticas[n]??=[]).push(dados);}
 }
 const selecao=cat.selecoes?.find(n=>n.nac===perfil.nac);
 const mundial=ano%4===2?classificarMundial(cat.selecoes||[],seed+'|eliminatorias'):[];
 const selecaoRes=mundial.length===48?temporadaSelecaoExpress({ano,perfil,selecao,equipes:mundial,ultima:estado.temporadas.at(-1),semente:seed+'|mundial'}):null;
 if(selecaoRes?.convocado){campanhas.push({nome:selecaoRes.nome,tipo:'selecao',resultado:fase(selecaoRes.resultado),campeao:selecaoRes.campeao});stats.push({nome:selecaoRes.nome,...selecaoRes.usuario});}
 const atleta=simularAtletaExpress({perfil,clube,competicoes:stats,posicoes:cat.posicoes,semente:seed,treino,efeitos:decisao?.efeitos});
 // Título de seleção exige pelo menos um jogo do atleta; convocação sozinha não basta.
 if(selecaoRes?.titulo&&atleta.card.porCompeticao.find(x=>x.nome===selecaoRes.nome)?.jogos>0)titulos.push({nome:selecaoRes.nome,tipo:'selecao',clube:selecao.nome});
 const titulosAtleta=titulos.filter(t=>atleta.card.porCompeticao.some(c=>c.nome===t.nome&&c.jogos>0));
 const card={...atleta.card,ano,idade:perfil.idade,clube:clube.nome,ligaId:clube.liga,ligaNome:nomeLiga,posLiga:linha.posicao,forcaClube:clube.forca,titulos:titulosAtleta,campanhas,acesso,selecao:selecaoRes,treino,...(estado.emprestimo?{emprestimo:{origem:estado.emprestimo.origem,destino:estado.clube}}:{}),...(decisao?{eventoCarreira:{id:decisao.evento,escolha:decisao.id,nome:decisao.nome}}:{}),campeoes:campeoes.map(t=>({...t}))};
 const rivais=gerarRivaisPremiosExpress({clubes,ligas:cat.ligas,semente:seed,campeoes,posicoesCatalogo:cat.posicoes,estatisticas});
 const premio=rankingPremioExpress({perfil,card,rivais,nivelLiga:cat.ligas[clube.liga].mult,semente:seed});
 card.premios=premio.premios;card.bolaOuro=premio;
 card.financas=ganhosTemporadaExpress({perfil,clube,card,contrato:situacaoContratoExpress(estado,clube)});
 const reputacao=reputacaoExpress(atleta.perfil,card);
 card.reputacao=reputacao;
 const fechado=fecharHistoricoExpress({estado,card,perfilNovo:{...atleta.perfil,reputacao}});
 const forcasClubes=evoluirClubesExpress({clubes,base:cat.clubes,torneios,campeoes,divisoes,semente:seed});
 const legadoClubes=legadoClubesExpress(fechado.temporadas);
 return {...fechado,forcasClubes,legadoClubes,contrato:situacaoContratoExpress(estado,clube),etapa:'resumo',divisoes,vagas:vagasExpress(ranking,clubes,campeoes,divisoes),ofertas:[]};
}
export function avancarCarreiraExpress(estado,acao,cat){
 if(!estado||estado.versao!==1)return estado;
 const {etapa,perfil}=estado;
 if(etapa==='clube'&&acao.tipo==='clube'){
 const o=estado.ofertas.find(x=>x.clube===acao.clube);if(!o)return estado;
 return {...estado,clube:o.clube,contrato:contratoExpress({perfil,clube:{nome:o.clube},ano:estado.ano,origem:'base',oferta:o}),etapa:'decisao',ofertas:[],transferencias:[{ano:estado.ano,clube:o.clube,origem:null}]};
 }
 if(etapa==='decisao'&&acao.tipo==='decidir'){
  const clube=clubesAtuais(estado,cat).find(c=>c.nome===estado.clube);
  if(!clube)return estado;
  const evento=eventoCarreiraExpress(estado,clube),op=evento.opcoes.find(o=>o.id===acao.id);
  if(!op)return estado;
  return simularAno(estado,cat,op.treino,{...op,evento:evento.id});
 }
 if(etapa==='decisao'&&acao.tipo==='simular'&&TREINOS_EXPRESS.some(x=>x.id===acao.treino))return simularAno(estado,cat,acao.treino);
 if(etapa==='resumo'&&(acao.tipo==='continuar'||acao.tipo==='aposentar')){
 if(perfil.idade>=40||(acao.tipo==='aposentar'&&perfil.idade>=33))return {...estado,etapa:'fim'};
 if(acao.tipo==='aposentar')return estado;
 // Retorno automático ao titular do vínculo antes de abrir a janela do próximo ano.
 if(estado.emprestimo&&estado.ano>=estado.emprestimo.fim){
  const e=estado.emprestimo;
  estado={...estado,clube:e.origem,contrato:e.contratoOrigem,emprestimo:null,retornoEmprestimo:{origem:e.origem,destino:e.destino,ano:estado.ano},transferencias:[...estado.transferencias,{ano:estado.ano,clube:e.origem,origem:e.destino,tipo:'retorno'}]};
 }
 const clubes=clubesAtuais(estado,cat),atual=clubes.find(c=>c.nome===estado.clube);
 const ofertas=ofertasTransferenciaExpress({perfil,atual,clubes,ligas:cat.ligas,ano:estado.ano,ultima:estado.temporadas.at(-1),recentes:estado.ultimasOfertas||[]});
 const contrato=situacaoContratoExpress(estado,atual),renovacao=propostaRenovacaoExpress({estado:{...estado,contrato},clube:atual});
 const emprestimoOferta=ofertaEmprestimoExpress({perfil,atual,clubes,ligas:cat.ligas,ano:estado.ano,ultima:estado.temporadas.at(-1),contrato});
 return {...estado,contrato,renovacao,emprestimoOferta,etapa:'mercado',ofertas,ultimasOfertas:ofertas.map(o=>o.clube)};
 }
 if(etapa==='mercado'&&acao.tipo==='emprestimo'){
  const o=estado.emprestimoOferta;
  if(!o||o.clube!==acao.clube||estado.emprestimo||estado.contrato?.clube!==estado.clube||estado.contrato.fim<estado.ano+2)return estado;
  const emprestimo={origem:estado.clube,destino:o.clube,inicio:estado.ano,fim:estado.ano+1,contratoOrigem:{...estado.contrato}};
  return {...estado,clube:o.clube,contrato:contratoExpress({perfil,clube:{nome:o.clube},ano:estado.ano,origem:'emprestimo',oferta:o}),emprestimo,emprestimoOferta:null,retornoEmprestimo:null,renovacao:null,etapa:'decisao',ofertas:[],transferencias:[...estado.transferencias,{ano:estado.ano,clube:o.clube,origem:estado.clube,tipo:'emprestimo'}]};
 }
 if(etapa==='mercado'&&acao.tipo==='clube'){
 if(acao.clube===estado.clube){
  const atual=clubesAtuais(estado,cat).find(c=>c.nome===estado.clube);
  const renovacao=estado.renovacao||propostaRenovacaoExpress({estado,clube:atual});
  if(renovacao.obrigatorio&&estado.ofertas.length)return estado;
  const contrato=renovacao.contrato||situacaoContratoExpress(estado,atual);
  return {...estado,contrato:contrato.fim<=estado.ano?contratoExpress({perfil,clube:atual,ano:estado.ano,origem:'emergencial',oferta:{duracao:1}}):contrato,renovacao:null,emprestimoOferta:null,retornoEmprestimo:null,etapa:'decisao',ofertas:[]};
 }
 const o=estado.ofertas.find(x=>x.clube===acao.clube);if(!o)return estado;
 return {...estado,clube:o.clube,contrato:contratoExpress({perfil,clube:{nome:o.clube},ano:estado.ano,oferta:o}),renovacao:null,emprestimoOferta:null,retornoEmprestimo:null,perfil:{...perfil,exClubes:[...new Set([...(perfil.exClubes||[]),estado.clube])]},etapa:'decisao',ofertas:[],transferencias:[...estado.transferencias,{ano:estado.ano,clube:o.clube,origem:estado.clube}]};
 }
 return estado;
}
