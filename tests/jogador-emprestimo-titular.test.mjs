import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador,ofertasEmprestimo,iniciarEmprestimo,aceitaTitularEmprestimo,shareGarantido,clubeDe,ovrDe,jogarTemporada} from '../src/jogador/rapido.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';
function atleta(){
 const c=criarJogador({nome:'Emprestado',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'EMP-4',simulacaoLiga:'jogo-a-jogo',ritmo:'normal'});
 c.museuId='emp';c.clubeNome='Flamengo';c.primeiroClube='Flamengo';c.flags.baseEscolhida=true;c.contrato={...c.contrato,clube:'Flamengo',restantes:3,anos:3};
 return c;
}
test('vaga de titular só onde o clube aceita, e vale no clube de destino',()=>{
 const c=atleta(),destinos=ofertasEmprestimo(c);assert.ok(destinos.length);
 const ovr=ovrDe(c);
 for(const d of destinos)assert.equal(aceitaTitularEmprestimo(c,d.nome),ovr>=clubeDe(d.nome).forca-2);
 const recusa=destinos.find(d=>!aceitaTitularEmprestimo(c,d.nome));
 if(recusa)assert.throws(()=>iniciarEmprestimo(c,recusa.nome,1,{exigirTitular:true}),/titular/);
 const aceita=destinos.find(d=>aceitaTitularEmprestimo(c,d.nome));
 if(aceita){const e=iniciarEmprestimo(c,aceita.nome,1,{exigirTitular:true});
  assert.equal(e.emprestimo.papel,'titular');assert.ok(shareGarantido(e,aceita.nome)>0.8);assert.equal(shareGarantido(e,'Flamengo'),0);
  const sem=iniciarEmprestimo(c,aceita.nome,1);assert.equal(sem.emprestimo.papel,undefined);assert.equal(shareGarantido(sem,aceita.nome),0);}
});
test('no motor novo, a vaga exigida aumenta a titularidade no empréstimo',{timeout:300000},()=>{
 const FLAGS={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1};
 const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));
 const c=atleta();c.historia2=FLAGS;
 // Destino fraco o bastante para aceitar a condição.
 const destino=ofertasEmprestimo(c).find(d=>aceitaTitularEmprestimo(c,d.nome));
 if(!destino)return;
 // No empréstimo a temporada usa a participação (share); a garantia entra nela.
 const temporada=x=>jogarTemporada(x,{copasInterativas:false,prepararCard}).card;
 const com=temporada(iniciarEmprestimo(c,destino.nome,1,{exigirTitular:true})),sem=temporada(iniciarEmprestimo(c,destino.nome,1));
 assert.ok(!com.lesao,'temporada sem lesão: a participação mede só a vaga');
 assert.ok(com.share>=0.8,`participação com a vaga exigida: ${com.share}`);
 assert.ok(com.share>=sem.share,`com ${com.share} contra ${sem.share} sem`);
 assert.ok(com.jogos>=sem.jogos);
});
