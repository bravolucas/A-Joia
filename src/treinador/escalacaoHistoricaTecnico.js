import {delegacaoEscalacaoHistoria,ajusteRotacaoAuxiliarHistoria} from './delegacaoHistoria.js';
import {pesosAutoriaHistoria} from '../simulacao/atributosAutoriaHistoria.js';
import {projetarTreinoHistoria,aplicarTreinoProjetadoHistoria,ajustarCondicaoTreinoHistoria} from './treinamentoHistoria.js';
import {indisponibilidadeMedicaHistoria,painelMedicoHistoria,reabilitacaoHistoria} from './departamentoMedicoHistoria.js';
import {disponibilidadeFisicaHistoria,condicaoAtletaHistoria,overEmCampoHistoria} from './condicaoFisicaHistoria.js';
import {disponibilidadeDisciplinaHistoria} from './disciplinaEntrePartidasHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {candidatosTemporariosHistoria} from './baseTemporariaHistoria.js';
import {escalarOnzePosicionalTecnico} from './escalacaoPosicionalTecnico.js';

const id=j=>String(j?.mundoId??j?.id);
const numero=v=>Number.isFinite(v)?v:null;
const resumo=j=>({
 id:id(j),nome:j.nome||'Atleta sem nome',
 posicao:j.posicao||'—',ovr:numero(j.ovr??j.qualidade),
 ...(Number.isFinite(j.condicaoHistoria)?{condicaoHistoria:j.condicaoHistoria,...Object.fromEntries(['finalizacao','moral','defesa'].flatMap(k=>Number.isFinite(j[k]??j.atributos?.[k])?[[k,j[k]??j.atributos[k]]]:[]))}:{}),
 ...(Number.isFinite(j.reabilitacaoHistoria)?{reabilitacaoHistoria:j.reabilitacaoHistoria}:{}),
 ...(Number.isFinite(j.ovrEfetivoHistoria)?{ovrEfetivoHistoria:j.ovrEfetivoHistoria}:{}),
 ...(j.baseTemporariaHistoria?{baseTemporariaHistoria:true}:{}),
 ...(j.familiaridadePosicionalHistoria?{familiaridadePosicionalHistoria:j.familiaridadePosicionalHistoria}:{}),
 ...(j.pe?{pe:j.pe}:{}),
 ...(Array.isArray(j.posicoesSecundarias)?{posicoesSecundarias:j.posicoesSecundarias.filter(p=>p&&typeof p==='object'&&(p.apto===true||p.apta===true)).map(p=>({posicao:p.posicao??p.id,apto:true}))}:{}),
});

/**
 * Registra apenas a folha de jogo (11 vagas + até 7 reservas).
 *
 * Cada registro guarda nome e ID da época, permitindo rever a partida mesmo
 * após transferências ou aposentadoria. Não embute o mundo nem o atleta inteiro
 * no histórico. Sem elenco comprovável retorna null: não cria novos jogadores.
 */
export function escalacaoHistoricaTecnico(c={},t=c?.tecnico,contexto={}) {
 if(!t?.clube||t.tipoEquipe==='selecao')return null;
 const elencoCompleto=elencoPainelTecnico({...c,tecnico:t});
 const inscritos=contexto.inscricoesMercadoHistoria;
 const elenco=inscritos&&t.modalidade==='historia'&&t.motorTecnicoVersao===2?elencoCompleto.filter(j=>inscritos[id(j)]?.clube!==t.clube):elencoCompleto;
 const emergencia=t.modalidade==='historia'&&t.motorTecnicoVersao===2;
 const jovens=candidatosTemporariosHistoria(c,t).filter(j=>!inscritos||inscritos[id(j)]?.clube!==t.clube);
 const cadastroConfirmado=emergencia&&c.mundo?.elencosCompletos===true&&!!(elencoCompleto.length||c.mundo.academiasV2?.[t.clube]||(t.gestao?.clube===t.clube&&t.gestao.cadastroUnificado));
 if(!elenco.length&&!jovens.length&&!cadastroConfirmado)return null;
 const disciplina=disponibilidadeDisciplinaHistoria(t,contexto);
 const suspensos=[...elenco,...jovens].filter(j=>(disciplina.get(id(j))?.suspensao??0)>0).map(j=>({...resumo(j),jogosRestantes:disciplina.get(id(j)).suspensao}));
 const fadiga=disponibilidadeFisicaHistoria(t,contexto);
 const treino=projetarTreinoHistoria(t,elenco,contexto),medico=aplicarTreinoProjetadoHistoria(t,treino),reabilitando=reabilitacaoHistoria(medico,contexto);
 const lesoes=indisponibilidadeMedicaHistoria(medico,contexto);
 const lesionados=painelMedicoHistoria(medico,[...elenco,...jovens],contexto).map(e=>({id:e.id,nome:e.nome,posicao:e.posicao,gravidade:e.gravidade,diasRestantes:e.diasRestantes}));
 const disponiveis=elenco.filter(j=>!(disciplina.get(id(j))?.suspensao>0)&&!lesoes.has(id(j)));
 const usarCondicao=t.modalidade==='historia'&&t.motorTecnicoVersao===2&&Number.isFinite(contexto.data);
 const delegacao=usarCondicao?delegacaoEscalacaoHistoria(t):null;
 const condicionar=j=>{if(!usarCondicao)return j;const base=condicaoAtletaHistoria(j,fadiga.get(id(j)));return treino||reabilitando.has(id(j))?ajustarCondicaoTreinoHistoria(base,treino,reabilitando.get(id(j))):base;};
 const baseTemporaria=jovens.filter(j=>!(disciplina.get(id(j))?.suspensao>0)&&!lesoes.has(id(j))).map(condicionar);
 const previsao=escalarOnzePosicionalTecnico(disponiveis.map(condicionar),t.formacao,{ajustePontuacao:delegacao?ajusteRotacaoAuxiliarHistoria:null,emergencia,baseTemporaria});
 const resumoPartida=j=>{const r=resumo(j);if(t.modalidade==='historia'&&t.motorTecnicoVersao===2){const pesos=pesosAutoriaHistoria(j);if(pesos)r.pesosAutoriaHistoria=pesos;}return r;};
 const titulares=previsao.titulares.map(({posicao,jogador,secundaria,improvisado})=>({
  vaga:posicao,jogador:jogador?{...resumoPartida(jogador),...(secundaria?{secundaria:true}:{}),...(improvisado?{improvisado:true,penalidadePosicionalHistoria:jogador.penalidadePosicionalHistoria}:{})}:null,
 }));
 const banco=previsao.banco.map(resumoPartida);
 return {
  versao:1,clube:t.clube,formacao:previsao.formacao,
  titulares,banco,vagasAbertas:previsao.vagasAbertas,
  ...(emergencia?{emergenciaPosicionalHistoria:true}:{}),
  ...(cadastroConfirmado?{cadastroConfirmadoHistoria:true}:{}),
  ...(suspensos.length?{suspensos}:{}),
  ...(lesionados.length?{lesionados}:{}),
  ...(treino?{treinoHistoria:treino}:{}),
  ...(delegacao?{delegacaoEscalacaoHistoria:{responsavel:delegacao.responsavel,politica:delegacao.politica}}:{}),
 };
}

const PESOS_ONZE = {
 GOL:[0,1], LD:[0.5,1], LE:[0.5,1], ZAG:[0,1],
 VOL:[0.4,0.8], MC:[0.7,0.5], MEI:[0.9,0.2],
 PD:[1,0.1], PE:[1,0.1], ATA:[1,0],
};

/** Projeta a folha histórica no perfil de partida. Banco e vagas sem jogador são distintos. */
export function setoresDoOnzeHistoria(t, forca, folha) {
 if(t.motorTecnicoVersao!==2||t.modalidade!=='historia'
  ||!folha||folha.clube!==t.clube||folha.titulares?.length!==11)return null;

 const pesoTotal=[0,0], diferenca=[0,0];
 for(const {vaga,jogador} of folha.titulares){
  const pesos=PESOS_ONZE[vaga];
  if(!pesos)return null;
  // Em saves com atleta identificado mas sem OVR, a posição permanece neutra.
  const delta=jogador
   ? overEmCampoHistoria(jogador,forca)-forca-(jogador.secundaria?1:0)
   : -18;
  for(let i=0;i<2;i++){
   pesoTotal[i]+=pesos[i];
   diferenca[i]+=delta*pesos[i];
  }
 }
 const ajuste=i=>Math.max(-6,Math.min(6,diferenca[i]/pesoTotal[i]));
 return {forca,ataque:forca+ajuste(0),defesa:forca+ajuste(1)};
}
