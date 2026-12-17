// Diagnóstico de treinador: probabilidade e mercado sob condições controladas.
// Não representa o algoritmo ou as estatísticas do Copero.
import {iniciarCarreiraTecnico,iniciarNoClubeIdolo,CLUBES_CONVITES_TECNICO,probabilidadesConfrontoTecnico,gerarPropostasTecnico,riscoDemissaoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico,passarAnoDesempregado,carreiraTecnicoEncerrada} from '../src/treinador/tecnico.js';
import {writeFileSync} from 'node:fs';
const rngSeed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const media=a=>a.length?+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(3):null;
const atleta={nome:'Auditoria treinador',idade:40,ano:2040,clubeNome:'Santos',aposentado:true,legado:{pontos:600},temporadas:[{ano:2037,clube:'Santos'},{ano:2038,clube:'Santos'},{ano:2039,clube:'Santos'}],totais:{gols:150}};
const base=iniciarCarreiraTecnico(atleta);
const clubes=CLUBES_CONVITES_TECNICO.filter(c=>c.liga==='brasileirao').sort((a,b)=>a.elenco-b.elenco);
if(clubes.length<3)throw Error('Catálogo insuficiente');
const grupos=[['baixo',clubes[0]],['medio',clubes[Math.floor(clubes.length/2)]],['alto',clubes.at(-1)]];
const cenarios=[];
for(const [nivel,clube] of grupos){
 // Estado sintético para isolar qualidade do clube: sem alterar elegibilidade no jogo.
 const t={...base.tecnico,clube:clube.nome,pais:clube.pais,liga:clube.liga,elenco:clube.elenco,reputacao:75,torcida:55,diretoria:60,moral:50,temporadas:[{ano:2039,clube:clube.nome,posicao:8}]};
 const confrontos=grupos.flatMap(([op,ad])=>[true,false].map(casa=>{
 const p=probabilidadesConfrontoTecnico(t,{nome:ad.nome,forca:ad.elenco,casa});
 if(Math.abs(p.vitoria+p.empate+p.derrota-1)>1e-9||Object.values(p).some(x=>x<0||x>1))throw Error('Probabilidades inválidas');
 return {adversario:op,casa,...p};
 }));
 const mercado=[];
 for(const [campanha,anterior] of [['campeao',{campeao:true,posicao:1,cumpriuObjetivo:true,titulosConquistados:['Brasileirão']}],['regular',{posicao:8,cumpriuObjetivo:true}],['ruim',{posicao:17,cumpriuObjetivo:false}]]){
 const ofertas=Array.from({length:100},(_,i)=>gerarPropostasTecnico({...t,temporadas:[{ano:2039,clube:clube.nome,...anterior}]},rngSeed(i+123)).filter(x=>x.tipo==='clube'));
 const flat=ofertas.flat();
 mercado.push({campanha,janelas:ofertas.length,vazias:ofertas.filter(x=>!x.length).length,mediaOfertas:media(ofertas.map(x=>x.length)),forcaMedia:media(flat.map(x=>x.elenco)),abaixo8:flat.filter(x=>x.elenco<clube.elenco-8).length,internacionais:flat.filter(x=>x.pais!==clube.pais).length,total:flat.length});
 }
 cenarios.push({nivel,clube:clube.nome,forca:clube.elenco,confrontos,mercado});
}
const pressoes=[0,25,50,75,100].flatMap(diretoria=>[0,25,50,75,100].map(torcida=>({diretoria,torcida,...riscoDemissaoTecnico({diretoria,torcida})})));
// Carreiras pelo fluxo normal, sem desativar demissões; políticas simples e seeds fixas.
const carreiras=[];
const limite=Number(process.argv[2]||16);
if(!Number.isInteger(limite)||limite<1||limite>30)throw Error('Limite de 1 a 30 anos');
for(let i=0;i<6;i++){
 let c=iniciarCarreiraTecnico({...atleta,nome:'Auditoria '+i}),rng=rngSeed(731+i);
 const op=c.tecnico.opcoesInicio[i%c.tecnico.opcoesInicio.length];
 c=iniciarNoClubeIdolo(c,op.clube);
 const inicial=c.tecnico.clube;let demissoes=0,sabaticos=0,trocas=0;
 const anos=[];
 for(let j=0;j<limite;j++){
  if(carreiraTecnicoEncerrada(c.tecnico))break;
  const t=c.tecnico;
  if(t.demitido||t.desempregado){
   const proposta=(t.propostas||[]).find(p=>p.tipo==='clube');
   if(!proposta){c=passarAnoDesempregado(c,rng);sabaticos++;continue;}
   c=aceitarPropostaTecnico(c,proposta.nome);trocas++;
  }
  if(c.tecnico.fase==='resultado')c=proximaTemporadaTecnico(c);
  const n=c.tecnico.temporadas.length;
  c=simularAnoCompletoTecnico(c,{},rng);
  if(c.tecnico.fase!=='resultado'||c.tecnico.temporadas.length!==n+1)throw Error('Fluxo anual incompleto');
  const a=c.tecnico.temporadas.at(-1);
  if(c.tecnico.copasEmJogo||c.tecnico.temporadaPausada)throw Error('Competição pendente após conclusão anual');
  if(anos.length&&a.ano<=anos.at(-1).ano)throw Error('Ano repetido ou fora de ordem');
  if(new Set(a.titulosConquistados||[]).size!==(a.titulosConquistados||[]).length)throw Error('Troféu duplicado no mesmo ano');
  if(c.tecnico.demitido)demissoes++;
  anos.push({ano:a.ano,clube:a.clube,posicao:a.posicao,campeao:!!a.campeao,titulos:a.titulosConquistados||[],demitido:!!c.tecnico.demitido,ofertas:(c.tecnico.propostas||[]).filter(p=>p.tipo==='clube').length});
 }
 carreiras.push({inicial,demissoes,sabaticos,trocas,anos});
}
const relatorio={referencia:'https://copero.com.ar/juegos/simulador-carrera',origem:'A JOIA, sem métricas do Copero',limite,cenarios,pressoes,carreiras};
writeFileSync('relatorio-treinador-copero.json',JSON.stringify(relatorio,null,2));
console.log(JSON.stringify(relatorio,null,2));
