/**
 * Dados da ficha de jogador no padrão FM. Só leitura: nada aqui grava no save
 * nem sorteia. Junta as fontes que o save já guarda sem inventar o que falta:
 *  - historico (arquivo do universo ou temporadas do usuário): jogos, gols, assistências, competições;
 *  - historicoTemporadas (cadastro do mundo): idade, liga, OVR inicial/final e nota;
 *  - cards de c.temporadas (jogador do usuário): idade, OVR, nota, empréstimo;
 *  - movimentos (transferências com taxa) e universo.selecoes (seleção).
 */
import {historicoAtleta} from './mundoVivo.js';
import {lerHistoricoTemporadas} from './historicoJogadorMundo.js';
import {historicoTransferenciasAtleta} from './historicoTransferencias.js';
import {conquistaDeSelecao} from './historicoConquistas.js';
import {LIGAS} from '../dados/data.js';
import {valorMercadoEuro, salarioMensalEuro} from './economia.js';

// Os saves antigos usam strings; os novos usam {posicao, apto}.
// Preserva códigos legados e nunca envia objetos ou valores vazios ao JSX.
export function posicoesVisiveisFicha(p={},bruto=null){
 const rotulo=v=>{
  const x=typeof v==='string'?v:v&&typeof v==='object'?v.posicao??v.id:null;
  return typeof x==='string'?x.trim().toUpperCase():null;
 };
 const principal=rotulo(bruto?.posicao)||rotulo(p.posicao);
 const secundarias=Array.isArray(bruto?.posicoesSecundarias)?bruto.posicoesSecundarias:Array.isArray(p.posicoesSecundarias)?p.posicoesSecundarias:[];
 return [...new Set([principal,...secundarias.map(rotulo)].filter(Boolean))];
}

const nomeLiga = l => (l && LIGAS[l]?.nome) || l || null;
const num = x => Number.isFinite(x) ? x : null;
const soma = (linhas, campo) => linhas.reduce((s, l) => s + (Number.isFinite(l[campo]) ? l[campo] : 0), 0);
const temAlgum = (linhas, campo) => linhas.some(l => Number.isFinite(l[campo]));
// Atleta do mundo: usa o que está salvo; sem economia salva, aplica a mesma
// fórmula do elenco (economia.js) para valor e salário — nunca um número solto.
const contratoMundo = (bruto, p) => {
  if (!bruto) return {valor: null, salario: null, periodo: 'mensal', anos: Number.isInteger(p.contrato) ? p.contrato : null};
  const anos = Number.isInteger(bruto.contrato) ? bruto.contrato : null;
  const comClube = !!bruto.clubeNome;
  const valor = Number.isFinite(bruto.valor) ? bruto.valor : comClube ? valorMercadoEuro(bruto) : null;
  const salario = Number.isFinite(bruto.salario) ? bruto.salario : comClube ? salarioMensalEuro(bruto) : null;
  return {valor, salario, periodo: 'mensal', anos};
};
const media = valores => { const v = valores.filter(Number.isFinite); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

/** Cards da carreira do usuário, por ano e clube. */
function cardsDoUsuario(c) {
  const mapa = new Map();
  for (const t of c?.temporadas || []) if (t && Number.isFinite(t.ano)) mapa.set(`${t.ano}|${t.clube}`, t);
  return mapa;
}

/** Linhas por temporada com tudo o que o save sabe daquele ano. */
export function temporadasFicha(c = {}, p = {}, bruto = null) {
  const base = historicoAtleta(p);
  const detalhes = new Map();
  for (const r of lerHistoricoTemporadas(bruto || p)) if (Number.isFinite(r.ano)) detalhes.set(`${r.ano}|${r.clube}`, r);
  const cards = p.voce ? cardsDoUsuario(c) : new Map();
  const linhas = base.map(l => {
    const chave = `${l.ano}|${l.clube}`, d = detalhes.get(chave), card = cards.get(chave);
    const jogos = num(l.jogos) ?? num(d?.jogos) ?? num(card?.jogos);
    return {
      ano: num(l.ano), clube: l.clube || null,
      liga: card?.ligaNome || nomeLiga(d?.liga),
      idade: num(card?.idade) ?? num(d?.idadeInicial),
      jogos, gols: num(l.gols) ?? num(d?.gols), assist: num(l.assist) ?? num(d?.assistencias),
      defesas: num(l.defesas), cleanSheets: num(l.cleanSheets),
      nota: jogos > 0 ? (num(card?.nota) ?? (d?.nota > 0 ? d.nota : null)) : null,
      ovr: num(card?.ovr) ?? num(d?.ovrFinal), ovrAntes: num(card?.ovrAntes) ?? num(d?.ovrInicial),
      emprestado: !!card?.emprestado, lesao: card?.lesao || null,
      titulos: Array.isArray(l.titulos) ? l.titulos : (card?.titulos || []).map(t => t.nome).filter(Boolean),
      porCompeticao: Array.isArray(l.porCompeticao) ? l.porCompeticao : [],
    };
  });
  // Atletas do mundo sem arquivo do universo ainda: usa o cadastro sazonal.
  if (!linhas.length && detalhes.size) {
    for (const d of detalhes.values()) linhas.push({
      ano: d.ano, clube: d.clube, liga: nomeLiga(d.liga), idade: num(d.idadeInicial), jogos: num(d.jogos), gols: num(d.gols),
      assist: num(d.assistencias), defesas: null, cleanSheets: null, nota: d.jogos > 0 && d.nota > 0 ? d.nota : null,
      ovr: num(d.ovrFinal), ovrAntes: num(d.ovrInicial), emprestado: false, lesao: null, titulos: [], porCompeticao: [],
    });
  }
  return linhas.sort((a, b) => (a.ano ?? 0) - (b.ano ?? 0));
}

/** Totais da carreira; ausência de dado vira null em vez de zero. */
export function totaisFicha(linhas, conquistas = {todas: []}, selecoes = []) {
  const jogos = soma(linhas, 'jogos'), gols = soma(linhas, 'gols'), assist = soma(linhas, 'assist');
  const notas = linhas.filter(l => Number.isFinite(l.nota) && l.jogos > 0);
  const pesoNotas = notas.reduce((s, l) => s + l.jogos, 0);
  const titulosClube = (conquistas.todas || []).filter(x => x.categoria === 'titulo' && !conquistaDeSelecao(x)).length;
  return {
    temporadas: linhas.length, jogos, gols, assist,
    defesas: temAlgum(linhas, 'defesas') ? soma(linhas, 'defesas') : null,
    cleanSheets: temAlgum(linhas, 'cleanSheets') ? soma(linhas, 'cleanSheets') : null,
    golsPorJogo: jogos ? gols / jogos : null,
    participacoesPorJogo: jogos ? (gols + assist) / jogos : null,
    notaMedia: pesoNotas ? notas.reduce((s, l) => s + l.nota * l.jogos, 0) / pesoNotas : null,
    clubes: new Set(linhas.map(l => l.clube).filter(Boolean)).size,
    titulos: titulosClube,
    premios: (conquistas.todas || []).filter(x => x.categoria === 'premio').length,
    jogosSelecao: selecoes.length ? selecoes.reduce((s, x) => s + x.jogos, 0) : null,
    golsSelecao: selecoes.length ? selecoes.reduce((s, x) => s + x.gols, 0) : null,
  };
}

/** Uma linha por passagem consecutiva por clube (como "Clubes" do FM). */
export function passagensPorClube(linhas, conquistas = {todas: []}) {
  const passagens = [];
  for (const l of linhas) {
    const ultima = passagens.at(-1);
    if (ultima && ultima.clube === l.clube) ultima.linhas.push(l);
    else passagens.push({clube: l.clube, linhas: [l]});
  }
  return passagens.map(({clube, linhas: ls}) => {
    const inicio = ls[0].ano, fim = ls.at(-1).ano;
    const titulos = (conquistas.todas || []).filter(x => x.categoria === 'titulo' && x.clube === clube && Number.isFinite(x.ano) && x.ano >= inicio && x.ano <= fim);
    return {
      clube, inicio, fim, temporadas: ls.length, emprestado: ls.every(l => l.emprestado),
      jogos: soma(ls, 'jogos'), gols: soma(ls, 'gols'), assist: soma(ls, 'assist'),
      notaMedia: media(ls.filter(l => l.jogos > 0).map(l => l.nota)),
      titulos: titulos.length,
    };
  });
}

/** Soma por competição a partir das linhas por temporada. */
export function porCompeticaoFicha(linhas) {
  const mapa = new Map();
  for (const l of linhas) for (const comp of l.porCompeticao || []) {
    if (!comp?.nome) continue;
    const x = mapa.get(comp.nome) || {nome: comp.nome, jogos: 0, gols: 0, assist: 0, defesas: null, temporadas: new Set()};
    x.jogos += comp.jogos || 0; x.gols += comp.gols || 0; x.assist += comp.assist || 0;
    if (Number.isFinite(comp.defesas)) x.defesas = (x.defesas || 0) + comp.defesas;
    if (comp.jogos > 0) x.temporadas.add(l.ano);
    mapa.set(comp.nome, x);
  }
  return [...mapa.values()].map(x => ({...x, temporadas: x.temporadas.size}))
    .filter(x => x.jogos > 0).sort((a, b) => b.jogos - a.jogos || a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Seleções defendidas, pelo arquivo das seleções do universo. */
export function selecoesDoAtleta(c = {}, id) {
  const u = c.tecnico?.universo || c.universo || {};
  const saida = [];
  for (const [pais, s] of Object.entries(u.selecoes || {})) {
    const a = s?.atletas?.[id];
    if (!a || !(a.jogos > 0)) continue;
    const anos = (a.anos || []).filter(Number.isFinite).sort((x, y) => x - y);
    saida.push({pais, jogos: a.jogos || 0, gols: a.gols || 0, assist: a.assist || 0,
      titulos: (a.titulos || []).filter(t => t?.nome), inicio: anos[0] ?? null, fim: anos.at(-1) ?? null, anos});
  }
  return saida.sort((a, b) => b.jogos - a.jogos);
}

/** Troféus agrupados por competição, como a área "Troféus" do FM. */
export function trofeusAgrupados(registros = []) {
  const grupos = new Map();
  for (const x of registros) {
    if (!x?.nome) continue;
    const tipo = x.categoria === 'premio' ? 'premio' : conquistaDeSelecao(x) ? 'selecao' : 'clube';
    const chave = tipo + '|' + x.nome;
    const g = grupos.get(chave) || {nome: x.nome, tipo, categoria: x.categoria, anos: [], clubes: new Set()};
    if (Number.isFinite(x.ano)) g.anos.push(x.ano);
    if (x.clube) g.clubes.add(x.clube);
    g.vezes = (g.vezes || 0) + 1;
    grupos.set(chave, g);
  }
  return [...grupos.values()].map(g => ({...g, anos: [...new Set(g.anos)].sort((a, b) => a - b), clubes: [...g.clubes]}))
    .sort((a, b) => b.vezes - a.vezes || a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Marcos da carreira derivados apenas dos registros. */
export function marcosFicha(linhas, transferencias = [], conquistas = {todas: []}) {
  const comJogos = linhas.filter(l => l.jogos > 0);
  const marcos = [];
  const primeira = comJogos[0];
  if (primeira) marcos.push({id: 'estreia', rotulo: 'Primeira temporada', valor: `${primeira.ano ?? '—'}`, clube: primeira.clube, detalhe: Number.isFinite(primeira.idade) ? `aos ${primeira.idade} anos` : null});
  const artilharia = [...comJogos].sort((a, b) => (b.gols || 0) - (a.gols || 0) || (a.ano ?? 0) - (b.ano ?? 0))[0];
  if (artilharia?.gols > 0) marcos.push({id: 'gols', rotulo: 'Temporada mais goleadora', valor: `${artilharia.gols} gols`, clube: artilharia.clube, detalhe: `${artilharia.ano ?? '—'} · ${artilharia.jogos} jogos`});
  const assistencias = [...comJogos].sort((a, b) => (b.assist || 0) - (a.assist || 0) || (a.ano ?? 0) - (b.ano ?? 0))[0];
  if (assistencias?.assist > 0) marcos.push({id: 'assist', rotulo: 'Mais assistências numa temporada', valor: `${assistencias.assist}`, clube: assistencias.clube, detalhe: `${assistencias.ano ?? '—'}`});
  const nota = [...comJogos].filter(l => Number.isFinite(l.nota) && l.jogos >= 5).sort((a, b) => b.nota - a.nota)[0];
  if (nota) marcos.push({id: 'nota', rotulo: 'Melhor nota média', valor: nota.nota.toFixed(2), clube: nota.clube, detalhe: `${nota.ano ?? '—'}`});
  const ovr = linhas.filter(l => Number.isFinite(l.ovr)).sort((a, b) => b.ovr - a.ovr || (a.ano ?? 0) - (b.ano ?? 0))[0];
  if (ovr) marcos.push({id: 'ovr', rotulo: 'Auge técnico (OVR)', valor: String(ovr.ovr), clube: ovr.clube, detalhe: `${ovr.ano ?? '—'}${Number.isFinite(ovr.idade) ? ` · ${ovr.idade} anos` : ''}`});
  const caras = transferencias.filter(t => Number.isFinite(t.valor) && t.valor > 0).sort((a, b) => b.valor - a.valor);
  if (caras[0]) marcos.push({id: 'transferencia', rotulo: 'Maior transferência', valor: caras[0], clube: caras[0].para, detalhe: `${caras[0].ano ?? '—'}`});
  const titulos = (conquistas.todas || []).filter(x => x.categoria === 'titulo' && Number.isFinite(x.ano)).sort((a, b) => a.ano - b.ano);
  if (titulos[0]) marcos.push({id: 'titulo', rotulo: 'Primeiro título', valor: titulos[0].nome, clube: titulos[0].clube, detalhe: `${titulos[0].ano}`});
  return marcos;
}

/** Monta tudo de uma vez para a ficha. */
export function montarFichaJogador(c = {}, p = {}, {bruto = null, conquistas = {todas: [], titulos: [], premios: []}} = {}) {
  const linhas = temporadasFicha(c, p, bruto);
  const transferencias = historicoTransferenciasAtleta({...p, historicoTemporadas: bruto?.historicoTemporadas || p.historicoTemporadas}, historicoAtleta(p));
  const selecoes = selecoesDoAtleta(c, p.voce ? 'voce' : p.id);
  // Contrato e valor: cadastro do mundo (salário mensal) ou carreira do usuário (salário anual).
  const ultimoCard = p.voce ? [...(c.temporadas || [])].reverse().find(t => Number.isFinite(t?.valor)) : null;
  const contrato = p.aposentado ? null : p.voce
    ? {valor: num(ultimoCard?.valor), salario: num(c.contrato?.salario), periodo: 'anual', anos: num(c.contrato?.restantes)}
    : contratoMundo(bruto, p);
  return {
    linhas, transferencias, selecoes, contrato,
    totais: totaisFicha(linhas, conquistas, selecoes),
    passagens: passagensPorClube(linhas, conquistas),
    competicoes: porCompeticaoFicha(linhas),
    trofeus: trofeusAgrupados(conquistas.todas || []),
    marcos: marcosFicha(linhas, transferencias, conquistas),
    ultima: [...linhas].reverse().find(l => l.jogos > 0) || linhas.at(-1) || null,
  };
}
