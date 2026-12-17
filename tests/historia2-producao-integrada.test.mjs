import test from 'node:test';
import assert from 'node:assert/strict';
import {lancesJogadorCopa} from '../src/jogador/copasJogador.js';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
const c={museuId:'integracao-producao',ano:2030,posicao:'ATA',attrs:{finalizacao:90,passe:75,drible:80},historia2:{versao:1,ativo:true,motorLiga:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1}};
const card={ano:2030,clube:'A',posicao:'ATA',share:.8,jogos:0,gols:0,assist:0};
const jogo={casa:'A',fora:'B',golsCasa:3,golsFora:1};
const cp={usuario:'A',resultado:{jogo}};
const ctx={titular:1,entrada:1,carga:null};
test('H6 integração lances de liga independem de orçamento e cronologia preserva placar',()=>{
 const a=iniciarLivroH6(c,card,{optIn:true});let gols=0,assist=0;
 for(let i=0;i<100;i++){
  const chave='liga-'+i,l=lancesJogadorCopa(a,cp,chave,ctx);
  assert.deepEqual(l,lancesJogadorCopa({...a,jogos:50,gols:100,assist:100,copaLances:{j:{gols:100,assist:100}}},cp,chave,ctx));
  assert.equal(l.minutos,90);assert.ok(l.gols+l.assist<=3);
  assert.equal(l.eventos.length,l.gols+l.assist);
  assert.ok(l.eventos.every(e=>e.minuto>=1&&e.minuto<=90));
  assert.equal(l.cronologia.at(-1).golsCasa,3);assert.equal(l.cronologia.at(-1).golsFora,1);
  const b=registrarPartidaH6(a,{...jogo,ano:2030,competicao:'liga',data:1,lances:l},chave);
  assert.equal(b.livroH6.partidas[0].ficha.gols,l.gols);assert.equal(b.livroH6.partidas[0].ficha.assistencias,l.assist);
  gols+=l.gols;assist+=l.assist;
 }
 assert.ok(gols>0&&assist>0);
});
test('H6 integração respeita modo comparativo e afastamento',()=>{
 const a=iniciarLivroH6(c,card,{optIn:true});
 const legado=iniciarLivroH6({...c,historia2:{...c.historia2,motorProducaoAtiva:0}},card,{optIn:true});
 assert.equal(lancesJogadorCopa(legado,cp,'liga-zero',ctx).gols,0);
 assert.equal(lancesJogadorCopa(legado,cp,'liga-zero',ctx).assist,0);
 const ausente=lancesJogadorCopa(a,cp,'afastado',{...ctx,saude:{situacao:'afastado',limite:0}});
 assert.equal(ausente.jogou,false);assert.equal(ausente.gols+ausente.assist,0);assert.equal(ausente.motivoAusencia,'lesao-h7');
 const retorno=lancesJogadorCopa(a,cp,'retorno',{...ctx,saude:{situacao:'retorno',limite:45}});
 assert.equal(retorno.minutos,45);assert.ok(retorno.eventos.every(e=>e.minuto<=45));
});
