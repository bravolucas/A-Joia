import {overEmCampoHistoria,desgasteAdicionalHistoria} from '../treinador/condicaoFisicaHistoria.js';
import {simularFinalizacoesHistoria} from './finalizacoesHistoria.js';
import {taxasPartidaTecnico} from './motorPartidaTecnico.js';
import {geradorTecnico} from '../treinador/momentosTecnico.js';
import {participacaoPartidaHistoria} from '../treinador/participacaoPartidaHistoria.js';
import {setorJogador} from './forcaEquipe.js';
import {podeAtuarNaVaga} from './escalacaoApta.js';

// Parâmetros de design versionados. Não representam regras oficiais de liga.
export const PARAMETROS_DISCIPLINA_HISTORIA=Object.freeze({amareloPorMinuto:.022,vermelhoPorMinuto:.00055,repeticaoAmarelo:.4,ataqueExpulsao:.74,defesaExpulsao:1.3});
const limitar=(n,a,b)=>Math.max(a,Math.min(b,n));
const ativos=(lista,minuto)=>lista.filter(p=>p.inicio<=minuto&&p.fim>=minuto&&!p.expulso);
const pesos={GOL:[0,1.2],DEF:[.25,1],MEI:[.65,.6],ATA:[1,.2]};
const peso=p=>pesos[setorJogador({posicao:p.vaga})];
const anonimos=()=>['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA'].map((vaga,slot)=>({slot,vaga,inicio:1,fim:90,amarelos:0}));

export function criarEstadoDinamicoHistoria({escalacao,semente,pro,contra,manual=false}){
 escalacao=structuredClone(escalacao??null);
 const titulares=[...new Map((escalacao?.titulares||[]).filter(t=>t.jogador?.id!=null).map(t=>[
  String(t.jogador.id),{...t.jogador,id:String(t.jogador.id),vaga:t.vaga},
 ])).values()];
 const plano=participacaoPartidaHistoria({escalacao,partidaId:semente,finalizacoes:[]},titulares);
 return {versao:1,semente:String(semente??'partida'),pro:pro||escalacao?.clube||'Equipe',contra:contra||'Adversário',escalacao,
  participantes:titulares.map(p=>({...p,inicio:1,fim:90,titular:true,amarelos:0})),
  genericosPro:titulares.length?[]:anonimos(),oponentes:anonimos(),
  plano:manual?[]:plano.substituicoes,substituicoes:[],disciplina:[],periodos:[],ate:0,...(manual?{manual:true,intervencoes:[]}: {})};
}

// Diferença entre o substituto em campo e o ocupante inicial da mesma vaga.
// Expulsões têm um efeito separado, aplicado de maneira simétrica às equipes.
export function taxasDinamicasHistoria(taxas,estado,minuto,config=PARAMETROS_DISCIPLINA_HISTORIA){
 let ataque=0,defesa=0;
 for(const troca of estado.substituicoes){
  const entrou=estado.participantes.find(p=>p.id===troca.entra.id),saiu=estado.participantes.find(p=>p.id===troca.sai.id);
  if(!entrou||!saiu||entrou.inicio>minuto||entrou.fim<minuto)continue;
  const [pa,pd]=peso(entrou),delta=overEmCampoHistoria(entrou)-overEmCampoHistoria(saiu);
  ataque+=delta*pa/5;defesa+=delta*pd/6;
 }
 // O desgaste desde a entrada é adicional ao perfil inicial e ao delta da troca.
 for(const p of ativos(estado.participantes,minuto)){
  const queda=desgasteAdicionalHistoria(p,minuto)/10;
  const [pa,pd]=peso(p);ataque-=queda*pa/5;defesa-=queda*pd/6;
 }
 const tatica=(estado.intervencoes||[]).filter(e=>e.minuto<=minuto).at(-1)?.estilo;
 const fatores=tatica==='atacar'?{pro:1.12,contra:1.12}:tatica==='proteger'?{pro:.88,contra:.84}:{pro:1,contra:1};
 const vermelhos=lado=>estado.disciplina.filter(e=>e.tipo==='vermelho'&&e.equipe===lado&&e.minuto<=minuto).length;
 const meus=vermelhos('pro'),deles=vermelhos('contra');
 return {
  pro:limitar(taxas.pro*Math.exp(.025*limitar(ataque,-8,8))*config.ataqueExpulsao**meus*config.defesaExpulsao**deles*fatores.pro,0,5.5),
  contra:limitar(taxas.contra*Math.exp(-.025*limitar(defesa,-8,8))*config.ataqueExpulsao**deles*config.defesaExpulsao**meus*fatores.contra,0,5.5),
 };
}
// Uma decisão de interface só pode agir no próximo minuto ainda não resolvido.
// Manual e automático são políticas distintas; não se misturam listas de trocas.
export function programarTrocaManualHistoria(estado,saiId,entraId){
 if(!estado?.manual||estado.ate<0||estado.ate>=(estado.limiteManual??90))throw new Error('Janela de substituição indisponível.');
 const minuto=estado.ate+1;
 const sai=ativos(estado.participantes,Math.max(1,estado.ate)).find(p=>p.id===String(saiId));
 const entra=estado.escalacao?.banco?.find(p=>String(p.id)===String(entraId));
 if(!sai||!entra||sai.vaga==='GOL'||entra.posicao==='GOL'||!podeAtuarNaVaga(entra,sai.vaga)||
  estado.participantes.some(p=>p.id===String(entraId))||
  estado.plano.some(t=>t.sai.id===String(saiId)||t.entra.id===String(entraId)))throw new Error('Substituição inválida.');
 if(estado.plano.length>=5)throw new Error('Limite de cinco substituições.');
 const janelas=new Set(estado.plano.map(t=>t.minuto));
 if(!janelas.has(minuto)&&janelas.size>=3)throw new Error('Limite de três janelas de substituição.');
 return {...estado,plano:[...estado.plano,{tipo:'substituicao',time:estado.pro,minuto,manual:true,
  sai:{id:sai.id,nome:sai.nome},entra:{id:String(entra.id),nome:entra.nome},descricao:`Entra ${entra.nome} · Sai ${sai.nome}`}]};
}
export function definirTaticaManualHistoria(estado,estilo){
 if(!estado?.manual||estado.ate<0||estado.ate>=(estado.limiteManual??90)||!['manter','atacar','proteger'].includes(estilo))throw new Error('Instrução indisponível.');
 const minuto=estado.ate+1;
 return {...estado,intervencoes:[...(estado.intervencoes||[]).filter(e=>e.minuto!==minuto),{minuto,estilo}]};
}
function aplicarTrocas(estado,minuto,fim){
 for(const troca of estado.plano.filter(t=>t.minuto===minuto)){
  const sai=ativos(estado.participantes,minuto).find(p=>p.id===troca.sai.id);
  const entra=estado.escalacao?.banco?.find(p=>String(p.id)===troca.entra.id);
  if(!sai||!entra||estado.participantes.some(p=>p.id===troca.entra.id))continue;
  sai.fim=minuto-1;
  estado.participantes.push({...entra,id:String(entra.id),vaga:sai.vaga,inicio:minuto,fim,titular:false,amarelos:0});
  estado.substituicoes.push({...troca});
 }
}
function aplicarDisciplina(estado,minuto,config){
 for(const equipe of ['pro','contra']){
  const lista=equipe==='pro'?(estado.participantes.length?estado.participantes:estado.genericosPro):estado.oponentes;
  // Goleiros e atletas fora de campo não entram neste modelo de infrações.
  const campo=ativos(lista,minuto).filter(p=>p.vaga!=='GOL');if(!campo.length)continue;
  const rng=geradorTecnico(`${estado.semente}|disciplina-v1|${minuto}|${equipe}`);
  const n=rng();if(n>=config.amareloPorMinuto+config.vermelhoPorMinuto)continue;
  const p=campo[Math.floor(rng()*campo.length)];
  const direto=n<config.vermelhoPorMinuto;
  if(!direto&&p.amarelos&&rng()>=config.repeticaoAmarelo)continue;
  const time=estado[equipe],atleta=p.id!=null?{id:p.id,nome:p.nome}:null;
  const evento=(tipo,descricao,extras={})=>estado.disciplina.push({tipo,minuto,equipe,time,atleta,slot:p.slot??null,descricao,...extras});
  if(!direto){p.amarelos++;evento('amarelo',`${p.nome||'Jogador da equipe'} · ${p.amarelos===2?'Segundo amarelo':'Cartão amarelo'}`);}
  if(direto||p.amarelos===2){
   p.expulso=true;p.fim=minuto-1;
   evento('vermelho',`${p.nome||'Jogador da equipe'} · ${direto?'Expulsão direta':'Expulsão por segundo amarelo'}`,{segundoAmarelo:!direto});
  }
 }
}

/** Avança apenas o período solicitado. A prorrogação continua o estado dos 90'. */
export function simularDinamicaHistoria(taxas,rng,contexto={},opcoes={}){
 const {inicio=0,duracao=90,fator=1,disciplina=PARAMETROS_DISCIPLINA_HISTORIA}=opcoes;
 if(!Number.isInteger(inicio)||!Number.isInteger(duracao)||inicio<0||duracao<1||inicio+duracao>120||!Number.isFinite(fator)||fator<=0)throw new Error('Período inválido.');
 const estado=contexto.estado?structuredClone(contexto.estado):criarEstadoDinamicoHistoria(contexto);
 if(estado.ate!==inicio)throw new Error('Período da partida já simulado ou fora de sequência.');
 const fim=inicio+duracao;
 for(const lista of [estado.participantes,estado.genericosPro,estado.oponentes])for(const p of lista)
  if(!contexto.estado||!p.expulso&&p.fim===inicio)p.fim=fim;
 const finalizacoes=[];let pro=0,contra=0;
 for(let minuto=inicio+1;minuto<=fim;minuto++){
  aplicarTrocas(estado,minuto,fim);
  aplicarDisciplina(estado,minuto,disciplina);
  const atuais=taxasDinamicasHistoria(taxas,estado,minuto,disciplina);
  const jogadores={pro:ativos(estado.participantes.length?estado.participantes:estado.genericosPro,minuto).length,contra:ativos(estado.oponentes,minuto).length};
  const anterior=estado.periodos.at(-1),taxasEfetivas={pro:atuais.pro*fator,contra:atuais.contra*fator};
  if(anterior&&anterior.fim===minuto-1&&anterior.taxas.pro===taxasEfetivas.pro&&anterior.taxas.contra===taxasEfetivas.contra&&anterior.jogadores.pro===jogadores.pro&&anterior.jogadores.contra===jogadores.contra)anterior.fim=minuto;
  else estado.periodos.push({inicio:minuto,fim:minuto,taxas:taxasEfetivas,jogadores});
  const sorteioMinuto=estado.manual?geradorTecnico(`${estado.semente}|finalizacoes-manual-v1|${minuto}`):rng;
  const resultado=simularFinalizacoesHistoria(atuais,sorteioMinuto,{inicio:minuto-1,duracao:1,fator});
  pro+=resultado.pro;contra+=resultado.contra;finalizacoes.push(...resultado.finalizacoes);
 }
 estado.ate=fim;
 return {pro,contra,resultado:pro>contra?'V':pro<contra?'D':'E',finalizacoes,dinamicaHistoria:estado};
}
export function placarDinamicoHistoria(a,b,mando,rng,contexto){
 return simularDinamicaHistoria(taxasPartidaTecnico(a,b,mando),rng,contexto);
}
