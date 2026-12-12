// Tempo do avanço jogo a jogo no Técnico História (v2): uma temporada inteira,
// um compromisso por passo, como o jogador faz no calendário.
// Uso: node scripts/medir-avanco-jogo-a-jogo.mjs [codigo=MEDICAO-RODADAS]
// Mede em Node (desktop); o celular costuma ser 4–6× mais lento. Serve para comparar versões.
import {criarJogador} from '../src/jogador/rapido.js';
import * as T from '../src/treinador/tecnico.js';
import {janelaIntermediariaAtivaHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
const codigo=process.argv[2]||'MEDICAO-RODADAS';
const base=criarJogador({nome:'Medicao Rodadas',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo});
let c=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
const o=c.tecnico.opcoesInicio?.[0];if(o)c=T.iniciarNoClubeIdolo(c,o.clube);
c=T.prepararElencoTecnico(c);c=T.iniciarCalendarioTecnico(c,null,()=>.4);
const passos=[];const inicio=performance.now();
for(let i=0;i<800&&c.tecnico.fase==='calendario';i++){
 const t=c.tecnico,t0=performance.now();let tipo;
 if(janelaIntermediariaAtivaHistoria(t)){tipo='janela';c=T.avancarCalendarioTecnico(c,{modo:'fecharJanelaIntermediariaHistoria',pausarMercadoHistoria:true},()=>.4);}
 else{
  const p=T.proximoCompromissoTecnico(t);if(!p)break;tipo=p.tipo;
  if(p.tipo==='copa'||p.tipo==='marco')c=T.resolverCopaEscolhaTecnico(c,p.chave,p.decisao?(p.decisao.penaltis?'canto':'controlar'):'continuar');
  else if(p.tipo==='liga'&&!p.adversario?.folga)c=T.avancarCalendarioTecnico(c,{modo:'jogar',estrategia:'manter',pausarMercadoHistoria:true},()=>.4);
  else c=T.avancarCalendarioTecnico(c,{modo:'pular',pausarMercadoHistoria:true},()=>.4);
  if(c.tecnico.resultadoLigaPendente)c=T.avancarCalendarioTecnico(c,{modo:'confirmarResultadoLiga'},()=>.4);
 }
 passos.push({tipo,ms:performance.now()-t0});
}
const ord=passos.map(p=>p.ms).sort((a,b)=>a-b),q=f=>Math.round(ord[Math.min(ord.length-1,Math.floor(f*ord.length))]);
console.table([{clube:c.tecnico.clube,fase:c.tecnico.fase,passos:passos.length,total_ms:Math.round(performance.now()-inicio),mediana_ms:q(.5),p90_ms:q(.9),max_ms:q(1)}]);
