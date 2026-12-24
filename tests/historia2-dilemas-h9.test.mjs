import test from 'node:test';
import assert from 'node:assert/strict';
import {EVENTOS,criarJogador} from '../src/jogador/rapido.js';
import {promessaQuebradaH9,registrarDilemaH9,bonusJanelaDilemaH9} from '../src/jogador/historia2/dilemasH9.js';
import {relacoesImprensaH10} from '../src/jogador/historia2/coberturaImprensaH10.js';

const ficha=titular=>({jogou:titular!==null,titular:titular===true,minutos:titular?90:0,nota:6.5,gols:0,assistencias:0});
function atleta(titularidades){
 const c=criarJogador({nome:'Dilema',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'H9-DIL'});
 c.clubeNome='Santos';c.ano=2031;c.idade=24;c.museuId='h9';c.historia2={versao:1,ativo:true,motorLiga:1,motorEstatisticas:1};
 c.contrato={...c.contrato,clube:'Santos',papel:'titular'};
 c.temporadas=[{ano:2030,clube:'Santos',jogos:10,gols:0,titulos:[],livroH6:{atletaId:'h9',ano:2030,clube:'Santos',partidas:titularidades.map((t,i)=>({id:String(i),competicao:'liga',casa:'Santos',fora:'X',golsCasa:0,golsFora:0,ficha:ficha(t)}))}}];
 return c;
}
const evento=EVENTOS.find(e=>e.id==='promessaQuebrada');

test('H9 dilema só aparece com promessa descumprida no clube atual e motor ativo',()=>{
 const quebrada=atleta(Array(10).fill(null));
 assert.ok(promessaQuebradaH9(quebrada));assert.ok(evento.peso(quebrada)>0);
 assert.equal(evento.peso(atleta(Array(10).fill(true))),0,'promessa cumprida');
 assert.equal(evento.peso({...quebrada,historia2:{versao:1,ativo:true}}),0,'sem motor ativo');
 assert.equal(evento.peso({...quebrada,clubeNome:'Outro'}),0,'mudou de clube');
 assert.equal(promessaQuebradaH9(registrarDilemaH9(quebrada,'conversar')),null,'já respondido no ano');
});

test('H9 escolhas deixam efeito duradouro',()=>{
 const base=atleta(Array(10).fill(null)),ctx=evento.preparar(base);
 assert.match(evento.texto(base,ctx),/titular/);
 const ops=Object.fromEntries(evento.opcoes(base,ctx).map(o=>[o.id,o]));
 const conv=structuredClone(base);ops.conversar.efeito(conv);
 assert.equal(conv.jornada.espacoClubes.Santos.confianca,62);
 const imp=structuredClone(base);const antes=Object.fromEntries(relacoesImprensaH10(base).map(v=>[v.id,v.relacao]));ops.imprensa.efeito(imp);
 const depois=Object.fromEntries(relacoesImprensaH10(imp).map(v=>[v.id,v.relacao]));
 assert.ok(depois.portal>antes.portal&&depois.canal<antes.canal);assert.ok(imp.torcida.Santos>(base.torcida.Santos??30));
 const sair=structuredClone(base);ops.sair.efeito(sair);
 assert.equal(bonusJanelaDilemaH9(sair,2031,'Santos'),8);assert.equal(bonusJanelaDilemaH9(sair,2032,'Santos'),0);
 assert.equal(sair.jornada.espacoClubes.Santos.confianca,44);
 assert.equal(sair.dilemasH9.length,1);
});
