import {prepararChancesF46} from './eventosBolasParadasF46.js';
import {simularPosseMinutoF3} from './posseDuelosF3.js';
import {validarPlanoTaticoF4} from '../treinador/planoTaticoF4.js';
import {fatoresConversaoF3} from './momentosAtributosF3.js';
import {perfilCalibracaoHistoria} from './calibracaoHistoria.js';
import {overEmCampoHistoria,desgasteAdicionalHistoria,condicaoDurantePartidaHistoria} from '../treinador/condicaoFisicaHistoria.js';
import {simularFinalizacoesHistoria} from './finalizacoesHistoria.js';
import {taxasPartidaTecnico} from './motorPartidaTecnico.js';
import {geradorTecnico} from '../treinador/momentosTecnico.js';
import {participacaoPartidaHistoria} from '../treinador/participacaoPartidaHistoria.js';
import {setorJogador} from './forcaEquipe.js';
import {projetarImprovisoHistoria} from '../treinador/improvisacaoHistoria.js';
import {podeAtuarNaVaga} from './escalacaoApta.js';
import {vagaEmMinutoHistoria} from './papeisPartidaHistoria.js';
import {saldoTrocasHistoria,placarAdministrativoHistoria} from './regrasPartidaHistoria.js';
import {classificarLesaoHistoria} from '../treinador/departamentoMedicoHistoria.js';

// Parâmetros de design versionados. Não representam regras oficiais de liga.
export const PARAMETROS_DISCIPLINA_HISTORIA=Object.freeze({amareloPorMinuto:.022,vermelhoPorMinuto:.00055,repeticaoAmarelo:.4,ataqueExpulsao:.74,defesaExpulsao:1.3,cartaoGoleiro:.035,lesaoPorMinuto:.0007});
const limitar=(n,a,b)=>Math.max(a,Math.min(b,n));
const ativos=(lista,minuto)=>lista.filter(p=>p.inicio<=minuto&&p.fim>=minuto&&!p.expulso&&!p.lesionado);
const pesos={GOL:[0,1.2],DEF:[.25,1],MEI:[.65,.6],ATA:[1,.2]};
const peso=(p,minuto)=>pesos[setorJogador({posicao:vagaEmMinutoHistoria(p,minuto)})];
const anonimos=()=>['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'].map((vaga,slot)=>({slot,vaga,inicio:1,fim:90,amarelos:0}));

export function criarEstadoDinamicoHistoria({escalacao,escalacaoAdversariaHistoria,semente,pro,contra,manual=false,regraTrocasHistoria,calibracaoHistoria,pilotoAtributosF3=false,pilotoPosseF3=false,planosTaticosF4=null,bolasParadasF46=null}){
 escalacao=structuredClone(escalacao??null);
 const titulares=[...new Map((escalacao?.titulares||[]).filter(t=>t.jogador?.id!=null).map(t=>[
  String(t.jogador.id),{...t.jogador,id:String(t.jogador.id),vaga:t.vaga},
 ])).values()];
 const adversarioConfirmado=escalacaoAdversariaHistoria?.cadastroConfirmadoHistoria===true;
 const rivais=adversarioConfirmado?[...new Map(escalacaoAdversariaHistoria.titulares.filter(t=>t.jogador?.id!=null).map(t=>[String(t.jogador.id),{...t.jogador,id:String(t.jogador.id),vaga:t.vaga,inicio:1,fim:90,amarelos:0}])).values()]:anonimos();
 const planos={};
 if(pilotoPosseF3===true){for(const [lado,lista] of [['pro',titulares],['contra',rivais]]){const p=validarPlanoTaticoF4(planosTaticosF4?.[lado],lista.map(x=>x.id));if(p)planos[lado]=p;}}
 const plano=participacaoPartidaHistoria({escalacao,partidaId:semente,finalizacoes:[]},titulares);
 return {versao:1,...(bolasParadasF46?{bolasParadasF46:structuredClone(bolasParadasF46)}:{}),...(pilotoPosseF3===true?{pilotoPosseF3:true,posseF3:[],planosTaticosF4:planos}:{}),...(pilotoAtributosF3===true?{pilotoAtributosF3:true}:{}),semente:String(semente??'partida'),pro:pro||escalacao?.clube||'Equipe',contra:contra||'Adversário',escalacao,
  participantes:titulares.map(p=>({...p,inicio:1,fim:90,titular:true,amarelos:0})),
  genericosPro:titulares.length||escalacao?.cadastroConfirmadoHistoria?[]:anonimos(),oponentes:rivais,...(adversarioConfirmado?{adversarioConfirmadoHistoria:true,numeroInicialAdversarioHistoria:rivais.length}:{}),
  ...(regraTrocasHistoria?{regraTrocasHistoria}:{}),...(perfilCalibracaoHistoria(calibracaoHistoria)?{calibracaoHistoria:perfilCalibracaoHistoria(calibracaoHistoria)}:{}),plano:manual?[]:plano.substituicoes,substituicoes:[],disciplina:[],periodos:[],ate:0,...(manual?{manual:true,intervencoes:[]}: {})};
}

// Diferença entre o substituto em campo e o ocupante inicial da mesma vaga.
// Expulsões têm um efeito separado, aplicado de maneira simétrica às equipes.
export function taxasDinamicasHistoria(taxas,estado,minuto,config=PARAMETROS_DISCIPLINA_HISTORIA){
 let ataque=0,defesa=0;
 for(const troca of estado.substituicoes){
  const entrou=estado.participantes.find(p=>p.id===troca.entra.id),saiu=estado.participantes.find(p=>p.id===troca.sai.id);
  if(!entrou||!saiu||entrou.inicio>minuto)continue;
  let atual=entrou,raiz=saiu;
  if(atual.fim<minuto||atual.expulso||atual.lesionado)continue;
  // Uma cadeia A→B→C compara C ao titular A, não ao reserva B.
  const vistos=new Set([atual.id]);
  while(raiz&&!vistos.has(raiz.id)){
   vistos.add(raiz.id);const anterior=estado.substituicoes.find(t=>t.entra.id===raiz.id&&t.minuto<=minuto);
   if(!anterior)break;const anteriorAtleta=estado.participantes.find(p=>p.id===anterior.sai.id);if(!anteriorAtleta)break;raiz=anteriorAtleta;
  }
  const [pa,pd]=peso(atual,minuto),delta=overEmCampoHistoria(atual)-overEmCampoHistoria(raiz);
  ataque+=delta*pa/5;defesa+=delta*pd/6;
 }
 // O desgaste desde a entrada é adicional ao perfil inicial e ao delta da troca.
 for(const p of ativos(estado.participantes,minuto)){
  const queda=desgasteAdicionalHistoria(p,minuto)/10;
  const [pa,pd]=peso(p,minuto);ataque-=queda*pa/5;defesa-=queda*pd/6;
 }
 const instrucoes=estado.intervencoes||[];let tatica;
 for(let i=instrucoes.length-1;i>=0;i--)if(instrucoes[i].minuto<=minuto){tatica=instrucoes[i].estilo;break;}
 // Fazer cera (a partir dos 70'): o jogo esfria, menos chances para os dois lados.
 const fatores=tatica==='atacar'?{pro:1.12,contra:1.12}:tatica==='proteger'?{pro:.88,contra:.84}:tatica==='cera'?{pro:.75,contra:.8}:{pro:1,contra:1};
 const pre=estado.prelecaoHistoria&&minuto>=estado.prelecaoHistoria.minuto&&minuto<=estado.prelecaoHistoria.ate?estado.prelecaoHistoria:null;
 if(pre){fatores.pro*=pre.pro;fatores.contra*=pre.contra;}
 const faltasIniciais=estado.escalacao?.cadastroConfirmadoHistoria?Math.max(0,11-estado.participantes.filter(p=>p.titular).length):0;
 const faltasAdversario=estado.adversarioConfirmadoHistoria?Math.max(0,11-estado.numeroInicialAdversarioHistoria):0;
 const improviso=lado=>(lado==='pro'?(estado.participantes.length?estado.participantes:estado.genericosPro):estado.oponentes).some(p=>p.inicio<=minuto&&p.fim>=minuto&&!p.expulso&&!p.lesionado&&Number.isInteger(p.goleiroDesde)&&p.goleiroDesde<=minuto)?1.35:1;
 let meus=0,deles=0;
 for(const e of estado.disciplina)if(e.tipo==='vermelho'&&e.minuto<=minuto){if(e.equipe==='pro')meus++;else if(e.equipe==='contra')deles++;}
 return {
  pro:limitar(taxas.pro*Math.exp(.025*limitar(ataque,-8,8))*config.ataqueExpulsao**(meus+faltasIniciais)*config.defesaExpulsao**(deles+faltasAdversario)*fatores.pro*improviso('contra'),0,5.5),
  contra:limitar(taxas.contra*Math.exp(-.025*limitar(defesa,-8,8))*config.ataqueExpulsao**(deles+faltasAdversario)*config.defesaExpulsao**(meus+faltasIniciais)*fatores.contra*improviso('pro'),0,5.5),
 };
}
// Conversa no intervalo (preleção): uma por partida, só no minuto 45 do modo manual.
// O efeito depende do placar do intervalo e vale para o 2º tempo (46–90).
const PRELECAO_HISTORIA = Object.freeze({
  vencendo: {elogiar: [1.03, 1], acalmar: [1, .96], cobrar: [.97, 1.02], motivar: [1.02, 1]},
  empatando: {elogiar: [1, 1], acalmar: [.98, .97], cobrar: [1.03, 1], motivar: [1.05, 1]},
  perdendo: {elogiar: [.96, 1], acalmar: [.97, .97], cobrar: [1.06, 1], motivar: [1.04, 1]},
});
export function efeitoPrelecaoHistoria(tom, {pro, contra}) {
  const situacao = pro > contra ? 'vencendo' : pro < contra ? 'perdendo' : 'empatando';
  const f = PRELECAO_HISTORIA[situacao][tom];
  return f ? {situacao, pro: f[0], contra: f[1]} : null;
}
export function definirPrelecaoHistoria(estado, tom, placar) {
  if (!estado?.manual || estado.ate !== 45 || estado.prelecaoHistoria) throw new Error('A conversa no vestiário só acontece no intervalo, uma vez.');
  const ef = efeitoPrelecaoHistoria(tom, placar || {});
  if (!ef || !Number.isInteger(placar?.pro) || !Number.isInteger(placar?.contra)) throw new Error('Conversa indisponível.');
  return {...estado, prelecaoHistoria: {minuto: 46, ate: 90, tom, ...ef}};
}
// Uma decisão de interface só pode agir no próximo minuto ainda não resolvido.
// Manual e automático são políticas distintas; não se misturam listas de trocas.
export function podeSubstituirHistoria(escalacao,entra,vaga){
 if(!entra||!vaga)return false;
 return escalacao?.emergenciaPosicionalHistoria===true||((vaga==='GOL')===(entra.posicao==='GOL')&&podeAtuarNaVaga(entra,vaga));
}
const atletaNaVaga=(estado,entra,vaga)=>estado.escalacao?.emergenciaPosicionalHistoria?projetarImprovisoHistoria(entra,vaga):entra;
export function programarTrocaManualHistoria(estado,saiId,entraId){
 if(!estado?.manual||estado.ate<0||estado.ate>=(estado.limiteManual??90))throw new Error('Janela de substituição indisponível.');
 const minuto=estado.ate+1;
 const sai=ativos(estado.participantes,Math.max(1,estado.ate)).find(p=>p.id===String(saiId));
 const entra=estado.escalacao?.banco?.find(p=>String(p.id)===String(entraId));
 if(!sai||!entra||!podeSubstituirHistoria(estado.escalacao,entra,vagaEmMinutoHistoria(sai,Math.max(1,estado.ate)))||
  estado.participantes.some(p=>p.id===String(entraId))||
  estado.plano.some(t=>t.minuto>estado.ate&&(t.sai.id===String(saiId)||t.entra.id===String(entraId))))throw new Error('Substituição inválida.');
 if(!saldoTrocasHistoria(estado,minuto,{incluirPlano:true}).podeTrocar)throw new Error('Limite de substituições ou janelas.');
 return {...estado,plano:[...estado.plano,{tipo:'substituicao',time:estado.pro,minuto,manual:true,
  sai:{id:sai.id,nome:sai.nome},entra:{id:String(entra.id),nome:entra.nome},descricao:`Entra ${entra.nome} · Sai ${sai.nome}`}]};
}
export function definirTaticaManualHistoria(estado,estilo){
 if(!estado?.manual||estado.ate<0||estado.ate>=(estado.limiteManual??90)||!['manter','atacar','proteger','cera'].includes(estilo)||(estilo==='cera'&&estado.ate<70))throw new Error('Instrução indisponível.');
 const minuto=estado.ate+1;
 return {...estado,intervencoes:[...(estado.intervencoes||[]).filter(e=>e.minuto!==minuto),{minuto,estilo}]};
}
// Decisão determinística em pontos fixos; preserva uma troca para emergência.
function programarTrocaAuxiliarHistoria(estado,minuto){
 const mandato=estado.auxiliarTrocasHistoria;
 if(!estado.manual||!mandato?.ativo||mandato.politica!=='desgaste-prudente'||![46,61,76,106].includes(minuto)||estado.plano.some(t=>t.minuto===minuto))return;
 const anterior=minuto-1,snapshot={...estado,ate:anterior};
 const saldo=saldoTrocasHistoria(snapshot,minuto,{incluirPlano:true});
 if(!saldo.podeTrocar||saldo.trocasRestantes<=1||(![46,106].includes(minuto)&&saldo.janelasRestantes<=1))return;
 const pares=[];
 for(const sai of ativos(estado.participantes,anterior)){
  const vaga=vagaEmMinutoHistoria(sai,anterior),condicao=condicaoDurantePartidaHistoria(sai,anterior);
  if(vaga==='GOL'||!Number.isFinite(condicao)||condicao>72)continue;
  for(const entra of estado.escalacao?.banco||[]){
   if(entra.posicao==='GOL'||!podeAtuarNaVaga(entra,vaga)||estado.participantes.some(p=>p.id===String(entra.id))||estado.plano.some(t=>t.minuto>=minuto&&(t.sai.id===sai.id||t.entra.id===String(entra.id))))continue;
   if(!Number.isFinite(entra.condicaoHistoria)||entra.condicaoHistoria<condicao+12)continue;
   const diferenca=overEmCampoHistoria(entra)-overEmCampoHistoria(sai);
   if(diferenca < -8)continue;
   const beneficio=(entra.condicaoHistoria-condicao)*.2+diferenca;
   if(beneficio<1)continue;
   pares.push({sai,entra,beneficio});
  }
 }
 pares.sort((a,b)=>b.beneficio-a.beneficio||a.sai.id.localeCompare(b.sai.id)||String(a.entra.id).localeCompare(String(b.entra.id)));
 const par=pares[0];if(!par)return;
 const n=programarTrocaManualHistoria(snapshot,par.sai.id,par.entra.id),troca=n.plano.at(-1);
 estado.plano=[...estado.plano,{...troca,manual:false,delegada:true,responsavel:mandato.responsavel,descricao:troca.descricao+' (auxiliar · desgaste)'}];
}
function aplicarTrocas(estado,minuto,fim){
 for(const troca of estado.plano.filter(t=>t.minuto===minuto)){
  const sai=ativos(estado.participantes,minuto).find(p=>p.id===troca.sai.id);
  const entra=estado.escalacao?.banco?.find(p=>String(p.id)===troca.entra.id);
  if(!sai||!entra||estado.participantes.some(p=>p.id===troca.entra.id))continue;
  if(!permiteTrocaHistoria(estado,minuto)||!podeSubstituirHistoria(estado.escalacao,entra,vagaEmMinutoHistoria(sai,minuto)))continue;
  sai.fim=minuto-1;
  const vaga=vagaEmMinutoHistoria(sai,minuto),projetado=atletaNaVaga(estado,entra,vaga);
  estado.participantes.push({...projetado,id:String(entra.id),vaga,inicio:minuto,fim,titular:false,amarelos:0});
  estado.substituicoes.push({...troca});
 }
}
// Motivo do cartão (ideia do LigaFoot). Sorteio próprio: não muda nenhum outro sorteio da partida.
export const MOTIVOS_CARTAO_HISTORIA=Object.freeze({
 amarelo:Object.freeze(['falta tática','entrada atrasada','reclamação com a arbitragem','puxão de camisa','retardar o reinício','simulação']),
 vermelho:Object.freeze(['entrada violenta','agressão','impedir chance clara de gol','mão na linha do gol'])
});
export function motivoCartaoHistoria(semente,minuto,equipe,tipo,vaga=null){
 const lista=MOTIVOS_CARTAO_HISTORIA[tipo];if(!lista)return null;
 const r=geradorTecnico(`${semente}|motivo-cartao-v1|${minuto}|${equipe}|${tipo}`)();
 // Goleiro não leva amarelo por simulação nem vermelho por mão na linha.
 const validos=vaga==='GOL'?lista.filter(m=>m!=='simulação'&&m!=='mão na linha do gol'):lista;
 return validos[Math.floor(r*validos.length)];
}
function aplicarDisciplina(estado,minuto,config){
 for(const equipe of ['pro','contra']){
  const lista=equipe==='pro'?(estado.participantes.length?estado.participantes:estado.genericosPro):estado.oponentes;
  const presentes=ativos(lista,minuto),campo=presentes.filter(p=>vagaEmMinutoHistoria(p,minuto)!=='GOL');
  const goleiro=presentes.find(p=>vagaEmMinutoHistoria(p,minuto)==='GOL');if(!presentes.length)continue;
  const rng=geradorTecnico(`${estado.semente}|disciplina-v1|${minuto}|${equipe}`);
  const n=rng();if(n>=config.amareloPorMinuto+config.vermelhoPorMinuto)continue;
  const sorteio=rng(),gk=geradorTecnico(`${estado.semente}|cartao-goleiro-v1|${minuto}|${equipe}`)();
  const p=goleiro&&(gk<(config.cartaoGoleiro??0)||!campo.length)?goleiro:campo[Math.floor(sorteio*campo.length)];if(!p)continue;
  const direto=n<config.vermelhoPorMinuto;
  if(!direto&&p.amarelos&&rng()>=config.repeticaoAmarelo)continue;
  const time=estado[equipe],atleta=p.id!=null?{id:p.id,nome:p.nome}:null;
  const evento=(tipo,descricao,extras={})=>estado.disciplina.push({tipo,minuto,equipe,time,atleta,slot:p.slot??null,descricao,...extras});
  const vaga=vagaEmMinutoHistoria(p,minuto);
  if(!direto){p.amarelos++;const motivo=motivoCartaoHistoria(estado.semente,minuto,equipe,'amarelo',vaga);evento('amarelo',`${p.nome||'Jogador da equipe'} · ${p.amarelos===2?'Segundo amarelo':'Cartão amarelo'} · ${motivo}`,{motivo});}
  if(direto||p.amarelos===2){
   p.expulso=true;p.fim=minuto-1;
   const motivo=direto?motivoCartaoHistoria(estado.semente,minuto,equipe,'vermelho',vaga):'segundo amarelo';
   evento('vermelho',`${p.nome||'Jogador da equipe'} · ${direto?`Expulsão direta · ${motivo}`:'Expulsão por segundo amarelo'}`,{segundoAmarelo:!direto,motivo});
  }
 }
}

function permiteTrocaHistoria(estado,minuto){
 return saldoTrocasHistoria(estado,minuto).podeTrocar;
}
function reservaAptaHistoria(estado,vaga){
 return (estado.escalacao?.banco||[]).filter(p=>p.id!=null&&!estado.participantes.some(x=>x.id===String(p.id))&&podeAtuarNaVaga(p,vaga)&&(vaga==='GOL')===(p.posicao==='GOL')).sort((a,b)=>overEmCampoHistoria(b)-overEmCampoHistoria(a)||String(a.id).localeCompare(String(b.id)))[0];
}
function trocaEmergencialHistoria(estado,sai,entra,vaga,minuto,fim,motivo){
 const troca={tipo:'substituicao',time:estado.pro,minuto,emergencial:true,motivo,sai:{id:sai.id,nome:sai.nome},entra:{id:String(entra.id),nome:entra.nome},descricao:`Entra ${entra.nome} · Sai ${sai.nome} (${motivo})`};
 sai.fim=minuto-1;
 estado.participantes.push({...atletaNaVaga(estado,entra,vaga),id:String(entra.id),vaga,inicio:minuto,fim,titular:false,amarelos:0});
 estado.substituicoes.push(troca);
 // Cancela só as decisões futuras incompatíveis; não apaga trocas executadas.
 estado.plano=estado.plano.filter(t=>t.minuto<=minuto||t.sai.id!==sai.id&&t.entra.id!==String(entra.id));
}
function aplicarLesaoHistoria(estado,minuto,fim,config){
 const campo=ativos(estado.participantes,minuto).filter(p=>p.inicio<minuto&&Number.isFinite(p.condicaoHistoria));
 if(!campo.length||!(config.lesaoPorMinuto>0))return;
 const rng=geradorTecnico(`${estado.semente}|lesao-v1|${minuto}`);
 const chance=rng();
 const p=campo[Math.floor(rng()*campo.length)],vaga=vagaEmMinutoHistoria(p,minuto);
 const condicao=Math.max(0,p.condicaoHistoria-desgasteAdicionalHistoria(p,minuto));
 const risco=Math.min(1,config.lesaoPorMinuto*(1+(100-condicao)/100*.75));
 if(chance>=risco)return;
 const recuperacao=classificarLesaoHistoria(geradorTecnico(`${estado.semente}|gravidade-lesao-v1|${minuto}|${p.id}`)());
 p.lesionado=true;p.fim=minuto-1;
 (estado.emergencias??=[]).push({tipo:'lesao',time:estado.pro,minuto,atleta:{id:p.id,nome:p.nome},recuperacao,descricao:`${p.nome} saiu lesionado · ${recuperacao.dias} dias estimados`});
 const reserva=reservaAptaHistoria(estado,vaga)??(estado.escalacao?.emergenciaPosicionalHistoria?(estado.escalacao.banco||[]).filter(p=>p.id!=null&&!estado.participantes.some(x=>x.id===String(p.id))).sort((a,b)=>overEmCampoHistoria(atletaNaVaga(estado,b,vaga))-overEmCampoHistoria(atletaNaVaga(estado,a,vaga))||String(a.id).localeCompare(String(b.id)))[0]:null);
 if(reserva&&permiteTrocaHistoria(estado,minuto))trocaEmergencialHistoria(estado,p,reserva,vaga,minuto,fim,'Lesão');
}
function recomporGoleiroHistoria(estado,minuto,fim){
 for(const equipe of ['pro','contra']){
  const lista=equipe==='pro'?(estado.participantes.length?estado.participantes:estado.genericosPro):estado.oponentes;
  const campo=ativos(lista,minuto);if(!campo.length||campo.some(p=>vagaEmMinutoHistoria(p,minuto)==='GOL'))continue;
  // Só reage à saída real do goleiro; uma folha inicial com vaga aberta não inventa atleta.
  if(!lista.some(p=>(p.vaga==='GOL'||Number.isInteger(p.goleiroDesde))&&(p.expulso||p.lesionado)))continue;
  const candidato=[...campo].sort((a,b)=>Number(b.inicio<minuto)-Number(a.inicio<minuto)||Number(setorJogador({posicao:b.vaga})==='DEF')-Number(setorJogador({posicao:a.vaga})==='DEF')||overEmCampoHistoria(b)-overEmCampoHistoria(a)||String(a.id??a.slot).localeCompare(String(b.id??b.slot)))[0];
  const reserva=equipe==='pro'&&candidato.id!=null?reservaAptaHistoria(estado,'GOL'):null;
  if(reserva&&permiteTrocaHistoria(estado,minuto))trocaEmergencialHistoria(estado,candidato,reserva,'GOL',minuto,fim,'Recomposição do gol');
  else{
   candidato.goleiroDesde=minuto;
   (estado.emergencias??=[]).push({tipo:'recomposicao',time:estado[equipe],minuto,atleta:candidato.id!=null?{id:candidato.id,nome:candidato.nome}:null,descricao:`${candidato.nome||'Jogador de linha'} assume o gol`});
  }
 }
}

/** Avança apenas o período solicitado. A prorrogação continua o estado dos 90'. */
export function simularDinamicaHistoria(taxas,rng,contexto={},opcoes={}){
 const {inicio=0,duracao=90,fator=1}=opcoes;
 if(!Number.isInteger(inicio)||!Number.isInteger(duracao)||inicio<0||duracao<1||inicio+duracao>120||!Number.isFinite(fator)||fator<=0)throw new Error('Período inválido.');
 const estado=contexto.estado?structuredClone(contexto.estado):criarEstadoDinamicoHistoria(contexto);
 if(estado.encerramento||estado.ate!==inicio)throw new Error('Período da partida encerrado ou fora de sequência.');
 const disciplina=opcoes.disciplina??(estado.calibracaoHistoria?{...PARAMETROS_DISCIPLINA_HISTORIA,...estado.calibracaoHistoria.disciplina}:PARAMETROS_DISCIPLINA_HISTORIA);
 const fim=inicio+duracao;
 for(const lista of [estado.participantes,estado.genericosPro,estado.oponentes])for(const p of lista)
  if(!contexto.estado||!p.expulso&&!p.lesionado&&p.fim===inicio)p.fim=fim;
 const finalizacoes=[];let pro=0,contra=0;const cachePosseF3=new Map();
 // Dados parciais de elenco não provam irregularidade inicial. Só aplica o
 // mínimo à equipe que iniciou com pelo menos sete jogadores identificados
 // (ou ao adversário abstrato com onze vagas simuladas).
 const inicial=estado.participantes.length?estado.participantes.filter(p=>p.titular).length:estado.genericosPro.length;
 const ladosWO=[...(estado.escalacao?.cadastroConfirmadoHistoria&&inicial<7?['pro']:[]),...(estado.adversarioConfirmadoHistoria&&estado.numeroInicialAdversarioHistoria<7?['contra']:[])];
 if(inicio===0&&ladosWO.length){
  estado.encerramento={tipo:'insuficiencia',antesDoInicio:true,minuto:0,lados:ladosWO,jogadores:{pro:inicial,contra:estado.oponentes.length}};
  for(const p of [...estado.participantes,...estado.oponentes])p.fim=0;
  (estado.emergencias??=[]).push({tipo:'encerramento',minuto:0,time:estado[ladosWO[0]],descricao:'W.O. — menos de sete jogadores elegíveis antes do início'});
  return {pro:0,contra:0,resultado:'E',finalizacoes:[],dinamicaHistoria:estado};
 }
 for(let minuto=inicio+1;minuto<=fim;minuto++){
  programarTrocaAuxiliarHistoria(estado,minuto);
  aplicarTrocas(estado,minuto,fim);
  aplicarDisciplina(estado,minuto,disciplina);
  aplicarLesaoHistoria(estado,minuto,fim,disciplina);
  recomporGoleiroHistoria(estado,minuto,fim);
  const atuais=taxasDinamicasHistoria(taxas,estado,minuto,disciplina);
  const jogadores={pro:ativos(estado.participantes.length?estado.participantes:estado.genericosPro,minuto).length,contra:ativos(estado.oponentes,minuto).length};
  const lados=['pro','contra'].filter(lado=>jogadores[lado]<7&&(lado==='contra'||inicial>=7));
  if(lados.length){
   estado.encerramento={tipo:'insuficiencia',minuto,lados,jogadores};
   for(const lista of [estado.participantes,estado.genericosPro,estado.oponentes])for(const p of lista)if(p.fim>=minuto)p.fim=minuto-1;
   (estado.emergencias??=[]).push({tipo:'encerramento',minuto,time:estado[lados[0]],descricao:'Partida interrompida: número insuficiente de jogadores'});
   break;
  }
  const posse=estado.pilotoPosseF3?simularPosseMinutoF3(estado,minuto,cachePosseF3):null;
  if(posse){estado.posseF3.push(posse.linha);atuais.pro=limitar(atuais.pro*posse.fatores.pro,0,5.5);atuais.contra=limitar(atuais.contra*posse.fatores.contra,0,5.5);}
  const anterior=estado.periodos.at(-1),taxasEfetivas={pro:atuais.pro*fator,contra:atuais.contra*fator};
  if(anterior&&anterior.fim===minuto-1&&anterior.taxas.pro===taxasEfetivas.pro&&anterior.taxas.contra===taxasEfetivas.contra&&anterior.jogadores.pro===jogadores.pro&&anterior.jogadores.contra===jogadores.contra)anterior.fim=minuto;
  else estado.periodos.push({inicio:minuto,fim:minuto,taxas:taxasEfetivas,jogadores});
  const sorteioMinuto=estado.manual?geradorTecnico(`${estado.semente}|finalizacoes-manual-v1|${minuto}`):rng;
  const resultado=simularFinalizacoesHistoria(atuais,sorteioMinuto,{inicio:minuto-1,duracao:1,fator,calibracao:estado.calibracaoHistoria,prepararChanceF46:prepararChancesF46(estado,minuto),...(estado.pilotoAtributosF3?{conversaoF3:fatoresConversaoF3(estado,minuto,cachePosseF3),versaoCalibracaoF3:estado.versaoCalibracaoF3}:{})});
  pro+=resultado.pro;contra+=resultado.contra;finalizacoes.push(...resultado.finalizacoes);
 }
 estado.ate=estado.encerramento?.minuto??fim;
 return {pro,contra,resultado:pro>contra?'V':pro<contra?'D':'E',finalizacoes,dinamicaHistoria:estado};
}
export function placarDinamicoHistoria(a,b,mando,rng,contexto){
 const r=simularDinamicaHistoria(taxasPartidaTecnico(a,b,mando),rng,{...contexto,calibracaoHistoria:a?.calibracaoHistoria??b?.calibracaoHistoria});
 return {...r,...placarAdministrativoHistoria(r.dinamicaHistoria,r.pro,r.contra)};
}
