import {normalizarAparencia} from '../comum/aparenciaCinematica.js';
import {gravarPersistente,lerPersistente,apagarPersistente,resumoPersistente,prepararSlotPersistente,descarregarCarreiraPersistente,diagnosticarRecuperacao} from '../simulacao/armazenamentoMundo.js';
import {corrigirEquilibrioClubes} from '../dados/equilibrioClubes.js';
import {CLUBES,anoRegistroTemporada} from '../dados/data.js';
import { registrarMuseu } from '../museu/museu.js';
/* ===================== SISTEMA DE SAVE =====================
   Guarda a carreira no navegador (localStorage) e permite exportar/importar
   como arquivo, pra não perder tudo se limpar os dados do navegador. */

export const VERSAO_SAVE = 1;
const PREFIXO = "ajoia_save_";
const CHAVE_LABELS = "ajoia_save_labels";
export const SLOTS = ["auto", "1", "2", "3", "4", "5"];

/* Rótulos personalizados por slot (ex: "Carreira do zagueiro chileno") —
   guardados à parte do save em si, pra facilitar identificar qual é qual. */
export function obterLabelsSlots() {
  try { return JSON.parse(localStorage.getItem(CHAVE_LABELS) || "{}"); } catch { return {}; }
}
export function definirLabelSlot(slot, label) {
  try {
    const labels = obterLabelsSlots();
    if (label && label.trim()) labels[slot] = label.trim().slice(0, 40);
    else delete labels[slot];
    localStorage.setItem(CHAVE_LABELS, JSON.stringify(labels));
    return true;
  } catch { return false; }
}

/* Monta o objeto salvável a partir do estado do jogo.
   Só entra o que é essencial pra retomar: estado de interface (popups, filtros)
   é descartado de propósito, pra não restaurar o jogo no meio de uma janela aberta. */
export function montarSave({ stage, nome, posicao, nacionalidade, personalidade, pernaDominante, clubeCoracao, potencial, origemId, carreira, temporadas, mundo, fim, aba, modoSimulacao }) {
  return {
    versao: VERSAO_SAVE,
    salvoEm: new Date().toISOString(),
    stage, nome, posicao, nacionalidade, personalidade, pernaDominante, clubeCoracao,
    potencial, origemId, carreira, temporadas, mundo, fim, aba, modoSimulacao,
  };
}

/* Resumo mostrado na tela de saves, sem precisar carregar tudo */
export function resumoDoSave(save) {
  if (!save) return null;
  const c = save.carreira;
  return {
    nome: save.nome || "—",
    clube: c?.clube?.nome || (save.fim ? "aposentado" : "—"),
    idade: c?.idade ?? save.fim?.c?.idade ?? "—",
    temporadas: (save.temporadas || []).length,
    posicao: save.posicao || "—",
    encerrada: !!save.fim,
    salvoEm: save.salvoEm,
  };
}

function chave(slot) { return PREFIXO + slot; }

export function salvarLocal(slot, save) {
  try {
    const resultado=gravarPersistente(chave(slot),save);
    if (save.carreira || save.fim?.c) registrarMuseu({ ...(save.fim?.c || save.carreira), nome: save.nome || save.fim?.c?.nome || save.carreira?.nome }, { modo: "completo", temporadas: save.temporadas || [] });
    return resultado;
  } catch (e) {
    // o motivo mais comum é a cota do navegador estourar
    return { ok: false, erro: e?.name === "QuotaExceededError" ? "Espaço do navegador cheio. Apague um save antigo." : "Não foi possível salvar." };
  }
}

export function carregarLocal(slot) {
  try {
    const txt = localStorage.getItem(chave(slot));
    if (!txt) return null;
    const save = lerPersistente(chave(slot));
    if (!save || typeof save !== "object") return null;
    return save;
  } catch {
    return null;
  }
}

export function apagarLocal(slot) {
  try { apagarPersistente(chave(slot)); definirLabelSlot(slot, null); return true; } catch { return false; }
}

export function listarSaves() {
  const labels = obterLabelsSlots();
  return SLOTS.map((slot) => {
    const save = carregarLocal(slot);
    return { slot, existe: !!save, resumo: resumoDoSave(save), label: labels[slot] || null };
  });
}

// O piloto seletivo lista somente metadados. Um registro indisponível ou
// órfão não é oferecido como espaço vazio para sobrescrita.
export function listarSavesSeletivos() {
 const labels=obterLabelsSlots(),diagnostico=diagnosticarRecuperacao();
 return SLOTS.map(slot=>{
  const k=chave(slot),d=diagnostico.find(x=>x.chave===k);
  let r;try{r=resumoPersistente(k);}catch{}
  const protegido=!!d&&(!localStorage.getItem(k)||d.status==='indisponivel');
  return {slot,existe:!!r||protegido,resumo:r?{nome:r.nome||'Carreira salva',clube:r.clube??'—',idade:r.idade??'—',temporadas:r.temporadas??0,posicao:r.posicao??'—',encerrada:!!r.encerrada,salvoEm:r.salvoEm}:protegido?{nome:'Carreira protegida',clube:'Recuperação necessária',idade:'—',temporadas:0,posicao:'—'}:null,label:labels[slot]||null,protegido};
 });
}
// Serializa o ciclo inteiro (hidratar → operar → liberar), não apenas a
// transação IndexedDB. Uma segunda operação não pode descarregar a primeira.
const filaSeletiva=new Map();
function operarSlotSeletivo(slot,fn){
 if(!SLOTS.includes(slot))return Promise.reject(Error('Espaço de save inválido.'));
 const anterior=filaSeletiva.get(slot)||Promise.resolve();
 const atual=anterior.catch(()=>{}).then(fn);
 filaSeletiva.set(slot,atual);
 atual.finally(()=>{if(filaSeletiva.get(slot)===atual)filaSeletiva.delete(slot);}).catch(()=>{});
 return atual;
}
export function aguardarSavesSeletivos(){
 return Promise.allSettled([...filaSeletiva.values()]);
}
export function carregarLocalSeletivo(slot){
 return operarSlotSeletivo(slot,async()=>{
  const k=chave(slot);if(!localStorage.getItem(k))return null;
  try{await prepararSlotPersistente(k);return carregarLocal(slot);}
  finally{await descarregarCarreiraPersistente(k);}
 });
}
export function salvarLocalSeletivo(slot,save){
 return operarSlotSeletivo(slot,async()=>{
  const k=chave(slot),d=diagnosticarRecuperacao().find(x=>x.chave===k);
  if(d&&(!localStorage.getItem(k)||d.status==='indisponivel'))return {ok:false,erro:'Existe uma carreira protegida neste espaço. Use a recuperação do menu.'};
  try{
   await prepararSlotPersistente(k);
   const r=gravarPersistente(k,save);
   if(r.pendente){const ok=await r.pendente;if(!ok)return {ok:false,erro:'A gravação foi interrompida.'};}
   if(save.carreira||save.fim?.c)registrarMuseu({... (save.fim?.c||save.carreira),nome:save.nome||save.fim?.c?.nome||save.carreira?.nome},{modo:'completo',temporadas:save.temporadas||[]});
   return {ok:r.ok};
  }catch(e){return {ok:false,erro:e.message||'Não foi possível salvar a carreira.'};}
  finally{try{await descarregarCarreiraPersistente(k);}catch{}}
 });
}
export function apagarLocalSeletivo(slot){
 return operarSlotSeletivo(slot,async()=>{
  const k=chave(slot),d=diagnosticarRecuperacao().find(x=>x.chave===k);
  if(d&&(!localStorage.getItem(k)||d.status==='indisponivel'))return {ok:false,erro:'Registro protegido. Use a recuperação do menu.'};
  try{await apagarPersistente(k);definirLabelSlot(slot,null);return {ok:true};}
  catch(e){return {ok:false,erro:e.message||'Não foi possível apagar a carreira.'};}
 });
}

export function existeAlgumSave() {
  return SLOTS.some((s) => !!localStorage.getItem(chave(s)));
}

/* ---------- exportar / importar como arquivo ---------- */

export function baixarSave(save, nomeArquivo) {
  const blob = new Blob([JSON.stringify(save, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo || `ajoia-${(save.nome || "carreira").toLowerCase().replace(/\s+/g, "-")}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function lerArquivoSave(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const save = JSON.parse(r.result);
        if (!save?.carreira && !save?.fim) return reject(new Error("Esse arquivo não parece ser um save do A JOIA."));
        if (save.versao > VERSAO_SAVE) return reject(new Error("Esse save foi feito numa versão mais nova do jogo."));
        resolve(save);
      } catch {
        reject(new Error("Arquivo inválido ou corrompido."));
      }
    };
    r.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
    r.readAsText(file);
  });
}

/* Data amigável pra mostrar na lista de saves */
export function formatarData(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  } catch { return ""; }
}

/* ===== NORMALIZAÇÃO =====
   Um save pode vir de uma versão anterior do jogo (ou ter sido editado à mão).
   Aqui a carreira é completada com valores padrão pra que nada quebre ao carregar. */
const PADRAO_CARREIRA = {
  posicao: "ATA", nacionalidade: "BRA", personalidade: "ascensao", papelTatico: "padrao",
  idade: 16, gols: 0, assist: 0, melhorEmCampo: 0, titulos: 0, bolasDeOuro: 0,
  premiosIndividuais: 0, copasDoMundo: 0, fama: 12, cofre: 0, desgaste: 0, energia: 100,
  picoOvr: 50, anosDesdeCopa: 0, anoNoClube: 0, sequela: 0,
  tecnicoConfianca: 60, relacaoDiretoria: 40, calorMidia: 20, elencoMoral: 60,
  especialidades: { bolaParada: 35, lancamento: 35, recuperacao: 35, finalizacaoFora: 35, finalizacaoArea: 35, cabeceio: 35, drible: 35, folego: 35, jogoAereoDefensivo: 35, primeiroToque: 35 },
  especialistasContratados: {},
  entrosamento: 20, titularidade: 100, relacaoPatrocinadores: 50, ostentacao: 0,
  historico: [], marcos: [], inbox: [], posses: [], traits: [], extrato: [],
  titulosLista: [], titulosSelecao: [], clubesInteresse: [], lesoesHistorico: [],
  cosmeticosDesbloqueados: [], posicoesAprendidas: [], valorHistorico: [], elenco: [],
  torcidaPorClube: {}, titulosPorClube: {}, camisaPorClube: {}, statsPorClube: {},
  recordesClube: {}, investimentosClube: {}, staff: {}, staffContratos: {},
  empresarioUsado: {}, streaksTraits: {}, relacoes: {}, estadoClubes: null,
  selecao: { jogos: 0, gols: 0, assist: 0, cleanSheets: 0, capitao: false, convocacoesSeguidas: 0, historico: [] },
};

export function normalizarCarreira(c) {
  if (!c) return null;
  const out = { ...PADRAO_CARREIRA, ...corrigirEquilibrioClubes(c), anoInicio: Number.isInteger(c.anoInicio) ? c.anoInicio : 2025 };
  out.aparencia=normalizarAparencia(out.aparencia);
  // garante que campos de coleção sejam do tipo certo, mesmo se vierem nulos
  Object.entries(PADRAO_CARREIRA).forEach(([k, v]) => {
    if (Array.isArray(v) && !Array.isArray(out[k])) out[k] = [];
    else if (v && typeof v === "object" && !Array.isArray(v) && (typeof out[k] !== "object" || out[k] === null)) out[k] = { ...v };
  });
  if (!out.attrs || typeof out.attrs !== "object") out.attrs = { velocidade: 50, finalizacao: 50, passe: 50, drible: 50, defesa: 50, fisico: 50, fintas: 3, pernaRuim: 3 };
  if (!out.potencial || typeof out.potencial !== "object") out.potencial = { ...out.attrs };
  if (!out.attrsAnteriores) out.attrsAnteriores = { ...out.attrs };
  if (!out.especialidades || typeof out.especialidades !== "object") out.especialidades = { ...PADRAO_CARREIRA.especialidades };
  else out.especialidades = { ...out.especialidades };
  if (!out.clube || !out.clube.nome) out.clube = { nome: "Clube", liga: "brasileirao", forca: 60, cor: "#12A876" };
  return out;
}

/* Registros de temporada antigos podem não ter campos criados depois (stats por
   competição, ranking, promessa do técnico...). Completar evita quebrar as telas. */
const PADRAO_TEMPORADA = {
  gols: 0, assist: 0, jogos: 0, cleanSheets: 0, melhorEmCampo: 0, nota: 6.5,
  premios: [], titulosLista: [], jogosLista: [], porCompeticao: [],
  rankingBO: [], artilhariaLiga: [], ligaNome: "—", ligaMult: 0.8,
  clube: "—", temporadaLabel: "—", idade: 16, salario: 0,
};
export function normalizarTemporada(t) {
  if (!t) return null;
  const out = { ...PADRAO_TEMPORADA, ...t };
  Object.entries(PADRAO_TEMPORADA).forEach(([k, v]) => {
    if (Array.isArray(v) && !Array.isArray(out[k])) out[k] = [];
  });
  if(!out.clubeObj?.nome)out.clubeObj={...(CLUBES.find(c=>c.nome===out.clube)||{nome:out.clube||"Clube",cor:"#12A876"})};
  return out;
}

export function normalizarSave(save) {
  if (!save) return null;
  const carreira = normalizarCarreira(save.carreira);
  // No modo completo, o mundo fica fora de carreira. Aplicar a calibração
  // nesse objeto também, sem duplicar milhares de jogadores dentro do save.
  const combinado=carreira&&save.mundo
    ?corrigirEquilibrioClubes({...carreira,mundo:save.mundo})
    :null;
  const {mundo: mundoAjustado,...carreiraAjustada}=combinado||{};
  const final=carreiraAjustada&&Object.keys(carreiraAjustada).length?carreiraAjustada:carreira;
  return {
    ...save,
    ...(combinado?{mundo:mundoAjustado}:{}),
    carreira:final,
    fim:save.fim?.c?{...save.fim,c:{...save.fim.c,aparencia:normalizarAparencia(save.fim.c.aparencia)}}:save.fim,
    temporadas: (Array.isArray(save.temporadas) ? save.temporadas : []).map(normalizarTemporada).filter(Boolean).map(t => ({...t, ano: anoRegistroTemporada(final,t)})),
  };
}
