// H13 — patrocínios pessoais (motor História 2.0). Marcas fictícias; valores em mil EUR.
// Três propostas por temporada, determinísticas; o atleta assina uma quando não tem
// patrocínio vigente. A receita entra no fechamento financeiro da temporada.
import {relacoesImprensaH10} from './coberturaImprensaH10.js';

const MARCAS = Object.freeze([
  {id: 'estavel', nome: 'Banco Alicerce', tipo: 'Estável', anos: 3, fator: 1.0, descricao: 'Contrato longo e seguro, sem exigências.'},
  {id: 'imagem', nome: 'Refrigerante Brisa', tipo: 'Imagem', anos: 1, fator: 1.3, fama: 3, descricao: 'Paga mais e aumenta a fama, mas dura só uma temporada.'},
  {id: 'desempenho', nome: 'Chuteiras Trovão', tipo: 'Desempenho', anos: 2, fator: 0.75, porGol: 0.02, descricao: 'Base menor e bônus por gol na temporada.'},
]);
const num = v => (Number.isFinite(v) ? v : 0);
export const FAMA_MINIMA = 20;

/** Fator da imprensa: média das relações H10 (0,8 a 1,2). */
export function fatorImprensaH13(c) {
  const rel = relacoesImprensaH10(c);
  if (!rel.length) return 1;
  const media = rel.reduce((s, v) => s + v.relacao, 0) / rel.length;
  return Math.round((0.8 + 0.4 * media / 100) * 100) / 100;
}

export function patrocinioVigenteH13(c, ano = c?.ano) {
  const p = c?.patrocinioH13;
  return p?.versao === 1 && ano >= p.inicio && ano < p.inicio + p.anos ? p : null;
}

export function ofertasPatrocinioH13(c) {
  if (!c || c.tecnico || c.aposentado || !Number.isInteger(c.ano) || (c.idade ?? 0) < 17) return [];
  if (patrocinioVigenteH13(c)) return [];
  const fama = Math.max(0, Math.min(100, num(c.fama)));
  // As marcas só procuram a partir de fama 20 (≈40 mil por ano); fama 50 ≈ 0,8 mi; fama 80 ≈ 2,5 mi.
  if (fama < FAMA_MINIMA) return [];
  const base = Math.round((20 + Math.pow(fama - 15, 1.9) * 0.9) * fatorImprensaH13(c));
  return MARCAS.map(m => ({...m, anual: Math.max(5, Math.round(base * m.fator))}));
}

export function assinarPatrocinioH13(c, id) {
  const o = ofertasPatrocinioH13(c).find(x => x.id === id);
  if (!o) return c;
  return {...c, patrocinioH13: {versao: 1, id: o.id, marca: o.nome, tipo: o.tipo, anual: o.anual, inicio: c.ano, anos: o.anos, ...(o.fama ? {fama: o.fama} : {}), ...(o.porGol ? {porGol: o.porGol} : {})}};
}

/** Receita do patrocínio na temporada `ano`, com bônus por gol quando houver. */
export function receitaPatrocinioH13(c, ano, gols = 0) {
  const p = patrocinioVigenteH13(c, ano);
  if (!p) return null;
  const bonus = p.porGol ? Math.round(p.anual * p.porGol * Math.max(0, num(gols))) : 0;
  return {marca: p.marca, valor: p.anual + bonus, bonus, fama: p.fama || 0};
}
