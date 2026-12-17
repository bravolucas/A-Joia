import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {criarJogador} from '../src/jogador/rapido.js';
import * as T from '../src/treinador/tecnico.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {renovarJogadorTecnico} from '../src/treinador/mercadoTecnico.js';
import {janelaRecrutamentoHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
import {creditoAplicadoValidoF2} from '../src/simulacao/creditoPermanenteF2.js';
import {perfilAtletaHistoria,calcularOvrPerfilHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
import {diagnosticarPilotoF2} from './diagnosticar-piloto-f2.mjs';
const anos=Number(process.argv[2]||10),origem=process.argv[3]||'direta',modo=process.argv[4]||'ativo',seed=process.argv[5]||'A',saida=process.argv[6]||'auditoria/f2.json';
assert.ok(Number.isInteger(anos)&&anos>=1&&anos<=30);assert.ok(['direta','legado'].includes(origem));assert.ok(['ativo','controle'].includes(modo));
const ativo=modo==='ativo',base=criarJogador({nome:'Auditoria F2 '+seed,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'AUDIT-F2-'+seed});
const perfil={...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null};
const jogador=origem==='legado'?{...perfil,aposentado:true,temporadas:[{ano:perfil.ano-1,clube:'Corinthians',titulos:[]}],legado:{pontos:600}}:perfil;
let c=origem==='legado'?T.iniciarCarreiraTecnico(jogador):T.iniciarCarreiraTecnicoDireta(jogador,'equilibrado');
c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2,pilotoEvolucaoMensalF2:ativo}};
const o=c.tecnico.opcoesInicio?.[0];if(o)c=T.iniciarNoClubeIdolo(c,o.clube);c=T.prepararElencoTecnico(c);
const rel={versao:1,anos,origem,modo,seed,concluido:false,temporadas:[],totalAplicados:0,totalPontosMensais:0,renovacoes:0,recusasRenovacao:0};
mkdirSync(dirname(saida),{recursive:true});
const gravar=()=>writeFileSync(saida,JSON.stringify(rel,null,2));
function flag(){c={...c,tecnico:{...c.tecnico,pilotoEvolucaoMensalF2:ativo}};}
function renovar(){
 if(!janelaRecrutamentoHistoria(c.tecnico)?.aberta)return;
 const g=c.tecnico.gestao;if(!g?.cadastroUnificado||g.clube!==c.tecnico.clube||g.ano!==c.tecnico.ano)return;
 for(const p of g.elenco.filter(p=>p.contrato===1&&!p.emprestimo).sort((a,b)=>(b.qualidade??0)-(a.qualidade??0)||String(a.id).localeCompare(String(b.id)))){
  try{const n=renovarJogadorTecnico(c,p.id,3);const atleta=n.tecnico.gestao.elenco.find(x=>x.id===p.id);assert.ok(atleta?.contrato>1);c=n;rel.renovacoes++;}catch{rel.recusasRenovacao++;}
 }
}
const aptos=(p,clube)=>p.clubeNome===clube&&!p.aposentado&&!p.voce&&!p.emprestimo&&Number.isInteger(p.idade)&&p.idade>=15&&p.idade<=22&&Number.isInteger(p.ovr)&&Number.isInteger(p.potencial)&&p.potencial>p.ovr;
for(let i=0;i<anos;i++){
 const ano=c.tecnico.ano;
 if(c.tecnico.fase==='resultado'){
  if(c.tecnico.demitido||c.tecnico.desempregado){
   const proposta=c.tecnico.propostas?.find(p=>p.tipo!=='selecao');
   if(!proposta){c=T.passarAnoDesempregado(c);assert.equal(c.tecnico.ano,ano+1);rel.temporadas.push({ano,status:'desempregado'});gravar();c=JSON.parse(JSON.stringify(c));continue;}
   c=T.aceitarPropostaTecnico(c,proposta.nome);
  }
  c=T.proximaTemporadaTecnico(c);
 }
 flag();c=T.prepararElencoTecnico(c);renovar();
 const clube=c.tecnico.clube,abertura=new Map(c.mundo.jogadores.filter(p=>aptos(p,clube)).map(p=>[String(p.id),{ovr:p.ovr,idade:p.idade,potencial:p.potencial}]));
 const rng=geradorTecnico('AUDIT-F2-'+seed+'|'+ano);
 c=T.iniciarCalendarioTecnico(c,null,rng);assert.equal(c.tecnico.fase,'calendario');
 const aplicados=new Map(),diagnosticos=[];let passos=0,recargas=0,maxSaldo=0,ultimoMes=null;
 for(;passos<250&&T.proximoCompromissoTecnico(c.tecnico);passos++){
  const n=T.avancarCalendarioTecnico(c,{modo:'pular'},rng);assert.notStrictEqual(n,c,'calendário parado');c=n;
  const saldo=c.tecnico.saldoMensalF2;if(saldo?.ano===ano)maxSaldo=Math.max(maxSaldo,saldo.mesesFechados?.length||0);
  if(ativo&&c.tecnico.fase==='calendario'&&saldo?.ano===ano&&saldo.mesAberto!==ultimoMes){ultimoMes=saldo.mesAberto;const diag=diagnosticarPilotoF2(c);diagnosticos.push(diag);console.log(JSON.stringify({diagnosticoF2:diag}));}
  for(const p of c.mundo.jogadores){
   const cr=p.creditoMensalAplicadoF2;if(!cr||cr.ano!==ano)continue;
   assert.ok(ativo,'controle não deve aplicar crédito');
   assert.ok(creditoAplicadoValidoF2(p,{ano,temporada:(c.mundo.temporada||0)+1}),'crédito inválido: '+p.id);
   const inicial=abertura.get(String(p.id));
   if(inicial)assert.equal(cr.ovrInicial,inicial.ovr,'base da temporada alterada');
   const antes=aplicados.get(String(p.id));
   if(antes){assert.equal(cr.ovrInicial,antes.ovrInicial);assert.ok(cr.aplicado>=antes.aplicado);}
   assert.equal(calcularOvrPerfilHistoria(perfilAtletaHistoria(p).atributos,p.posicao),p.ovr);
   assert.ok(p.ovr<=p.potencial);
   aplicados.set(String(p.id),{...cr,clube:p.clubeNome});
  }
  if(passos===15||passos===35){c=JSON.parse(JSON.stringify(c));recargas++;}
 }
 assert.equal(c.tecnico.fase,'resultado');assert.equal(c.tecnico.ano,ano+1);
 const finais=new Map(c.mundo.jogadores.map(p=>[String(p.id),p]));
 const ganhos=[];for(const [id,cr] of aplicados){
  const p=finais.get(id);assert.ok(p,'atleta desapareceu no fechamento: '+id);
  assert.equal(p.creditoMensalAplicadoF2,undefined,'crédito não encerrado');
  const limite=cr.idadeInicial+1<=20?6:4;
  assert.ok(p.ovr>=cr.ovrInicial+cr.aplicado&&p.ovr<=Math.min(cr.potencial,cr.ovrInicial+limite),'dupla aplicação ou perda de crédito: '+id);
  ganhos.push({id,idade:cr.idadeInicial,ovrInicial:cr.ovrInicial,aplicado:cr.aplicado,ovrFinal:p.ovr,clubeInicial:clube,clubeFinal:p.clubeNome});
 }
 const pontos=ganhos.reduce((s,x)=>s+x.aplicado,0);rel.totalAplicados+=ganhos.length;rel.totalPontosMensais+=pontos;
 const linha={ano,clube,status:'concluida',passos,recargas,aptos:abertura.size,mesesObservados:maxSaldo,aplicados:ganhos.length,pontos,ganhos,diagnosticos};rel.temporadas.push(linha);gravar();console.log(JSON.stringify({...linha,ganhos:undefined}));
 c=JSON.parse(JSON.stringify(c));
}
assert.equal(rel.temporadas.length,anos);if(!ativo)assert.equal(rel.totalAplicados,0);rel.concluido=true;gravar();console.log(JSON.stringify({origem,modo,seed,totalAplicados:rel.totalAplicados,totalPontosMensais:rel.totalPontosMensais,renovacoes:rel.renovacoes,recusasRenovacao:rel.recusasRenovacao}));
