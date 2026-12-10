// Lote 4: nacionalidade esportiva, sem alterar data de nascimento, clube ou OVR.
// Identidade exata no catálogo inicial, não inferência a partir de sobrenome.
// UEFA: https://www.uefa.com/news-media/mediaservices/informationkits/competitions/uefachampionsleague/2026/match/2046037/
// FIFA: https://www.fifa.com/pt/tournaments/mens/worldcup/canadamexicousa2026/articles/como-foram-os-jogadores-do-brasileirao-na-copa
// Atlético: https://atletico.com.br/galo-alcanca-marca-inedita-com-quatro-convocados-na-copa/
export const NACIONALIDADES_VERIFICADAS_LOTE4=Object.freeze([
 ['Real Madrid','Raúl Asencio','ESP'],['Real Madrid','Antonio Rüdiger','ALE'],['Real Madrid','David Alaba','AUT'],
 ['Real Madrid','Álvaro Carreras','ESP'],['Real Madrid','Fran García','ESP'],['Real Madrid','Ferland Mendy','FRA'],
 ['Real Madrid','Daniel Carvajal','ESP'],['Real Madrid','Eduardo Camavinga','FRA'],['Real Madrid','Dani Ceballos','ESP'],
 ['Real Madrid','Vinicius Júnior','BRA'],['Real Madrid','Franco Mastantuono','ARG'],['Real Madrid','Gonzalo García','ESP'],
 ['Atlético-MG','Alan Franco','EQU'],['Atlético-MG','Angelo Preciado','EQU'],['Atlético-MG','Alan Minda','EQU'],['Atlético-MG','Júnior Alonso','PAR'],
 ['Bragantino','Isidro Pitta','PAR'],['Flamengo','Léo Pereira','BRA'],['Flamengo','Danilo','BRA'],['Flamengo','Alex Sandro','BRA'],
 ['Flamengo','Guillermo Varela','URU'],['Flamengo','De La Cruz','URU'],['Flamengo','Jorge Carrascal','COL'],['Flamengo','Lucas Paquetá','BRA'],['Flamengo','De Arrascaeta','URU'],['Flamengo','Gonzalo Plata','EQU'],
 ['Grêmio','Fábian Balbuena','PAR'],['Internacional','Sérgio Rochet','URU'],['Internacional','Félix Torres','EQU'],
 ['Palmeiras','Gustavo Gómez','PAR'],['Palmeiras','Maurício','BRA'],['Palmeiras','Ramón Sosa','PAR'],
 ['São Paulo','Bobadilla','PAR'],['Vasco da Gama','Andrés Gómez','COL'],['Botafogo','Danilo','BRA'],
 ['Arsenal','Piero Hincapié','EQU'],['Chelsea','Moisés Caicedo','EQU'],['PSG','Willian Pacho','EQU'],['Milan','Pervis Estupiñán','EQU']
].map(Object.freeze));
// Lote 5 — conferência de identidade e nacionalidade esportiva nos plantéis e press kits UEFA.
// https://www.uefa.com/uefachampionsleague/clubs/52919--man-city/squad/
// https://www.uefa.com/uefachampionsleague/clubs/50080--barcel/squad/
// https://www.uefa.com/uefachampionsleague/clubs/7889--liverpool/squad/
// https://www.uefa.com/news-media/mediaservices/informationkits/competitions/uefachampionsleague/2026/match/2046030/
// https://www.uefa.com/news-media/mediaservices/informationkits/competitions/uefachampionsleague/2026/match/2045958/
export const NACIONALIDADES_VERIFICADAS_LOTE5=Object.freeze([
 ["Manchester City","James Trafford","ENG"],
 ["Manchester City","Marcus Bettinelli","ENG"],
 ["Manchester City","Josko Gvardiol","CRO"],
 ["Manchester City","Marc Guéhi","ENG"],
 ["Manchester City","John Stones","ENG"],
 ["Manchester City","Nathan Aké","HOL"],
 ["Manchester City","Max Alleyne","ENG"],
 ["Manchester City","Rayan Aït-Nouri","ALG"],
 ["Manchester City","Nico O'Reilly","ENG"],
 ["Manchester City","Matheus Nunes","POR"],
 ["Manchester City","Rico Lewis","ENG"],
 ["Manchester City","Mateo Kovacic","CRO"],
 ["Manchester City","Rayan Cherki","FRA"],
 ["Manchester City","Jérémy Doku","BEL"],
 ["Manchester City","Antoine Semenyo","GAN"],
 ["Barcelona","Joan García","ESP"],
 ["Barcelona","Wojciech Szczęsny","POL"],
 ["Barcelona","Pau Cubarsí","ESP"],
 ["Barcelona","Eric García","ESP"],
 ["Barcelona","Andreas Christensen","DIN"],
 ["Barcelona","Gerard Martín","ESP"],
 ["Barcelona","João Cancelo","POR"],
 ["Barcelona","Marc Bernal","ESP"],
 ["Barcelona","Fermín López","ESP"],
 ["Liverpool","Freddie Woodman","ENG"],
 ["Liverpool","Ibrahima Konaté","FRA"],
 ["Liverpool","Giovanni Leoni","ITA"],
 ["Liverpool","Joe Gomez","ENG"],
 ["Liverpool","Milos Kerkez","HUN"],
 ["Liverpool","Andrew Robertson","ESC"],
 ["Liverpool","Jeremie Frimpong","HOL"],
 ["Liverpool","Conor Bradley","IRN"],
 ["Liverpool","Ryan Gravenberch","HOL"],
 ["Liverpool","Wataru Endo","JAP"],
 ["Liverpool","Trey Nyoni","ENG"],
 ["Liverpool","Rio Ngumoha","ENG"],
 ["Liverpool","Hugo Ekitiké","FRA"]
].map(Object.freeze));
const mapa=new Map([...NACIONALIDADES_VERIFICADAS_LOTE4,...NACIONALIDADES_VERIFICADAS_LOTE5].map(([clube,nome,nac])=>[clube+'\u0000'+nome,nac]));
export function nacionalidadeVerificadaLote4(nome,clube){return mapa.get(clube+'\u0000'+nome)??null;}
// Lunin é ucraniano, mas UKR não existe no catálogo de seleções. Registrar a
// pendência explicitamente até suportar o país sem quebrar torneios.
export const NACIONALIDADES_FORA_CATALOGO_VERIFICADAS=Object.freeze([{nome:'Andriy Lunin',clube:'Real Madrid',iso:'UKR',pais:'Ucrânia'},{nome:'Abdukodir Khusanov',clube:'Manchester City',iso:'UZB',pais:'Uzbequistão'},{nome:'Giorgi Mamardashvili',clube:'Liverpool',iso:'GEO',pais:'Geórgia'}]);
