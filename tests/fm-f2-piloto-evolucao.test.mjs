import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarSaldoMensalF2,consultarSaldoMensalF2} from '../src/treinador/saldoMensalF2.js';
import {registrarAcompanhamentoMensalF2} from '../src/treinador/acompanhamentoMensalF2.js';
import {aplicarPilotoEvolucaoMensalF2} from '../src/treinador/sincronizarEvolucaoMensalF2.js';
import {aplicarCreditoMensalAtletaF2} from '../src/simulacao/creditoPermanenteF2.js';
import {elencosParaLigasRapidas} from '../src/jogador/escalacoesLigasRapido.js';
import * as T from '../src/treinador/tecnico.js';
import {criarJogador} from '../src/jogador/rapido.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
const p={id:'p',clubeNome:'A',idade:19,posicao:'MC',ovr:55,potencial:97,picoIdade:28,profissionalismo:95,salario:10,contrato:2};
const c={mundo:{temporada:4,jogadores:[p]},tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030}};
function jogar(c,mes,fracao){
 const j={ano:2030,data:mes+fracao,partidaId:mes+'-'+fracao,casa:'A',fora:'B',golsCasa:1,golsFora:0,escalacao:{clube:'A'},cargaFisicaHistoria:Array.from({length:11},(_,i)=>[i?'outro'+i:'p',90])};
 const t=registrarAcompanhamentoMensalF2(c.tecnico,j);
 return {...c,tecnico:registrarSaldoMensalF2(c,t,j)};
}
test('F2 piloto: saldo continua após primeiro ganho inteiro e preserva a base da temporada',()=>{
 let a=c;for(let i=1;i<=6;i++){a=jogar(a,i,.1);a=jogar(a,i,.5);}a=jogar(a,7,.1);
 const r=a.tecnico.saldoMensalF2.atletas[0],novo=aplicarCreditoMensalAtletaF2(p,r,{ano:2030,temporada:5,seed:'teste'});
 assert.ok(novo.ovr>55);a={...a,mundo:{...a.mundo,jogadores:[novo]}};
 a=jogar(a,7,.5);a=jogar(a,8,.1);
 const s=consultarSaldoMensalF2(a.tecnico,novo,5);
 assert.equal(s.ovrInicial,55);assert.equal(s.meses,7);assert.equal(s.aplicado,novo.ovr-55);
 assert.equal(a.tecnico.saldoMensalF2.atletas[0].base.ovr,55);
 assert.strictEqual(aplicarPilotoEvolucaoMensalF2(a),a);
});
test('F2 piloto: flag ausente preserva estado, flag ativa sincroniza e recusa partida pendente',()=>{
 const mundo={temporada:4,jogadores:[p]},g={clube:'A',ano:2030,cadastroUnificado:1,elenco:[{...p,mundoId:'p',qualidade:55}]};
 const x={...c,mundo,tecnico:{...c.tecnico,fase:'calendario',gestao:g,saldoMensalF2:{versao:1,clube:'A',ano:2030,atletas:[{id:'p',base:{id:'p',idade:20,posicao:'MC',ovr:55,potencial:97,picoIdade:28},contexto:{estrutura:95,treino:1},utilizacoes:Array(6).fill(1)}]},temporadaPausada:{tipo:'calendario',indice:0,calendario:[],mundo:{mercadoCanonicoHistoria:true,equipes:[],elencos:elencosParaLigasRapidas(mundo.jogadores)}}}};
 assert.strictEqual(aplicarPilotoEvolucaoMensalF2(x),x);
 const piloto={...x,tecnico:{...x.tecnico,pilotoEvolucaoMensalF2:true}};
 const bloqueado={...piloto,tecnico:{...piloto.tecnico,partidaManualHistoria:{}}};assert.strictEqual(aplicarPilotoEvolucaoMensalF2(bloqueado),bloqueado);
 const n=aplicarPilotoEvolucaoMensalF2(piloto);assert.ok(n.mundo.jogadores[0].ovr>55);assert.equal(n.tecnico.gestao.elenco[0].qualidade,n.mundo.jogadores[0].ovr);
 assert.strictEqual(aplicarPilotoEvolucaoMensalF2(n),n);
});
test('F2 piloto: carreira completa registra crédito antes do fechamento e não o reaplica', {timeout:180000},()=>{
 const rng=geradorTecnico('F2-PILOTO-REAL');
 const base=criarJogador({nome:'Auditoria F2',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'F2-PILOTO-REAL'});
 let a=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 a={...a,tecnico:{...a.tecnico,motorTecnicoVersao:2,pilotoEvolucaoMensalF2:true}};
 const o=a.tecnico.opcoesInicio?.[0];if(o)a=T.iniciarNoClubeIdolo(a,o.clube);a=T.prepararElencoTecnico(a);
 // Fixture de alta lacuna para tornar observável a aplicação; não altera dados reais.
 const clube=a.tecnico.clube,ids=new Map();
 const jogadores=a.mundo.jogadores.map(j=>{if(j.clubeNome!==clube||j.aposentado||j.voce)return j;const n={...j,idade:19,potencial:99,profissionalismo:95};ids.set(String(j.id),n);return n;});
 a={...a,mundo:{...a.mundo,jogadores},tecnico:{...a.tecnico,gestao:{...a.tecnico.gestao,elenco:a.tecnico.gestao.elenco.map(j=>{const n=ids.get(String(j.mundoId??j.id));return n?{...j,idade:n.idade,potencial:n.potencial,profissionalismo:n.profissionalismo}:j;})}}};
 const ano=a.tecnico.ano;
 a=T.iniciarCalendarioTecnico(a,null,rng);assert.equal(a.tecnico.fase,'calendario');
 const aplicados=new Map();
 for(let i=0;i<200&&T.proximoCompromissoTecnico(a.tecnico);i++){
  const b=T.avancarCalendarioTecnico(a,{modo:'pular'},rng);assert.notStrictEqual(b,a);a=b;
  for(const j of a.mundo.jogadores){const cr=j.creditoMensalAplicadoF2;if(cr?.ano===ano){assert.equal(j.ovr,cr.ovrInicial+cr.aplicado);aplicados.set(String(j.id),cr);}}
  if(i===20)a=JSON.parse(JSON.stringify(a));
 }
 assert.equal(a.tecnico.fase,'resultado');assert.ok(aplicados.size>0,'o calendário real precisa aplicar algum crédito');
 for(const j of a.mundo.jogadores){const cr=aplicados.get(String(j.id));if(!cr)continue;assert.equal(j.creditoMensalAplicadoF2,undefined);assert.ok(j.ovr>=cr.ovrInicial+cr.aplicado&&j.ovr<=cr.ovrInicial+6);}
});
