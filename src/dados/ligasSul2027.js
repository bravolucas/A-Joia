// Fotografia da primeira divisão. Ordem dos grupos continentais: dois diretos,
// dois preliminares e quatro da Sul-Americana. Não repetir em anos simulados.
export const LIGAS_SUL_2027={
 colombia:{pais:'Colômbia',nome:'Liga Colombiana',nac:'COL',copa:'Copa Colombia',mult:.66,
  vagas:['Junior de Barranquilla','Independiente Santa Fe','América de Cali','Atlético Nacional',
    'Independiente Medellín','Once Caldas','Deportivo Cali','Atlético Bucaramanga'],
  novos:[
   ['Águilas Doradas',64,'#d8a93c'],['Alianza FC',60,'#194ba1'],['Cúcuta Deportivo',60,'#bf192d'],
   ['Deportes Quindío',57,'#18944c'],['Deportivo Pasto',64,'#183889'],['Fortaleza CEIF',61,'#d93b38'],
   ['Internacional de Bogotá',61,'#702652'],['Llaneros FC',60,'#e68620'],['Real Cartagena',57,'#ffcb22'],
  ]},
 uruguai:{pais:'Uruguai',nome:'Primera División Uruguaya',nac:'URU',copa:'Copa Uruguay',mult:.64,
  vagas:['Liverpool de Montevidéu','Peñarol','Montevideo City Torque','Nacional de Montevidéu',
    'Montevideo Wanderers','Deportivo Maldonado','Albion','Racing de Montevidéu'],
  novos:[
   ['Albion',61,'#1c3670'],['Boston River',63,'#1a7956'],['Central Español',57,'#ce2030'],
   ['Cerro',59,'#73b7db'],['Colón de Montevidéu',54,'#138540'],['Deportivo Maldonado',62,'#b81b36'],
   ['Juventud de Las Piedras',60,'#0345a6'],['Plaza Colonia',57,'#148158'],['Rentistas',56,'#d41b26'],
   ['Montevideo City Torque',66,'#76b7db'],
  ]},
 chile:{pais:'Chile',nome:'Liga de Primera',nac:'CHI',copa:'Copa Chile',mult:.65,
  vagas:['Colo-Colo','Universidad de Chile','Coquimbo Unido','Everton de Viña del Mar',
    'Universidad Católica','Deportes La Serena','Ñublense','Deportes Limache'],
  novos:[
   ['Deportes Concepción',58,'#64268d'],['Deportes La Serena',61,'#92263a'],['Deportes Limache',63,'#ba2329'],
   ['Ñublense',64,'#c91723'],["O'Higgins",65,'#70bee9'],['San Luis de Quillota',56,'#f7d52f'],
  ]},
 equador:{pais:'Equador',nome:'LigaPro',nac:'EQU',copa:'Copa Ecuador',mult:0.65,
  vagas:['Independiente del Valle', 'Macará', 'Aucas', 'Universidad Católica de Quito', 'Libertad de Loja', 'LDU de Quito', 'Guayaquil City', 'Barcelona de Guayaquil'],
  novos:[
   ['Macará',68,'#56b5e0'],
   ['Libertad de Loja',63,'#f78028'],
   ['Guayaquil City',63,'#9cdeef'],
   ['Leones FC',61,'#ec2427'],
   ['Orense',62,'#008847'],
   ['Técnico Universitario',58,'#d62428'],
   ['Atlético Rojiblanco',56,'#b92331'],
   ['9 de Octubre',56,'#65a2d2'],
  ]},
 paraguai:{pais:'Paraguai',nome:'Copa de Primera',nac:'PAR',copa:'Copa Paraguay',mult:0.62,
  vagas:['Olimpia', 'Nacional de Asunción', 'Libertad', 'Recoleta FC', 'Guaraní', 'Cerro Porteño', 'Sportivo Ameliano', 'Sportivo Trinidense'],
  novos:[
   ['Recoleta FC',65,'#f2cc29'],
   ['Sportivo Trinidense',62,'#214d9a'],
   ['Deportivo Santaní',55,'#333333'],
   ['General Caballero JLM',56,'#b32222'],
   ['Sportivo 2 de Mayo',60,'#78b6de'],
  ]},
 peru:{pais:'Peru',nome:'Liga 1',nac:'PER',copa:'Copa de la Liga Peruana',mult:0.61,
  vagas:['Alianza Lima', 'Universitario de Deportes', 'Melgar', 'Sport Huancayo', 'Cienciano', 'Sporting Cristal', 'Cusco FC', 'Deportivo Garcilaso'],
  novos:[
   ['Alianza Atlético',61,'#2d7ace'],
   ['Atlético Grau',59,'#b22e35'],
   ['Carlos A. Mannucci',57,'#244aba'],
   ['CD Moquegua',57,'#892534'],
   ['Comerciantes Unidos',58,'#792573'],
   ['Juan Pablo II College',58,'#edcb13'],
   ['Los Chankas',60,'#82213c'],
   ['Universidad San Martín',57,'#eeeeee'],
   ['ADT de Tarma',61,'#85c4eb'],
  ]},
 bolivia:{pais:'Bolívia',nome:'División Profesional',nac:'BOL',copa:'Copa Bolivia',mult:0.57,
  vagas:['Always Ready', 'Bolívar', 'Real Potosí', 'The Strongest', 'Nacional Potosí', 'Aurora', 'Guabirá', 'Oriente Petrolero'],
  novos:[
   ['Real Potosí',63,'#814b98'],
   ['Guabirá',60,'#ca2020'],
   ['ABB',55,'#eecc11'],
   ['Independiente Petrolero',60,'#c92929'],
   ['Real Tomayapo',58,'#167b54'],
   ['San Juan',54,'#3152ae'],
   ['San Antonio Bulo Bulo',59,'#258550'],
   ['Real Oruro',56,'#af2329'],
   ['FC Universitario de Vinto',58,'#b42020'],
  ]},
 venezuela:{pais:'Venezuela',nome:'Liga FUTVE',nac:'VEN',copa:'Copa Venezuela',mult:0.55,
  vagas:['Carabobo', 'Metropolitanos', 'Deportivo La Guaira', 'Deportivo Táchira', 'Universidad Central de Venezuela', 'Portuguesa de Acarigua', 'Estudiantes de Mérida', 'Academia Puerto Cabello'],
  novos:[
   ['Portuguesa de Acarigua',60,'#ab1920'],
   ['Estudiantes de Mérida',60,'#be2020'],
   ['Academia Puerto Cabello',62,'#ea8425'],
   ['Barquisimeto',53,'#bd2533'],
   ['Rayo Zuliano',56,'#286ac5'],
   ['Trujillanos',55,'#e5bc20'],
   ['Zamora de Barinas',57,'#eeeeee'],
  ]},
};
export const PILOTO_SUL=['colombia','uruguai','chile'];
export const IDS_SUL_2027=Object.keys(LIGAS_SUL_2027);
export const REBAIXADOS_SUL_2026=new Set(['Danubio','Cerro Largo','Unión Española','El Nacional','Guairena','Jorge Wilstermann','Zamora']);
export const NOVOS_SUL_2027=Object.values(LIGAS_SUL_2027).flatMap(({pais,novos})=>
 novos.map(([nome,forca,cor])=>({nome,forca,cor,pais})));

export function vagasSulAbertura2027(){
 const vagas={};
 for(const {vagas:lista} of Object.values(LIGAS_SUL_2027)){
  lista.forEach((nome,i)=>{
   vagas[nome]={ano:2027,competicao:i<4?'libertadores':'sulamericana',
     entrada:i===2||i===3?'pre':'principal',motivo:'Classificação real para 2027'};
  });
 }
 return vagas;
}
