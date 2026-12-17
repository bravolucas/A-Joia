/**
 * Números dos atletas pelas seleções: a cada torneio de seleções do ano, os
 * 23 melhores da nacionalidade formam o elenco; os titulares de cada partida
 * e os autores dos gols seguem força e posição, como nos clubes.
 * Acumula em universo.selecoes[nome].atletas[id] = {jogos, gols, assist, titulos, anos}.
 */
import {jogosDaCampanha,torneiosDaEdicao} from '../competicoes/jogosCampanha.js';
import {NACIONALIDADES} from '../dados/data.js';
import {geradorTecnico} from '../treinador/momentosTecnico.js';
import {setorJogador} from './forcaEquipe.js';
import {estatisticasSelecaoF12} from '../treinador/estatisticasSelecaoF12.js';

const LABEL = new Map(NACIONALIDADES.map(n => [n.label, n.id]));
const TIPOS = new Set(['copaMundo', 'continentalSelecao', 'eliminatorias']);
const torneioDeSelecoes = t => t && (t.selecao || TIPOS.has(t.tipo));

function escolher(lista, rng, peso) {
  const total = lista.reduce((s, p) => s + peso(p), 0);
  let x = rng() * total;
  return lista.find(p => (x -= peso(p)) < 0) || lista.at(-1);
}

export function registrarSelecoesDoAno(anterior = {}, a, jogadores = [], semente = 'mundo', snapshot = null, {historiaF12=false}={}) {
  const selecoes = {};
  for (const [nome, s] of Object.entries(anterior || {})) selecoes[nome] = {...s, atletas: {...s.atletas}};
  const torneios = torneiosDaEdicao(a||{}).filter(torneioDeSelecoes);
  if (!torneios.length) return selecoes;
  const porNac = new Map();
  for (const p of jogadores) {
    if (!p || p.aposentado || !p.nac) continue;
    if (!porNac.has(p.nac)) porNac.set(p.nac, []);
    porNac.get(p.nac).push(p);
  }
  const elencos = new Map(),porNomeSnapshot=new Map(Object.values(snapshot?.selecoes||{}).map(s=>[s.nome,s.convocados||[]]));
  const elencoDe = nome => {
    if (elencos.has(nome)) return elencos.get(nome);
    if(porNomeSnapshot.has(nome)){const lista=porNomeSnapshot.get(nome);elencos.set(nome,lista);return lista;}
    const nac = LABEL.get(nome), lista = (porNac.get(nac) || []).sort((x, y) => (y.ovr || 0) - (x.ovr || 0)).slice(0, 23);
    elencos.set(nome, lista);
    return lista;
  };
  // Copia-na-escrita: os registros de anos anteriores pertencem ao arquivo da
  // temporada passada (compartilhado entre cópias da carreira). Alterar o objeto
  // antigo contaria jogos/gols em dobro se o fechamento fosse refeito.
  const copiados = new Set();
  const registroDe = (reg, p) => {
    const atual = reg.atletas[p.id];
    if (!atual) return (reg.atletas[p.id] = {id: p.id, nome: p.nome, posicao: p.posicao, jogos: 0, gols: 0, assist: 0, titulos: [], anos: []});
    if (!copiados.has(atual)) {
      const novo = {...atual, titulos: [...(atual.titulos || [])], anos: [...(atual.anos || [])]};
      reg.atletas[p.id] = novo; copiados.add(novo);
      return novo;
    }
    return atual;
  };
  const vistos = new Set();
  for (const t of torneios) {
    if (vistos.has(`${t.nome}|${a.ano}`)) continue;
    vistos.add(`${t.nome}|${a.ano}`);
    // O lado treinado tem fichas nominais F12; nunca ressortear sua autoria.
    // Consumir os mesmos sorteios legados em um registro descartável mantém a IA estável.
    const controlado=historiaF12&&a.tipoEquipe==='selecao'&&t.selecao===a.clube&&t.inscricaoSelecaoF12?a.clube:null;
    const rng = geradorTecnico(`${semente}|${a.ano}|${t.nome}|selecoes-atletas`),participantes=new Map();
    for (const jogo of jogosDaCampanha(t)) {
      for (const [lado, gols] of [[jogo.casa, jogo.golsCasa], [jogo.fora, jogo.golsFora]]) {
        const elenco = elencoDe(lado);
        if (!elenco.length || !Number.isFinite(gols)) continue;
        const reg = lado===controlado?{atletas:{}}:(selecoes[lado] ??= {atletas: {}});
        const ordenados=elenco.map(p => ({p, peso: (p.ovr || 60) + rng() * 10})).sort((x, y) => y.peso - x.peso).map(x=>x.p);
        const titulares=snapshot?Object.entries({GOL:1,DEF:4,MEI:3,ATA:3}).flatMap(([s,q])=>ordenados.filter(p=>setorJogador(p)===s).slice(0,q)):ordenados.slice(0,11);
        if(lado!==controlado){if(!participantes.has(lado))participantes.set(lado,new Set());for(const p of titulares)participantes.get(lado).add(String(p.id));}
        for (const p of titulares) {
          const r = registroDe(reg, p);
          r.jogos++;
          if (!r.anos.includes(a.ano)) r.anos.push(a.ano);
        }
        const campo = titulares.filter(p => p.posicao !== 'GOL');
        for (let g = 0; g < gols && campo.length; g++) {
          const autor = escolher(campo, rng, p => ({ATA: 7, MEI: 3, DEF: 1}[setorJogador(p)] || 1) * Math.max(1, (p.ovr || 60) - 30));
          registroDe(reg, autor).gols++;
          const outros = campo.filter(p => p.id !== autor.id);
          if (outros.length && rng() < 0.72) registroDe(reg, escolher(outros, rng, p => ({ATA: 3, MEI: 6, DEF: 2}[setorJogador(p)] || 1))).assist++;
        }
      }
    }
    if(controlado){
      const lista=Array.isArray(a.convocadosSelecao)?a.convocadosSelecao:[],porId=new Map(lista.map(p=>[String(p.id),p]));
      const dados=estatisticasSelecaoF12({modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',
        clube:controlado,selecao:t.inscricaoSelecaoF12.nac,temporadas:[{...a,torneios:[t]}]},a.ano);
      const registrados=new Set();
      for(const x of dados?.atletas||[]){
        const p=porId.get(x.id);if(!p)continue;
        const reg=selecoes[controlado]??={atletas:{}},r=registroDe(reg,p);
        r.jogos+=x.jogos;r.gols+=x.gols;r.assist+=x.assistencias;
        if(!r.anos.includes(a.ano))r.anos.push(a.ano);
        registrados.add(x.id);
      }
      participantes.set(controlado,registrados);
    }
    // Título da seleção para todos os convocados que entraram em campo no torneio.
    if (['copaMundo','continentalSelecao'].includes(t.tipo) && t.campeao && !t.finalPendente && !t.historicoIncompleto && selecoes[t.campeao]) {
      for (const p of (t.campeao===controlado?(a.convocadosSelecao||[]):elencoDe(t.campeao))) {
        const existente = selecoes[t.campeao].atletas[p.id];
        if (existente?.anos.includes(a.ano) && participantes.get(t.campeao)?.has(String(p.id)) && !existente.titulos.some(x => x.nome === t.nome && x.ano === a.ano)) registroDe(selecoes[t.campeao], p).titulos.push({nome: t.nome, ano: a.ano});
      }
    }
  }
  return selecoes;
}
