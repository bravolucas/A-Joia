import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador} from '../src/jogador/rapido.js';
import * as T from '../src/treinador/tecnico.js';
import {janelaIntermediariaAtivaHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
import {ofertasRespondiveisF8,ofertasExpiradasF8} from '../src/treinador/janelaOfertasF8.js';
import {negociarElencoTecnico} from '../src/treinador/mercadoTecnico.js';
import {mensagensEscritorioF10} from '../src/treinador/escritorioF10.js';

// Temporada real da História V2 (Série C, copas encerradas cedo): a janela intermediária
// abre, o calendário para a cada chegada e no último dia de cada proposta, e a liga termina.
test('janela intermediária numa temporada real: paradas por proposta, venda e expiração',()=>{
 const base=criarJogador({nome:'E2E',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'E2E-JANELA'});
 let c=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};const o=c.tecnico.opcoesInicio?.[0];if(o)c=T.iniciarNoClubeIdolo(c,o.clube);c=T.prepararElencoTecnico(c);
 c={...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,listaTransferencia:c.tecnico.gestao.elenco.slice(3,8).map(j=>String(j.mundoId??j.id))}}};
 c=T.iniciarCalendarioTecnico(c,null,()=>.4);
 const paradas=[];let vendida=null;
 for(let i=0;i<600&&c.tecnico.fase==='calendario';i++){
  const t=c.tecnico,j=janelaIntermediariaAtivaHistoria(t);
  if(j){
   const r=ofertasRespondiveisF8(t);paradas.push({dia:j.diaFiscal,evento:!!j.evento,ofertas:r.length});
   if(j.evento)assert.ok(r.some(x=>x.chegada===j.diaFiscal||x.prazo===j.diaFiscal),'parada de evento sempre traz algo a decidir');
   for(const x of r)assert.ok(mensagensEscritorioF10(c).some(m=>m.ofertaId===x.id),'Escritório lista a proposta respondível');
   if(!vendida&&r[0]){const a=negociarElencoTecnico(c,'oferta-aceitar',r[0].id);assert.equal(a.tecnico.avisoGestao.erro,false,a.tecnico.avisoGestao.texto);vendida=r[0];c=a;}
   c=T.avancarCalendarioTecnico(c,{modo:'fecharJanelaIntermediariaHistoria',pausarMercadoHistoria:true},()=>.4);continue;
  }
  const p=T.proximoCompromissoTecnico(t);if(!p)break;const antes=c;
  if(p.tipo==='copa'||p.tipo==='marco')c=T.resolverCopaEscolhaTecnico(c,p.chave,p.decisao?(p.decisao.penaltis?'canto':'controlar'):'continuar');
  else if(p.tipo==='liga'&&!p.adversario?.folga)c=T.avancarCalendarioTecnico(c,{modo:'jogar',estrategia:'manter',pausarMercadoHistoria:true},()=>.4);
  else c=T.avancarCalendarioTecnico(c,{modo:'pular',pausarMercadoHistoria:true},()=>.4);
  if(c.tecnico.resultadoLigaPendente)c=T.avancarCalendarioTecnico(c,{modo:'confirmarResultadoLiga'},()=>.4);
  assert.notStrictEqual(c,antes,'o calendário não trava');
 }
 assert.equal(c.tecnico.fase,'resultado');assert.equal(c.tecnico.temporadas.at(-1).jogos,38);
 assert.ok(paradas.length>=2,'abertura e ao menos uma parada de evento');
 assert.equal(paradas[0].evento,false);assert.equal(paradas[0].dia,168);
 assert.ok(paradas.every((p,i)=>i===0||p.dia>paradas[i-1].dia)&&paradas.every(p=>p.dia>=168&&p.dia<=195));
 assert.ok(vendida,'uma proposta foi aceita');
 assert.ok(!c.mundo.jogadores.some(p=>String(p.id)===String(vendida.mundoId)&&p.clubeNome===c.tecnico.clube),'atleta vendido saiu do clube');
 const itens=c.tecnico.gestao.ofertas.itens.filter(x=>x.janela==='intermediaria');
 assert.ok(itens.every(x=>x.prazo-x.chegada<=6&&x.prazo<=195));
 assert.ok(itens.filter(x=>x.status==='pendente').every(x=>ofertasExpiradasF8(c.tecnico).includes(x)),'sem resposta até o fim, expira');
});
