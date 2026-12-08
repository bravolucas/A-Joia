// Linha de base do Técnico História (v2): tamanho do save, tempo por temporada e memória.
// Uso: node --expose-gc scripts/medir-treinador-historia.mjs [anos=5]
// Mede em Node (desktop); o celular costuma ser 4–6× mais lento. Serve para comparar fases.
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico,passarAnoDesempregado} from '../src/treinador/tecnico.js';
import {serializarCarreira} from '../src/simulacao/arquivoSave.js';
const anos=Number(process.argv[2]||5);
const mb=n=>(n/1048576).toFixed(2);
const heap=()=>{globalThis.gc?.();return process.memoryUsage().heapUsed;};
const base=criarJogador({nome:'Medicao Historia',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'MEDICAO-HISTORIA'});
let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);
c=prepararElencoTecnico(c);
const linhas=[];
for(let i=0;i<anos;i++){
 const t0=performance.now();
 if(c.tecnico.fase==='resultado'){
  if(c.tecnico.demitido||c.tecnico.desempregado){const p=c.tecnico.propostas?.find(p=>p.tipo!=='selecao');if(!p){c=passarAnoDesempregado(c);continue;}c=aceitarPropostaTecnico(c,p.nome);}
  c=proximaTemporadaTecnico(c);
 }
 c=prepararElencoTecnico(c);
 c=simularAnoCompletoTecnico(c);
 const ms=performance.now()-t0;
 const semUniverso={...c,tecnico:{...c.tecnico,universo:undefined},universo:undefined};
 const t1=performance.now();const ser=serializarCarreira(c);const msSer=performance.now()-t1;
 linhas.push({ano:c.tecnico.ano-1,clube:c.tecnico.clube,simulacao_ms:Math.round(ms),serializar_ms:Math.round(msSer),save_comprimido_MB:mb(ser.length*2),json_sem_arquivo_MB:mb(JSON.stringify(semUniverso).length),mundo_MB:mb(JSON.stringify(c.mundo||{}).length),jogadores:c.mundo?.jogadores?.length,ativos:c.mundo?.jogadores?.filter(p=>!p.aposentado).length,heap_MB:mb(heap())});
 c=JSON.parse(JSON.stringify(c));
}
console.table(linhas);
