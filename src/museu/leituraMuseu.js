// Núcleo de leitura e validação do Museu, sem catálogo nem motor esportivo.
export const CHAVE_MUSEU = 'ajoia_museu_v1';
export const CATEGORIAS = ['tacas', 'camisas', 'feitos'];
export const texto = x => typeof x === 'string' ? x.slice(0, 180) : '';
export const numero = x => Number.isFinite(+x) ? Math.max(0, +x) : 0;
export const armazenamentoMuseu = () => { try { return globalThis.localStorage; } catch { return null; } };
export const museuVazio = () => ({ versao: 1, tacas: {}, camisas: {}, feitos: {} });
export function historiaSegura(h){if(!h||typeof h!=='object')return undefined;return{anos:(Array.isArray(h.anos)?h.anos:[]).filter(Number.isFinite).slice(0,60),numeros:(Array.isArray(h.numeros)?h.numeros:[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=99).slice(0,30),posicoes:(Array.isArray(h.posicoes)?h.posicoes:[]).filter(x=>typeof x==='string').map(texto).slice(0,15),feito:texto(h.feito),...(h.idolo===true?{idolo:true}:{})};}
export function validarMuseu(dados) {
  if (!dados || dados.versao !== 1 || !CATEGORIAS.every(k => dados[k] && typeof dados[k] === 'object' && !Array.isArray(dados[k]))) throw new Error('Esse arquivo não é uma coleção válida do A-Joia.');
  const seguro = museuVazio();
  for (const cat of CATEGORIAS) for (const [id, item] of Object.entries(dados[cat])) {
    if (!/^[a-z0-9-]+$/.test(id) || ['__proto__', 'constructor', 'prototype'].includes(id) || !item || typeof item.fontes !== 'object' || !item.fontes) continue;
    const fontes = {};
    for (const [fonte, registro] of Object.entries(item.fontes)) if (/^(rapido|completo):/.test(fonte) && registro && numero(registro.quantidade) > 0) fontes[fonte] = { quantidade: Math.floor(numero(registro.quantidade)), atleta: texto(registro.atleta), papel: registro.papel === 'Treinador' ? 'Treinador' : 'Jogador', clube: texto(registro.clube), ano: texto(String(registro.ano ?? '')), ...(registro.historia?{historia:historiaSegura(registro.historia)}:{}) };
    if (Object.keys(fontes).length) seguro[cat][id] = { id, nome: texto(item.nome), tipo: texto(item.tipo), desbloqueadoEm: texto(item.desbloqueadoEm), fontes };
  }
  return seguro;
}
export function lerMuseu(storage = armazenamentoMuseu()) {
  try { const raw = storage?.getItem(CHAVE_MUSEU); return raw ? validarMuseu(JSON.parse(raw)) : museuVazio(); } catch { return museuVazio(); }
}
