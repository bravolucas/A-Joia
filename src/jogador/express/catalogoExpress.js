import {LIGAS_SUL_2027,IDS_SUL_2027} from '../../dados/ligasSul2027.js';
import {extrasSulDoAno,paisClubeSul} from '../../competicoes/clubesInternacionais.js';
// Catálogo do Express: o do jogo mais as terceiras divisões europeias, que existem
// só para haver queda (e volta) na segunda. Forças e cores são aproximações de design.
import {CLUBES,LIGAS} from '../../dados/data.js';
const ligas={inglaterra3:['League One',.55,'Acesso à Championship'],espanha3:['Primera Federación',.5,'Acesso à LaLiga 2'],italia3:['Serie C (Itália)',.5,'Acesso à Serie B'],alemanha3:['3. Liga',.52,'Acesso à 2. Bundesliga'],franca3:['National (França)',.48,'Acesso à Ligue 2'],portugal3:['Liga 3 (Portugal)',.42,'Acesso à Liga Portugal 2']};
const times={
 inglaterra3:'Huddersfield Town:57:#0E63AD,Reading:55:#004494,Barnsley:55:#D71921,Plymouth Argyle:55:#003C2F,Blackpool:54:#F68712,Rotherham United:53:#E31E24,Wigan Athletic:53:#1D59AF,Peterborough United:53:#005BAA,Stockport County:55:#0A3A82,Wycombe Wanderers:54:#0E8CCB,Leyton Orient:52:#C5202E,Exeter City:50:#D8232A,Northampton Town:49:#7B2D3E,Mansfield Town:50:#F9B41F,Burton Albion:48:#F6C700,Stevenage:50:#C8102E,Doncaster Rovers:49:#D71920,Port Vale:48:#E0A526,Bradford City:52:#8A1538,AFC Wimbledon:48:#1F3F94',
 espanha3:'Ponferradina:52:#2A5CAA,Gimnàstic:52:#9E1B32,Ibiza:51:#4FA9DD,Real Murcia:52:#C8102E,Hércules:51:#1D5BA4,Algeciras:48:#D2232A,Alcorcón:50:#F3C300,Lugo:49:#D71920,Barakaldo:47:#F2C500,Arenteiro:47:#2E7D32,Cultural Leonesa:52:#B5121B,Unionistas:47:#5F6B7A,Zamora:47:#C62828,Sabadell:50:#1E5AA8,CE Europa:47:#1B4F9C,Antequera:48:#2E7D32,Marbella:48:#1565C0,Teruel:46:#C62828,Mérida:47:#5F6B7A,Talavera:46:#1E5AA8',
 italia3:'Vicenza:53:#C8102E,Triestina:49:#C62828,Perugia:51:#D2232A,Ascoli:51:#5F6B7A,Ternana:51:#C8102E,Benevento:52:#F2C200,Foggia:49:#B71C1C,Pescara:52:#2E9BD6,Livorno:48:#7A1F2B,Arezzo:50:#7B1E2B,Siracusa:46:#3FA3DC,Catania:52:#1E63B0,Crotone:50:#B3132B,Cosenza:50:#B3132B,Potenza:47:#C62828,Trapani:49:#7A1F2B,Novara:47:#1E63B0,Lecco:47:#1F5FAE,Pro Vercelli:46:#5F6B7A,Casertana:47:#C62828',
 alemanha3:'Rot-Weiss Essen:53:#C8102E,1860 München:53:#5DADE2,Hansa Rostock:54:#1A8FCB,Alemannia Aachen:51:#F2C500,Waldhof Mannheim:50:#1F5FAE,Saarbrücken:52:#1E63B0,Osnabrück:51:#6A2C91,Duisburg:51:#2F6DB5,Energie Cottbus:53:#C8102E,Viktoria Köln:49:#8E1B2C,Verl:49:#5F6B7A,Wehen Wiesbaden:50:#C62828,Ingolstadt:51:#C8102E,Erzgebirge Aue:49:#6A2C91,Jahn Regensburg:50:#C62828,Dynamo Dresden:55:#F2C500,Arminia Bielefeld:55:#1565C0,Havelse:46:#C62828,Schweinfurt:46:#2E7D32,Stuttgarter Kickers:47:#1E5AA8',
 franca3:'Sochaux:52:#F2C500,Dijon:51:#C8102E,Orléans:49:#E0A526,Valenciennes:50:#C8102E,Châteauroux:47:#1E5AA8,Concarneau:47:#1565C0,Versailles:48:#1E63B0,Quevilly-Rouen:47:#D2232A,FC Rouen:49:#C8102E,Bourg-en-Bresse:47:#2F6DB5,Le Puy:46:#1E63B0,Villefranche:46:#1E5AA8,Aubagne:46:#F2C500,Fleury:46:#C62828,Nancy:52:#C8102E,Grenoble:53:#1E5AA8,Annecy:52:#C8102E,Boulogne:50:#C8102E',
 portugal3:'Académica:50:#5F6B7A,Belenenses:50:#1E5AA8,Varzim:48:#5F6B7A,Vitória de Setúbal:49:#1F8A4C,Sporting da Covilhã:47:#2E7D32,Trofense:46:#C8102E,Amarante:46:#5F6B7A,Fafe:46:#C8A100,União de Santarém:47:#C62828,Atlético CP:46:#F2C500,Caldas:45:#5F6B7A,1º Dezembro:45:#1E5AA8,Sanjoanense:45:#5F6B7A,Paredes:45:#C62828'
};
export const LIGAS_EXPRESS={...LIGAS,...Object.fromEntries(Object.entries(ligas).map(([id,[nome,mult,promocao]])=>[id,{nome,mult,promocao,naoJogavel:true,reserva:true}]))};
const existentes=new Set(CLUBES.map(c=>c.nome));
const base=[...CLUBES,...Object.entries(times).flatMap(([liga,t])=>t.split(',').map(x=>{const [nome,forca,cor]=x.split(':');return {nome,forca:+forca,cor,liga,reserva:true};}).filter(c=>!existentes.has(c.nome)))];

const porPais=new Map();
for(const id of IDS_SUL_2027){
 const {nome,pais,mult}=LIGAS_SUL_2027[id];
 porPais.set(pais,id);
 LIGAS_EXPRESS[id]={nome,mult,continental:'Libertadores'};
}
// As oito equipes já presentes mantêm a posição original no catálogo.
export const CLUBES_EXPRESS=base.map(c=>{
 const liga=porPais.get(paisClubeSul(c.nome));
 return liga?{...c,liga,ligaAnterior:c.liga}:c;
});
for(const {nome,forca,cor,pais} of extrasSulDoAno(2027)){
 const liga=porPais.get(pais);
 if(liga&&!existentes.has(nome))CLUBES_EXPRESS.push({nome,forca,cor,liga,novoSul:true});
}
