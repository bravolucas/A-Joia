// Diagnóstico F13.1/F16.3: trajetória da força dos clubes no Treinador História V2.
// Uso: node scripts/diagnosticar-forca-clubes-historia.mjs [anos=10] [semente=A] [saida.json]
// Só lê o estado após cada temporada; não altera regras. Mede força dinâmica
// (forcasMundo), divisão (ligasMundo) e o estoque de atletas de elite.
import {writeFileSync} from 'node:fs';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico,passarAnoDesempregado} from '../src/treinador/tecnico.js';
import {CLUBES,LIGAS} from '../src/dados/data.js';
const anos=Number(process.argv[2]||10),semente=process.argv[3]||'A',saida=process.argv[4];
const base=criarJogador({nome:'Diagnostico Forca '+semente,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'DIAG-FORCA-'+semente});
let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);
c=prepararElencoTecnico(c);
const faixa=f=>f>=78?'grande':f>=68?'medio':'pequeno';
const inicial=new Map(CLUBES.map(cl=>[cl.nome,cl]));
const nivelLiga=id=>LIGAS[id]?.nivel??(LIGAS[id]?.promocao?2:1);
const linhas=[],t0=performance.now();
for(let i=0;i<anos;i++){
 // Sem proposta, o técnico passa o ano desempregado e o mundo segue simulado.
 let desempregado=false;
 if(c.tecnico.fase==='resultado'&&(c.tecnico.demitido||c.tecnico.desempregado)){
  const p=c.tecnico.propostas?.find(p=>p.tipo!=='selecao');
  if(p)c=aceitarPropostaTecnico(c,p.nome);else{c=passarAnoDesempregado(c);desempregado=true;}
 }
 if(!desempregado){
  if(c.tecnico.fase==='resultado')c=proximaTemporadaTecnico(c);
  c=prepararElencoTecnico(c);c=simularAnoCompletoTecnico(c);
 }
 const t=c.tecnico,f=t.forcasMundo||{},ligas=t.ligasMundo||{};
 const grupos={};
 for(const [nome,cl] of inicial){
  const v=f[nome];if(!Number.isFinite(v))continue;
  const g=grupos[faixa(cl.forca)]??={n:0,soma:0,delta:0,quedaForte:0,caiuDivisao:0};
  g.n++;g.soma+=v;g.delta+=v-cl.forca;if(v-cl.forca<=-8)g.quedaForte++;
  const ligaAtual=ligas[nome]||cl.liga;if(ligaAtual!==cl.liga&&nivelLiga(ligaAtual)>nivelLiga(cl.liga))g.caiuDivisao++;
 }
 const ativos=(c.mundo?.jogadores||[]).filter(j=>!j.aposentado);
 linhas.push({ano:t.ano-1,
  ...Object.fromEntries(Object.entries(grupos).flatMap(([k,g])=>[[k+'_media',+(g.soma/g.n).toFixed(1)],[k+'_delta',+(g.delta/g.n).toFixed(1)],[k+'_queda8',g.quedaForte],[k+'_desceu',g.caiuDivisao]])),
  elite80:ativos.filter(j=>j.ovr>=80).length,elite85:ativos.filter(j=>j.ovr>=85).length,ativos:ativos.length,
  desempregado,seg:Math.round((performance.now()-t0)/1000)});
 console.error('temporada',i+1,'ok');
 if(saida)writeFileSync(saida,JSON.stringify({semente,anos,parcial:true,linhas},null,1));
 c=JSON.parse(JSON.stringify(c));
}
const piores=[...inicial.values()].filter(cl=>cl.forca>=78).map(cl=>({clube:cl.nome,inicial:cl.forca,final:c.tecnico.forcasMundo?.[cl.nome],liga:(c.tecnico.ligasMundo||{})[cl.nome]||cl.liga,ligaInicial:cl.liga})).filter(x=>Number.isFinite(x.final)).sort((a,b)=>(a.final-a.inicial)-(b.final-b.inicial)).slice(0,12);
console.table(linhas);console.table(piores);
if(saida)writeFileSync(saida,JSON.stringify({semente,anos,linhas,piores},null,1));
