/** Referências visuais das marcas das ligas, consultadas no Wikimedia Commons.
 * Os arquivos podem representar versões de temporadas distintas; não são
 * certificação de identidade vigente nem autorização de uso comercial.
 * O agrupamento fictício sulamericano não possui uma marca oficial.
 * Não são utilizados para determinar a simulação. O fallback é a taça local.
 * Créditos, autoria e licenciamento individual na página de cada arquivo.
 */
export const ARQUIVOS_LOGOS_LIGAS=Object.freeze({
  "brasileirao": "Campeonato Brasileiro Série A logo (2026).svg",
  "serieB": "Campeonato Brasileiro Série B logo (2025).svg",
  "serieC": "Campeonato Brasileiro Série C logo (2022).svg",
  "serieD": "Campeonato Brasileiro Série D logo (2022).svg",
  "inglaterra": "Premier League.svg",
  "inglaterra2": "EFL Championship Wordmark.svg",
  "espanha": "LaLiga EA Sports 2023 Vertical Logo.svg",
  "espanha2": "LaLiga Hypermotion 2023 Vertical Logo.svg",
  "italia": "Serie A Made in Italy logo.svg",
  "italia2": "Logo-LNPB.png",
  "alemanha": "Bundesliga logo.svg",
  "alemanha2": "2. Fußball-Bundesliga Logo.png",
  "franca": "Logo Ligue 1 McDonald's 2024.svg",
  "franca2": "Logo Ligue 2 BKT 2024.svg",
  "portugal": "Liga Portugal Betclic logo.svg",
  "portugal2": "Liga Portugal Meu Super logo.svg",
  "holanda": "VriendenLoterij Eredivisie Logo.png",
  "turquia": "Trendyol Süper Lig logo dikey.svg",
  "argentina": "Liga Profesional de Fútbol (Argentina) wordmark.svg",
  "arabia": "Saudi Pro League Logo.svg",
  "mls": "MLS Official Logo.svg"
});
const caminho=id=>ARQUIVOS_LOGOS_LIGAS[id]?encodeURIComponent(ARQUIVOS_LOGOS_LIGAS[id].replaceAll(' ','_')):null;
export function fonteLogoLiga(id){
 const nome=caminho(id);
 return nome?'https://commons.wikimedia.org/wiki/File:'+nome:null;
}
export function imagemLogoLiga(id){
 const nome=caminho(id);
 return nome?'https://commons.wikimedia.org/wiki/Special:FilePath/'+nome+'?width=240':null;
}
