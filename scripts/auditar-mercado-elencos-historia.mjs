import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarCarreiraTecnico,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico,passarAnoDesempregado} from '../src/treinador/tecnico.js';
import {CLUBES} from '../src/dados/data.js';
import {auditarMercadoElencosHistoria,fotografiaVinculosHistoria,fluxosElencosHistoria,detalharSaidasMercadoF8} from '../src/simulacao/auditoriaMercadoElencosHistoria.js';
const anos=Number(process.argv[2]||10),origem=process.argv[3]||'direta',seed=process.argv[4]||'A',saida=process.argv[5]||'auditoria/mercado-elencos.json';
assert.ok(Number.isInteger(anos)&&anos>=1&&anos<=30);assert.ok(['direta','legado'].includes(origem));
const base=criarJogador({nome:'Auditoria Elencos '+seed,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'AUDIT-ELENCOS-'+seed});
const perfil={...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null};
const jogador=origem==='legado'?{...perfil,aposentado:true,temporadas:[{ano:perfil.ano-1,clube:'Corinthians',titulos:[]}],legado:{pontos:600}}:perfil;
let c=origem==='legado'?iniciarCarreiraTecnico(jogador):iniciarCarreiraTecnicoDireta(jogador,'equilibrado');
c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
mkdirSync(new URL('.',new URL('file://'+process.cwd()+'/'+saida)).pathname,{recursive:true});
const relatorio={origem,seed,anos,concluido:false,fotografias:[]};
let anterior=null;
const observar=new Set(['CSA','Confiança']);
function registrar(etapa,ano){
 const audit=auditarMercadoElencosHistoria(c,CLUBES),fluxos=anterior?fluxosElencosHistoria(anterior,c):null;
 const criticos=new Set([...observar,...audit.clubes.filter(x=>x.controlado||x.profissionais<11).map(x=>x.clube),...(relatorio.fotografias.at(-1)?.clubes||[]).filter(x=>x.controlado||x.profissionais<11).map(x=>x.clube)]);
 const rastreio=anterior?detalharSaidasMercadoF8(anterior,c,criticos):[];
 relatorio.fotografias.push({etapa,ano,clubeTreinador:c.tecnico.clube,tipoEquipe:c.tecnico.tipoEquipe??null,...audit,fluxos,rastreio});
 if(rastreio.length)console.log(JSON.stringify({rastreioMercadoF8:true,etapa,ano,clubeTreinador:c.tecnico.clube,saidas:rastreio}));
 writeFileSync(saida,JSON.stringify(relatorio,null,2));
 console.log(JSON.stringify({etapa,ano,resumo:audit.resumo,porControle:audit.porControle,mercado:audit.mercado,piores:audit.clubes.slice(0,5).map(x=>({clube:x.clube,controlado:x.controlado,profissionais:x.profissionais,carencia:x.carenciaPosicional,base:x.base,margem:x.margem})),fluxoMercado:fluxos?.mercado}));
 anterior=fotografiaVinculosHistoria(c);
}
registrar('inicio',c.tecnico.ano);
for(let i=0;i<anos;i++){
 const ano=c.tecnico.ano;
 if(c.tecnico.fase==='resultado'){
  if(c.tecnico.demitido||c.tecnico.desempregado){
   const p=c.tecnico.propostas?.find(p=>p.tipo!=='selecao');
   if(!p){c=passarAnoDesempregado(c);assert.equal(c.tecnico.ano,ano+1);registrar('fechamento-desempregado',ano);c=JSON.parse(JSON.stringify(c));continue;}
   c=aceitarPropostaTecnico(c,p.nome);
  }
  c=proximaTemporadaTecnico(c);
 }
 c=prepararElencoTecnico(c);registrar('pretemporada',ano);
 c=simularAnoCompletoTecnico(c);
 assert.equal(c.tecnico.fase,'resultado');assert.equal(c.tecnico.ano,ano+1);
 registrar('fechamento',ano);c=JSON.parse(JSON.stringify(c));
}
relatorio.concluido=true;writeFileSync(saida,JSON.stringify(relatorio,null,2));
