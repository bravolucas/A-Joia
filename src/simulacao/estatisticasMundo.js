import {placarCampoHistoria} from './regrasPartidaHistoria.js';
import {jogosLigaComRegistrosHistoria} from '../treinador/autoriaPartidaHistoria.js';
import {chaveLances,compactarLances,completarDetalhesLances,atuacaoDoAtleta} from './lancesMundo.js';
import {jogosDaCampanha,torneiosDaEdicao} from '../competicoes/jogosCampanha.js';
import {LIGAS} from '../dados/data.js';
import {geradorTecnico} from '../treinador/momentosTecnico.js';
import {setorJogador} from './forcaEquipe.js';
import {ehClassico} from './classicos.js';
import {registrarHistoricoTemporada,creditarTitulosAtleta} from './historicoJogadorMundo.js';
const chaveJogo=(nome,j)=>`${nome}|${j.casa}|${j.fora}|${j.golsCasa}|${j.golsFora}`;
function participacoesUsuario(card){
 const mapa=new Map(),competicoes=new Set();
 const inserir=(nome,j,stats)=>{const k=chaveJogo(nome,j);if(!mapa.has(k))mapa.set(k,[]);mapa.get(k).push(stats);competicoes.add(nome);};
 const liga=LIGAS[card.ligaId]?.nome;
 for(const j of card.jogosLista||[]){if(!liga)continue;const presente=!j.suspenso&&!j.descansou&&!j.naoEscalado;inserir(liga,{casa:j.casa?card.clube:j.adversario,fora:j.casa?j.adversario:card.clube,golsCasa:j.casa?j.golsMeu:j.golsAdv,golsFora:j.casa?j.golsAdv:j.golsMeu},{presente,gols:presente?j.golsMinha||0:0,assist:presente?j.assistMinha||0:0});}
 for(const j of card.partidasCompeticoes||[])if(!j.selecao)inserir(j.competicao,j,{presente:true,gols:j.gols||0,assist:j.assist||0});
 return {mapa,competicoes};
}
const vazio=()=>({jogos:0,gols:0,assist:0,defesas:0,cleanSheets:0,golsSofridos:0,jogosClassicos:0,golsClassicos:0});
function escolher(lista,rng,peso){const total=lista.reduce((s,p)=>s+peso(p),0);let sorteio=rng()*total;return lista.find(p=>(sorteio-=peso(p))<0)||lista.at(-1);}
/** As estatísticas principais dos atletas do mundo vêm dos placares salvos.
 * Os números já conquistados pelo usuário são reservados antes de distribuir
 * os demais gols do clube entre seus companheiros. */
export function estatisticasDasPartidas(mundo,antes,card,seed='mundo',{zerarSemPartidas=false,clubesLegados=[],arquivarLances=false,separarClubesHistoria=false}={}){
 if(!mundo?.jogadores||!antes?.jogadores)return mundo;
 const chaveAtleta=id=>separarClubesHistoria?String(id):id;
 const originais=new Map(antes.jogadores.map(p=>[chaveAtleta(p.id),p]));
 const baseAnterior=new Map();
 if(separarClubesHistoria)for(const a of Object.values(antes.academiasV2||{}))for(const p of a.candidatos||[]){
  const id=chaveAtleta(p.id);if(!originais.has(id)){baseAnterior.set(id,p);originais.set(id,p);}
 }
 const times=new Map(),linhas=new Map(),clubesPorAtleta=new Map(),posicoes={GOL:1,DEF:4,MEI:3,ATA:3};
 for(const p of antes.jogadores){if(p.aposentado)continue;if(!times.has(p.clubeNome))times.set(p.clubeNome,[]);times.get(p.clubeNome).push(p);}
 const emprestados=new Set(Object.values(card.classificacoesMundo||{}).flatMap(t=>
  (t.decisoes||[]).filter(e=>e.tipo==='emprestimo').map(e=>String(e.atleta))));
 const competicoes=Object.entries(card.classificacoesMundo||{}).map(([liga,t])=>({nome:LIGAS[liga]?.nome||liga,jogos:liga===card.liga?jogosLigaComRegistrosHistoria(t.jogos,card.confrontos):t.jogos||[]}));
 for(const t of torneiosDaEdicao(card))competicoes.push({nome:t.nome,tipo:t.tipo,jogos:jogosDaCampanha(t)});
 const cobertos=new Set(competicoes.flatMap(t=>t.jogos.flatMap(j=>[j.casa,j.fora])));
 const woInicial=j=>j.dinamicaHistoria?.encerramento?.antesDoInicio||j.sumula?.some(f=>f?.woInicialHistoria);
 const clubesWO=new Set(),clubesComPartida=new Set();
 if(separarClubesHistoria)for(const t of competicoes)for(const j of t.jogos){if(!Number.isFinite(j.golsCasa)||!Number.isFinite(j.golsFora))continue;const destino=woInicial(j)?clubesWO:clubesComPartida;destino.add(j.casa);destino.add(j.fora);}
 const legados=new Set(clubesLegados);
 const usuario=participacoesUsuario(card);
 const arquivo={};
 // As linhas por clube/competição são temporárias; só persistimos divisões de atletas multi-clube.
 const linha=(id,nome,clube)=>{if(!linhas.has(id))linhas.set(id,new Map());const comps=linhas.get(id),chave=separarClubesHistoria?JSON.stringify([nome,clube]):nome;if(!comps.has(chave))comps.set(chave,{nome,...(separarClubesHistoria?{clube}:{}),...vazio()});return comps.get(chave);};
 const marcarClube=(id,nome,clube)=>{if(!clubesPorAtleta.has(id))clubesPorAtleta.set(id,new Set());clubesPorAtleta.get(id).add(`${nome}|${clube}`);};
 const unicas=[...new Map(competicoes.map(t=>[t.nome,t])).values()];
 for(const comp of unicas){
  const rng=geradorTecnico(`${seed}|${card.ano}|${comp.nome}|estatisticas-principais`);
  const registros=[];
  const reserva={...(card.porCompeticao||[]).find(t=>t.nome===comp.nome)};
  for(const jogo of comp.jogos){
   if(!Number.isFinite(jogo.golsCasa)||!Number.isFinite(jogo.golsFora)||woInicial(jogo))continue;
   const lados=arquivarLances?[null,null]:null;
   const participacao=usuario.mapa.get(chaveJogo(comp.nome,jogo))?.shift();
   const placarCampo=placarCampoHistoria(jogo);
   for(const [clube,gols,sofridos,ficha,lado]of [[jogo.casa,placarCampo.golsCasa,placarCampo.golsFora,jogo.sumula?.[0],0],[jogo.fora,placarCampo.golsFora,placarCampo.golsCasa,jogo.sumula?.[1],1]]){
    // A fully simulated AI side is authoritative. Do not assign its goals again.
    const salvo=jogo.lancesAtletas?.[lado];
    if(salvo&&((jogo.partidaId&&jogo.escalacao?.clube===clube)||!(clube===card.clube&&(card.posicao||usuario.competicoes.has(comp.nome)||(card.porCompeticao||[]).some(t=>t.nome===comp.nome))))){
     const classico=ehClassico(jogo.casa,jogo.fora);
     if(lados)lados[lado]=salvo;
     for(const k of salvo.ids){
      const id=String(k),atuacao=atuacaoDoAtleta(salvo,id);
      if(emprestados.has(id)||separarClubesHistoria)marcarClube(id,comp.nome,clube);
      const st=linha(id,comp.nome,clube);st.jogos++;st.gols+=atuacao.gols;st.assist+=atuacao.assistencias;
      if(salvo.cartoes){st.amarelos=(st.amarelos||0)+atuacao.amarelos;st.vermelhos=(st.vermelhos||0)+atuacao.vermelhos;}
      if(atuacao.defesas!=null){st.defesas+=atuacao.defesas;st.cleanSheets+=atuacao.cleanSheets||0;st.golsSofridos+=atuacao.golsSofridos??sofridos;}
      if(classico){st.jogosClassicos++;st.golsClassicos+=atuacao.gols;}
     }
     continue;
    }
    const elenco=(times.get(clube)||[]).filter(p=>comp.tipo!=='copinha'||p.idade<=20);if(!elenco.length&&!(separarClubesHistoria&&Array.isArray(ficha?.minutos)))continue;
    const participantes=[];
    if(ficha){
     const vistos=new Set();
     for(let i=0;i<(ficha.minutos||[]).length;i+=2){
      const k=chaveAtleta(ficha.minutos[i]),atleta=originais.get(k);
      if(separarClubesHistoria){if(vistos.has(k)||!Number.isFinite(ficha.minutos[i+1])||ficha.minutos[i+1]<=0)continue;vistos.add(k);}
      if(atleta)participantes.push(atleta);
     }
    }else for(const [setor,vagas]of Object.entries(posicoes))participantes.push(...elenco.filter(p=>setorJogador(p)===setor&&!(separarClubesHistoria&&p.chegadaIntermediariaHistoria?.ano===card.ano)).map(p=>({p,peso:p.ovr+rng()*10})).sort((a,b)=>b.peso-a.peso).slice(0,Math.max(0,vagas-(clube===card.clube&&participacao?.presente&&setorJogador({posicao:card.posicao})===setor?1:0))).map(x=>x.p));
    const stats=new Map(),classico=ehClassico(jogo.casa,jogo.fora);
    for(const p of participantes){const k=String(p.id);if(emprestados.has(k)||separarClubesHistoria)marcarClube(k,comp.nome,clube);const s=linha(k,comp.nome,clube);s.jogos++;if(classico)s.jogosClassicos=(s.jogosClassicos||0)+1;stats.set(k,s);}
    if(!participantes.length)continue;
    const detalhes=arquivarLances?{ids:participantes.map(p=>String(p.id)),gols:[],goleiro:null}:null;
    if(detalhes)lados[clube===jogo.casa?0:1]=detalhes;
    const goleiro=participantes.find(p=>p.posicao==='GOL');
    if(goleiro){const s=stats.get(String(goleiro.id));s.golsSofridos+=sofridos;const defesas=Math.floor(1+rng()*6);s.defesas+=defesas;s.cleanSheets+=sofridos===0?1:0;if(detalhes)detalhes.goleiro=[String(goleiro.id),defesas,sofridos===0?1:0];}
    const campo=participantes.filter(p=>p.posicao!=='GOL');if(!campo.length)continue;
    const detalhada=usuario.competicoes.has(comp.nome);
    const seusGols=clube===card.clube?Math.min(gols,(detalhada?participacao?.gols:reserva.gols)||0):0;
    const suasAssist=clube===card.clube?Math.min(Math.max(0,gols-seusGols),(detalhada?participacao?.assist:reserva.assist)||0):0;
    reserva.gols=(reserva.gols||0)-seusGols;reserva.assist=(reserva.assist||0)-suasAssist;
    for(let gol=0;gol<gols;gol++){
     const autor=gol<seusGols?null:escolher(campo,rng,p=>({ATA:7,MEI:3,DEF:1}[setorJogador(p)]||1)*Math.max(1,p.ovr-30));
     if(autor){const s=stats.get(String(autor.id));s.gols++;if(classico)s.golsClassicos=(s.golsClassicos||0)+1;}
     const idAutor=autor?String(autor.id):'voce';
     if(gol>=seusGols&&gol<seusGols+suasAssist){if(detalhes)detalhes.gols.push([idAutor,'voce']);continue;}
     const parceiros=campo.filter(p=>p.id!==autor?.id);
     let assist=null;
     if(parceiros.length&&rng()<.72){const garcom=escolher(parceiros,rng,p=>({ATA:3,MEI:6,DEF:2}[setorJogador(p)]||1)*Math.max(1,p.ovr-30));stats.get(String(garcom.id)).assist++;assist=String(garcom.id);}
     if(detalhes)detalhes.gols.push([idAutor,assist]);
    }
   }
   if(lados?.some(Boolean)){
    const detalheRng=geradorTecnico(`${seed}|${card.ano}|${comp.nome}|${chaveLances(jogo)}|${registros.length}|detalhes`);
    lados.forEach((d,i)=>{if(d&&d!==jogo.lancesAtletas?.[i])completarDetalhesLances(d,jogo.sumula?.[i],i?jogo.golsFora:jogo.golsCasa,i?jogo.golsCasa:jogo.golsFora,detalheRng);});
    registros.push([chaveLances(jogo),lados]);
   }
  }
  if(registros.length)arquivo[comp.nome]=compactarLances(registros);
 }
 const campeoes=card.campeoesCalendarioMundo||[];
 // O elenco profissional antes da virada anual é a fonte de vínculo, não
 // o elenco após transferências, aposentadorias e promoções da nova temporada.
 const elencoCampeao=new Map();
 const vincular=(id,nome,clube)=>{id=String(id);if(!elencoCampeao.has(id))elencoCampeao.set(id,new Set());elencoCampeao.get(id).add(`${nome}|${clube}`);};
 if(separarClubesHistoria){
  const porNome=new Map(unicas.map(comp=>[comp.nome,comp]));
  for(const titulo of campeoes){
   if(!['liga','copa','continental','mundial','estadual'].includes(titulo.tipo)||titulo.ano!==card.ano)continue;
   const jogos=(porNome.get(titulo.nome)?.jogos||[]).filter(j=>Number.isFinite(j.golsCasa)&&Number.isFinite(j.golsFora)&&(j.casa===titulo.clube||j.fora===titulo.clube));
   if(!jogos.length)continue;
   for(const p of times.get(titulo.clube)||[]){
    // Reforço intermediário não ganha copa retroativa. Para liga concluída
    // ao fim da temporada, o profissional ainda vinculado integra o elenco.
    if(p.chegadaIntermediariaHistoria?.ano===card.ano&&titulo.tipo!=='liga')continue;
    vincular(p.id,titulo.nome,titulo.clube);
   }
   for(const j of jogos){
    const folha=j.escalacao;
    if(folha?.clube!==titulo.clube)continue;
    // Escalado ou relacionado no banco, mesmo sem entrar em campo.
    for(const p of [...(folha.titulares||[]).map(v=>v.jogador),...(folha.banco||[])]){
     if(p?.id!=null&&originais.has(chaveAtleta(p.id)))vincular(p.id,titulo.nome,titulo.clube);
    }
   }
  }
 }
 const premiar=j=>creditarTitulosAtleta(j,campeoes,mundo.temporada,clubesPorAtleta.get(String(j.id)),elencoCampeao.get(String(j.id)));
 const atualizar=p=>{
  const original=originais.get(chaveAtleta(p.id));
  if(original?.aposentado)return p;
  const membroCampeao=elencoCampeao.has(String(p.id));
  if(legados.has(original?.clubeNome)){const atual={...p,origemEstatisticas:'projecao-legada'};delete atual.porCompeticao;return atual;}
  const comps=linhas.get(String(p.id)),chegada=separarClubesHistoria&&original?.chegadaIntermediariaHistoria?.ano===card.ano;if(!comps&&!chegada&&!membroCampeao&&!(clubesWO.has(original?.clubeNome)&&!clubesComPartida.has(original?.clubeNome))&&(!zerarSemPartidas||!cobertos.has(original?.clubeNome)))return p;
  const linhasClube=[...(comps?.values()||[])];
  const clubes=new Map(),compiladas=new Map();
  if(separarClubesHistoria)for(const row of linhasClube){
   if(!clubes.has(row.clube))clubes.set(row.clube,{clube:row.clube,...vazio()});
   if(!compiladas.has(row.nome))compiladas.set(row.nome,{nome:row.nome,...vazio()});
   for(const destino of [clubes.get(row.clube),compiladas.get(row.nome)]){for(const k of Object.keys(vazio()))destino[k]+=row[k];if(Number.isFinite(row.amarelos)){destino.amarelos=(destino.amarelos||0)+row.amarelos;destino.vermelhos=(destino.vermelhos||0)+(row.vermelhos||0);}}
  }
  const porCompeticao=separarClubesHistoria?[...compiladas.values()]:linhasClube,total=porCompeticao.reduce((s,t)=>{for(const k of Object.keys(s))s[k]+=t[k];return s;},vazio());
  const carreira={...p.carreira};for(const k of ['jogos','gols','assist','defesas','cleanSheets','golsSofridos'])carreira[k]=Math.max(0,(original?.carreira?.[k]||0)+total[k]);
  if(porCompeticao.some(t=>Number.isFinite(t.amarelos)))for(const chave of ['amarelos','vermelhos']){total[chave]=porCompeticao.reduce((s,t)=>s+(t[chave]||0),0);carreira[chave]=(original?.carreira?.[chave]||0)+total[chave];}
  const atualizado={...p,...total,carreira,porCompeticao,origemEstatisticas:'partidas'};
  if(separarClubesHistoria){delete atualizado.porClubeTemporada;if(clubes.size>1||(chegada&&clubes.size===1&&!clubes.has(original?.clubeNome)))atualizado.porClubeTemporada=[...clubes.values()].map(({clube,jogos,gols,assist})=>[clube,jogos,gols,assist]);}
  // O motor anual registra a linha do tempo antes de conhecer os placares.
  // Ao substituir projeções pelas estatísticas reais da temporada, sincronize
  // o registro mantendo clube, idade e OVR de origem (pré-transferência).
  const registro=p.historicoTemporadas?.find(r=>Array.isArray(r)&&r[0]===mundo.temporada);
  if(!registro&&(!separarClubesHistoria||!atualizado.porClubeTemporada)&&!baseAnterior.has(chaveAtleta(p.id)))return premiar(atualizado);
  if(!registro)return premiar({...atualizado,historicoTemporadas:registrarHistoricoTemporada(atualizado,{temporada:mundo.temporada,ano:card.ano,clube:original?.clubeNome||atualizado.porClubeTemporada?.[0]?.[0]||atualizado.clubeNome,liga:original?.liga,idadeInicial:original?.idade,ovrInicial:original?.ovr})});
  return premiar({...atualizado,historicoTemporadas:registrarHistoricoTemporada(atualizado,{
    temporada:registro[0],ano:registro[1],clube:registro[2],
    liga:registro[3],idadeInicial:registro[4],ovrInicial:registro[5],
  })});
 };
 const jogadores=mundo.jogadores.map(atualizar);
 // Só os jovens com participação comprovada entram no histórico profissional.
 // Não entram no cadastro de profissionais nem nas distribuições genéricas da IA.
 let base={};
 if(separarClubesHistoria&&baseAnterior.size){
  const profissionais=new Set(jogadores.map(p=>chaveAtleta(p.id))),retidos=new Set();
  const academias=Object.fromEntries(Object.entries(mundo.academiasV2||{}).map(([nome,a])=>[nome,{...a,candidatos:(a.candidatos||[]).map(p=>{
   const id=chaveAtleta(p.id);retidos.add(id);
   return baseAnterior.has(id)&&(linhas.has(String(id))||elencoCampeao.has(String(id)))&&!profissionais.has(id)?atualizar(p):p;
  })}]));
  // Um jovem dispensado ao envelhecer ainda conserva o histórico comprovado.
  const arquivoBase={...mundo.historicoBaseTemporariaHistoria};
  for(const [id,p] of baseAnterior)if(!profissionais.has(id)&&!retidos.has(id)&&(linhas.has(String(id))||elencoCampeao.has(String(id))||p.historicoTemporadas?.length)){
   arquivoBase[id]=linhas.has(String(id))||elencoCampeao.has(String(id))?atualizar(p):p;
  }
  for(const id of profissionais)delete arquivoBase[id];
  for(const id of retidos)delete arquivoBase[id];
  base={academiasV2:academias,...(Object.keys(arquivoBase).length||mundo.historicoBaseTemporariaHistoria?{historicoBaseTemporariaHistoria:arquivoBase}:{})};
 }
 return {...mundo,...base,...(arquivarLances?{lancesTemporada:{ano:card.ano,competicoes:arquivo}}:{}),jogadores};
}
