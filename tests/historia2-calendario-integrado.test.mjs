import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,jogarTemporada,aplicarMomento} from '../src/jogador/rapido.js';
import {avancarCalendarioJogador,concluirEventoJogador,proximoCompromissoJogador} from '../src/jogador/copasJogador.js';
import {iniciarLivroH6,resumirLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarBaseMensalH4,observarLigaH4} from '../src/jogador/historia2/integracaoMensal.js';
import {projetarCentralHistoria2} from '../src/jogador/historia2/central.js';
import {SAVE_HISTORIA} from '../src/simulacao/chavesCarreira.js';

test('H6 acompanha calendário real, sem mudar resultado nem gerar lances',()=>{
 const c=criarJogador({nome:'Auditoria H6',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',simulacaoLiga:'jogo-a-jogo',codigo:'H6CAL-FLAMENGO'});
 c.clubeNome='Flamengo';c.flags.baseEscolhida=true;c.museuId='audit-h6';
 const r=jogarTemporada(c,{copasInterativas:true});
 let legado=JSON.parse(JSON.stringify(r.card)),piloto=iniciarBaseMensalH4(c,iniciarLivroH6(r.c,JSON.parse(JSON.stringify(r.card)),{optIn:true}),{optIn:true});
 assert.ok(piloto.livroH6);assert.ok(piloto.baseMensalH4);
 const avanca=(card)=>{
  const p=proximoCompromissoJogador(card);
  if(p?.tipo==='momento')return concluirEventoJogador(aplicarMomento(card,true));
  if(p?.tipo==='selecao')return concluirEventoJogador({...card,copa:{...card.copa,fim:true}});
  return avancarCalendarioJogador(card,p?.tipo==='liga'?{modo:'jogar',estrategia:'atacar'}:{modo:'pular'});
 };
 for(let i=0;i<50&&proximoCompromissoJogador(legado);i++){
  legado=JSON.parse(JSON.stringify(avanca(legado)));piloto=JSON.parse(JSON.stringify(avanca(piloto)));
  const {livroH6,baseMensalH4,...resto}=piloto;
  // Apenas o metadado de duração pode ser acrescentado à cópia recente.
  const semExtra=k=>({...k,...(k.calendarioRecentes?{calendarioRecentes:k.calendarioRecentes.map(({prorrogacao,...j})=>j)}:{})});
  assert.deepEqual(semExtra(resto),semExtra(legado));
  if(livroH6.partidas.length>=10&&livroH6.partidas.some(p=>p.competicao==='liga')&&observarLigaH4(piloto)?.projecao.mesesObservados>0)break;
 }
 const livro=piloto.livroH6,m=resumirLivroH6(livro);
 assert.ok(m.partidas>=10,'retenção superior às oito partidas recentes');
 assert.ok(livro.partidas.some(p=>p.competicao==='liga'&&p.ficha));
 assert.equal(m.conflito,false);assert.equal(new Set(livro.partidas.map(p=>p.id)).size,m.partidas);
 assert.equal(m.minutos,livro.partidas.reduce((n,p)=>n+(p.ficha?.minutos||0),0));
 const modelo=projetarCentralHistoria2({v:1,c:r.c,card:piloto,etapa:'calendario'},SAVE_HISTORIA,{preview:true,ovr:70});
 assert.deepEqual(modelo.participacao,m);
 assert.ok(modelo.mensal?.projecao.mesesObservados>0,'ao menos uma janela de liga realmente fechada');
 assert.deepEqual(modelo.mensal,observarLigaH4(piloto));
});
