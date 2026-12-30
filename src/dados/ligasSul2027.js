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
};
export const IDS_SUL_2027=Object.keys(LIGAS_SUL_2027);
export const REBAIXADOS_SUL_2026=new Set(['Danubio','Cerro Largo','Unión Española']);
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
