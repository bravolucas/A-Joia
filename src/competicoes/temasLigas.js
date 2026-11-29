// Paletas inspiradas nas identidades públicas; ajustes de contraste são do A Joia.
// Fonte: https://logo.premierleague.com/ ; https://www.laliga.com/en-GB/news/laliga-returns-like-never-before-a-new-era-begins
// https://eredivisie.nl/meer/merk/kleuren-en-typografie/ ; https://www.ligaportugal.pt/pages/manual-de-normas-graficas
// https://www.mutabor.de/en/work/dfl-bundesliga-brand-relaunch/ ; https://www.lfp.fr/article/lfp-media-doublement-recompense-pour-son-rebranding-de-ses-competitions
// https://www.lpf.org.ar/notas/institucional/2026/01/21/torneo-apertura-mercado-libre-todo-renovado/
// https://www.tff.org/default.aspx?ftxtID=44963&pageID=201 ; https://www.mark-lucas.com/projects/saudiproleague
// https://www.mlssoccer.com/news/2026-mls-official-match-ball-unveiled
// https://atletico.com.br/wp-content/uploads/2026/01/Manual_de_Competicoes_CBF_2026_f5b02a4e04-compactado.pdf
import {LIGAS} from '../dados/data.js';
import {slugCompeticao} from '../comum/arteCompeticoes.js';
// [cor principal, contraste, fundo, motivo, foto do acervo local, assinatura curta]
const dados={
 brasileirao:['#c8ff00','#5439ed','#18144d','losangos','copa-regional','SÉRIE A'],
 serieB:['#ffe44c','#1762ed','#102b62','escudos','torcida','SÉRIE B'],
 serieC:['#f4b844','#26a9dd','#18334c','faixas','copa-regional','SÉRIE C'],
 serieD:['#a8d9ff','#e1b641','#18334d','grade','porDoSol','SÉRIE D'],
 inglaterra:['#dc8eff','#00f5d4','#37003c','ondas','estadioNoite','PREMIER LEAGUE'],
 inglaterra2:['#e9c77c','#2579e9','#102b54','escudos','tunel','CHAMPIONSHIP'],
 espanha:['#ff6268','#ffffff','#3b1525','cortes','copa-tunel','LALIGA'],
 espanha2:['#40e0d0','#ffffff','#06343e','cortes','refletores','LALIGA 2'],
 italia:['#28c9ff','#3065ff','#09245c','prismas','copa-final-europa','SERIE A'],
 italia2:['#82d35c','#ffffff','#143c36','prismas','torcida','SERIE B'],
 alemanha:['#ff4958','#ffffff','#330d18','faixas','estadioNoite','BUNDESLIGA'],
 alemanha2:['#e6e8eb','#e62339','#292d38','faixas','tunel','2. BUNDESLIGA'],
 franca:['#718dff','#164cff','#08266f','grade','refletores','LIGUE 1'],
 franca2:['#54e5bd','#195b90','#102f48','grade','tunel','LIGUE 2'],
 portugal:['#ffe339','#15254a','#192b4a','raios','copa-tunel','LIGA PORTUGAL'],
 portugal2:['#ff6d77','#ffffff','#421c37','raios','porDoSol','LIGA PORTUGAL 2'],
 holanda:['#759aff','#e5004d','#02216e','orbitas','estadioNoite','EREDIVISIE'],
 turquia:['#ff7777','#f4cb83','#331a25','escudos','torcida','SÜPER LIG'],
 argentina:['#9fe2ff','#f5cf72','#12375b','faixas','copa-final-sul','LIGA PROFESIONAL'],
 arabia:['#72e4d3','#caa5ff','#102d45','orbitas','refletores','SAUDI PRO LEAGUE'],
 mls:['#ff7782','#418dff','#142951','cortes','estadioNoite','MLS'],
 sulamericano:['#a8d5ff','#e6bf78','#15304e','losangos','copa-regional','AMÉRICA DO SUL']
};
const porNome=Object.fromEntries(Object.entries(LIGAS).map(([id,l])=>[slugCompeticao(l.nome),id]));
const aliases={'laliga':'espanha','la-liga-ea-sports':'espanha','laliga-ea-sports':'espanha','laliga-hypermotion':'espanha2','la-liga-2':'espanha2','laliga-ea-sports-hypermotion':'espanha2','brasileirao-serie-a':'brasileirao','serie-a-enilive':'italia','serie-bkt':'italia2','ligue-1-mcdonald-s':'franca','ligue-2-bkt':'franca2','liga-portugal-betclic':'portugal','liga-portugal-meu-super':'portugal2','liga-portugal-2-meu-super':'portugal2','saudi-pro-league':'arabia','roshn-saudi-league':'arabia','trendyol-super-lig':'turquia','vriendenloterij-eredivisie':'holanda','sky-bet-championship':'inglaterra2'};
export function temaLiga(nome='',ligaId){
 const slug=slugCompeticao(nome),id=dados[ligaId]?ligaId:porNome[slug]||aliases[slug]||'liga';
 const [cor,secundaria,fundo,motivo,cena,sigla]=dados[id]||['#99c7ff','#4983eb','#152b4b','grade','estadioNoite',nome||'LIGA'];
 return {id,cor,secundaria,fundo,motivo,cena,sigla};
}
