import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador} from '../src/jogador/rapido.js';
import * as T from '../src/treinador/tecnico.js';
import {negociarElencoTecnico,contratarComissaoTecnico,criarGestaoTecnico,prepararGestaoTecnico,executarRenovacoesBaseDelegadasHistoria} from '../src/treinador/mercadoTecnico.js';
import {delegacaoRenovacaoBaseHistoria,elegivelRenovacaoBaseHistoria} from '../src/treinador/delegacaoHistoria.js';
import {historicoMandatosF7} from '../src/treinador/historicoMandatosF7.js';
function carreira(){
 const base=criarJogador({nome:'Mandato Base',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'MANDATO-BASE'});
 let c=T.iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};const o=c.tecnico.opcoesInicio?.[0];if(o)c=T.iniciarNoClubeIdolo(c,o.clube);c=T.prepararElencoTecnico(c);
 c={...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,saldo:1e9}}};
 c=contratarComissaoTecnico(c,'auxiliar');
 // Três jovens da base no último ano; um veterano e um jovem com contrato longo não entram.
 const ids=c.tecnico.gestao.elenco.slice(0,5).map(j=>String(j.mundoId??j.id));
 const perfil=[{idade:19,potencial:80},{idade:20,potencial:86},{idade:22,potencial:70},{idade:27,potencial:90},{idade:18,potencial:95,contrato:3}];
 const ajustar=(j,i)=>({...j,daBase:true,origem:'base',contrato:perfil[i].contrato??1,idade:perfil[i].idade,potencial:perfil[i].potencial});
 const g=c.tecnico.gestao;
 c={...c,tecnico:{...c.tecnico,gestao:{...g,elenco:g.elenco.map(j=>{const i=ids.indexOf(String(j.mundoId??j.id));return i>=0?ajustar(j,i):{...j,contrato:Math.max(2,j.contrato)};})}},
  mundo:{...c.mundo,jogadores:c.mundo.jogadores.map(p=>{const i=ids.indexOf(String(p.id));return i>=0?ajustar(p,i):p;})}};
 return {c,ids};
}
const ctx=c=>({clube:c.tecnico.clube,ano:c.tecnico.ano});
const contrato=(c,id)=>criarGestaoTecnico(prepararGestaoTecnico(c).tecnico).elenco.find(j=>String(j.mundoId??j.id)===id)?.contrato;

test('F7.3: auxiliar renova jovens da base dentro do limite, por potencial, e registra o mandato',()=>{
 const {c:inicial,ids}=carreira();
 assert.equal(inicial.tecnico.fase,'pretemporada');
 const elegiveis=criarGestaoTecnico(prepararGestaoTecnico(inicial).tecnico).elenco.filter(elegivelRenovacaoBaseHistoria).map(j=>String(j.mundoId??j.id));
 assert.deepEqual(new Set(elegiveis),new Set(ids.slice(0,3)));
 let c=negociarElencoTecnico(inicial,'delegacao-renovacao-base-historia','auxiliar',{...ctx(inicial),limite:1});
 assert.match(c.tecnico.avisoGestao.texto,/1 contrato renovado/);
 const d=delegacaoRenovacaoBaseHistoria(c.tecnico);
 assert.deepEqual(d.renovados.map(r=>r.id),[ids[1]],'maior potencial primeiro');
 assert.equal(contrato(c,ids[1]),3);assert.equal(contrato(c,ids[0]),1);
 // Ajustar o limite executa o restante; o veterano e o contrato longo seguem intactos.
 c=negociarElencoTecnico(c,'delegacao-renovacao-base-historia','auxiliar',{...ctx(c),limite:3});
 assert.deepEqual(delegacaoRenovacaoBaseHistoria(c.tecnico).renovados.map(r=>r.id),[ids[1],ids[0],ids[2]]);
 assert.equal(contrato(c,ids[3]),1);assert.equal(contrato(c,ids[4]),3);
 const mov=c.tecnico.gestao.movimentos.filter(m=>m.ano===c.tecnico.gestao.ano);
 assert.equal(mov.filter(m=>m.tipo==='renovacao').length,3);
 assert.ok(!mov.some(m=>['compra','venda','dispensa','emprestimo-entrada','emprestimo-saida'].includes(m.tipo)),'não negocia atletas');
 // Repetir a execução não renova de novo.
 assert.strictEqual(executarRenovacoesBaseDelegadasHistoria(c),c);
 c=negociarElencoTecnico(c,'delegacao-renovacao-base-historia','manual',ctx(c));
 assert.equal(delegacaoRenovacaoBaseHistoria(c.tecnico),null);
 assert.deepEqual(historicoMandatosF7(c.tecnico).map(r=>[r.area,r.acao]),[['renovacaoBase','revogado'],['renovacaoBase','ajustado'],['renovacaoBase','delegado']]);
});

test('F7.3: sem janela, ou com limite inválido o auxiliar não renova',()=>{
 const {c:inicial,ids}=carreira();
 // Janela fechada: mandato vale, mas nada é executado.
 const fechada={...inicial,tecnico:{...inicial.tecnico,fase:'calendario'}};
 const r=negociarElencoTecnico(fechada,'delegacao-renovacao-base-historia','auxiliar',{...ctx(fechada),limite:3});
 assert.equal(r.tecnico.avisoGestao.erro,false);
 assert.deepEqual(delegacaoRenovacaoBaseHistoria(r.tecnico).renovados,[]);
 assert.equal(contrato(r,ids[1]),1);
 // Limite fora da faixa é recusado.
 const e=negociarElencoTecnico(inicial,'delegacao-renovacao-base-historia','auxiliar',{...ctx(inicial),limite:9});
 assert.equal(e.tecnico.avisoGestao.erro,true);
 assert.equal(delegacaoRenovacaoBaseHistoria(e.tecnico),null);
});
