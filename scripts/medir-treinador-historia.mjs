// Linha de base do Técnico História (v2): tamanho do save, tempo por temporada e memória.
// Uso: node --expose-gc scripts/medir-treinador-historia.mjs [anos=5] [marcos=4,10,30,45] [saida.json]
// Mede em Node (desktop); o celular costuma ser 4–6× mais lento. Serve para comparar fases.
// A simulação é medida em toda temporada; gravação, tamanhos por campo e o
// ciclo salvar/recarregar (JSON) só nos marcos, para a bateria de 45 anos caber no CI.
// A gravação segue o caminho do jogo com IndexedDB: o registro principal vai por
// clone estruturado (aqui, v8.serialize) e o arquivo histórico (universo) em gzip.
// O serializador LZ de reserva (sem IndexedDB) não é medido: em 10 temporadas ele
// leva dezenas de minutos sobre ~75 MB e o localStorage já não comportaria o save.
import {writeFileSync} from 'node:fs';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico,passarAnoDesempregado} from '../src/treinador/tecnico.js';
import {serialize} from 'node:v8';
import {codificarArquivoHistorico} from '../src/simulacao/arquivoHistoricoGzip.js';
const anos=Number(process.argv[2]||5);
const marcos=new Set(String(process.argv[3]||'4,10,30,45').split(',').map(Number).filter(n=>n>0));
marcos.add(anos);
const saida=process.argv[4]||null;
const mb=n=>(n/1048576).toFixed(2);
const tam=x=>JSON.stringify(x??null).length;
const heap=()=>{globalThis.gc?.();return process.memoryUsage().heapUsed;};
const base=criarJogador({nome:'Medicao Historia',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'MEDICAO-HISTORIA'});
let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);
c=prepararElencoTecnico(c);
const linhas=[],marcosMedidos=[];
for(let i=0;i<anos;i++){
 const t0=performance.now();
 if(c.tecnico.fase==='resultado'){
  if(c.tecnico.demitido||c.tecnico.desempregado){const p=c.tecnico.propostas?.find(p=>p.tipo!=='selecao');if(!p){c=passarAnoDesempregado(c);continue;}c=aceitarPropostaTecnico(c,p.nome);}
  c=proximaTemporadaTecnico(c);
 }
 c=prepararElencoTecnico(c);
 c=simularAnoCompletoTecnico(c);
 const linha={temporada:i+1,ano:c.tecnico.ano-1,clube:c.tecnico.clube,simulacao_ms:Math.round(performance.now()-t0)};
 if(marcos.has(i+1)){
  const semUniverso={...c,tecnico:{...c.tecnico,universo:undefined},universo:undefined};
  const t1=performance.now();const clone=serialize(semUniverso);linha.registro_clone_ms=Math.round(performance.now()-t1);
  const t3=performance.now();const arq=await codificarArquivoHistorico(c.tecnico.universo||c.universo,{compressaoDireta:true});linha.arquivo_gzip_ms=Math.round(performance.now()-t3);
  const bytesArquivo=arq?.dados?.size??arq?.dados?.byteLength??null;
  const temporadas=c.tecnico.temporadas||[];
  const registros=temporadas.reduce((s,a)=>s+(a.confrontos||[]).reduce((x,j)=>x+tam(j.registroPartida),0),0);
  Object.assign(linha,{registro_clone_MB:mb(clone.length),arquivo_gzip_MB:bytesArquivo==null?null:mb(bytesArquivo),json_sem_arquivo_MB:mb(tam(semUniverso)),
   temporadas_tecnico_MB:mb(tam(temporadas)),registros_partida_MB:mb(registros),
   mundo_MB:mb(tam(c.mundo||{})),jogadores:c.mundo?.jogadores?.length,ativos:c.mundo?.jogadores?.filter(p=>!p.aposentado).length});
  // Recarga: o save precisa sobreviver ao ciclo JSON sem perder a temporada.
  const t2=performance.now();c=JSON.parse(JSON.stringify(c));linha.recarga_ms=Math.round(performance.now()-t2);
  linha.heap_MB=mb(heap());
  marcosMedidos.push(linha);
 }
 linhas.push(linha);
 console.error(`temporada ${i+1}/${anos}: ${JSON.stringify(linha)}`);
}
console.table(marcosMedidos);
const sim=linhas.map(x=>x.simulacao_ms).sort((a,b)=>a-b);
const resumo={anos,temporadas_simuladas:linhas.length,simulacao_mediana_ms:sim[Math.floor(sim.length/2)]??null,simulacao_max_ms:sim.at(-1)??null,marcos:marcosMedidos};
console.log(JSON.stringify(resumo));
if(saida)writeFileSync(saida,JSON.stringify({resumo,linhas},null,1));
