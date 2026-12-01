export const slugCompeticao = (nome) => (nome || "")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/ı/g, "i")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

const ALIASES = Object.freeze({
  'mundial-de-clubes-fifa':'mundial-de-clubes',
  'bolaouro':'bola-de-ouro',
  'bola-ouro':'bola-de-ouro',
  'botaouro':'bota-de-ouro',
  'bota-ouro':'bota-de-ouro',
  'copa-intercontinental-da-fifa':'copa-intercontinental-fifa',
  'toyota-cup':'copa-intercontinental',
  'copa-das-nacoes-da-oceania':'copa-das-nacoes-da-ofc',
  'concacaf': 'concacaf-champions',
  'copa-libertadores': 'libertadores',
  'conmebol-libertadores': 'libertadores',
  'uefa-champions-league': 'champions-league',
  'uefa-europa-league': 'europa-league',
  'sul-americana': 'copa-sul-americana',
  'conmebol-sudamericana': 'copa-sul-americana',
  'conmebol-sul-americana': 'copa-sul-americana',
  'copa-sudamericana': 'copa-sul-americana',
  'laliga': 'la-liga',
  'la-liga-ea-sports': 'la-liga',
  'laliga-ea-sports': 'la-liga',
  'la-liga-2': 'laliga-2',
  'laliga-hypermotion': 'laliga-2',
  'laliga-ea-sports-hypermotion': 'laliga-2',
  'liga-portugal-betclic': 'liga-portugal',
  'liga-portugal-meu-super': 'liga-portugal-2',
  'copa-do-mundo-fifa': 'copa-do-mundo',
  'fifa-world-cup': 'copa-do-mundo',
  'uefa-conference-league': 'conference-league',
  'uefa-europa-conference-league': 'conference-league',
  'europa-conference-league': 'conference-league',
  'conference': 'conference-league',
  'liga-conferencia': 'conference-league',
  'liga-das-conferencias': 'conference-league',
  'uefa-europa-league-conference': 'conference-league',
  'afc-champions-league-elite': 'champions-asiatica',
  'concacaf-champions-cup': 'concacaf-champions',
  'copa-del-rey': 'copa-do-rei',
  'copa-rei': 'copa-do-rei',
  'coupe-de-france': 'copa-da-franca',
  'taca-portugal': 'taca-de-portugal',
  'saudi-pro-league': 'liga-saudita',
  'mls-cup': 'mls',
  'brasileirao-serie-a': 'brasileirao',
  'campeonato-brasileiro-serie-a': 'brasileirao',
  'campeonato-brasileiro-serie-b': 'brasileirao-serie-b'
});

// Identidade compartilhada por imagens e agrupamento da vitrine.
export const chaveCompeticao = nome => ALIASES[slugCompeticao(nome)] || slugCompeticao(nome);

export function resolverImagemCompeticao(nome, arquivos = {}) {
  const chave = slugCompeticao(nome);
  const canonica = chaveCompeticao(nome);
  const alternativas = Object.keys(ALIASES).filter(k => ALIASES[k] === canonica);
  return arquivos[chave] || arquivos[canonica] || alternativas.map(k => arquivos[k]).find(Boolean) || null;
}

/**
 * Representações de taças estaduais disponibilizadas no Wikimedia Commons.
 * Não são fotos oficiais das federações. Créditos e licenças em
 * arte/competicoes/estaduais-fontes.json.
 *
 * Imagens externas só preenchem lacunas do acervo local. A interface mantém
 * fallback SVG do A JOIA se estiver offline ou a CDN falhar.
 */
export const IMAGENS_ESTADUAIS_COMMONS = Object.freeze({
  'campeonato-baiano': 'https://upload.wikimedia.org/wikipedia/commons/1/18/CampeonatoBaiano2019-.png',
  'campeonato-cearense': 'https://upload.wikimedia.org/wikipedia/commons/2/26/CampeonatoCearense2019-.png',
  'campeonato-pernambucano': 'https://upload.wikimedia.org/wikipedia/commons/a/a5/CampeonatoPernambucano2025-.png',
  'campeonato-amazonense': 'https://upload.wikimedia.org/wikipedia/commons/5/5d/CampeonatoAmazonense2018-.png',
});
export const imagemEstadualCommons = nome => IMAGENS_ESTADUAIS_COMMONS[chaveCompeticao(nome)] || null;
