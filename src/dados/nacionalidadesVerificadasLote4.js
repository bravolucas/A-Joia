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
const mapa=new Map(NACIONALIDADES_VERIFICADAS_LOTE4.map(([clube,nome,nac])=>[clube+'\u0000'+nome,nac]));
export function nacionalidadeVerificadaLote4(nome,clube){return mapa.get(clube+'\u0000'+nome)??null;}
// Lunin é ucraniano, mas UKR não existe no catálogo de seleções. Registrar a
// pendência explicitamente até suportar o país sem quebrar torneios.
export const NACIONALIDADES_FORA_CATALOGO_VERIFICADAS=Object.freeze([{nome:'Andriy Lunin',clube:'Real Madrid',iso:'UKR',pais:'Ucrânia'}]);
