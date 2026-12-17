import test from 'node:test';
import assert from 'node:assert/strict';
import {diaFiscalHistoria,pausaJanelaIntermediariaHistoria,janelaIntermediariaAtivaHistoria,fecharJanelaIntermediariaHistoria,janelaRecrutamentoHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {prepararGestaoTecnico,negociarElencoTecnico} from '../src/treinador/mercadoTecnico.js';
test('relógio fiscal e pausa única por edição, sem afetar Express',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2030,liga:'brasileirao',fase:'calendario',gestao:{cadastroUnificado:true,clube:'A',ano:2030},temporadaPausada:{tipo:'calendario',mundo:{mercadoCanonicoHistoria:true},indice:1,datas:[6.9,7.2]}};
 assert.equal(diaFiscalHistoria('brasileirao',7),168);assert.equal(diaFiscalHistoria('inglaterra',1),168);
 assert.equal(pausaJanelaIntermediariaHistoria(t,{data:6.9}),null);
 const j=pausaJanelaIntermediariaHistoria(t,{data:7.2});assert.equal(j.diaFiscal,168);
 const a={...t,janelaIntermediariaHistoria:j};assert.ok(janelaIntermediariaAtivaHistoria(a));assert.equal(janelaRecrutamentoHistoria(a).aberta,false);
 const f=fecharJanelaIntermediariaHistoria(a);assert.equal(janelaIntermediariaAtivaHistoria(f),null);assert.equal(pausaJanelaIntermediariaHistoria(f,{data:7.3}),null);
 assert.equal(pausaJanelaIntermediariaHistoria({...t,modalidade:'express'},{data:7.2}),null);
});
test('renovação na pausa preserva calendário, registra ajuste proporcional e bloqueia compras',()=>{
 let c=prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
 const g=c.tecnico.gestao,alvo=g.elenco.find(j=>j.contrato<=2&&!j.emprestimo&&j.salario>=1);assert.ok(alvo);
 const p={tipo:'calendario',indice:1,datas:[6.9,7.2],calendario:[{nome:'B',forca:60},{nome:'B',forca:60}],mundo:{mercadoCanonicoHistoria:true,equipes:[],elencos:{},ligas:{},memoria:{}}};
 const t={...c.tecnico,fase:'calendario',temporadaPausada:p};const j=pausaJanelaIntermediariaHistoria(t,{data:7.2});assert.ok(j);
 c={...c,tecnico:{...t,janelaIntermediariaHistoria:j}};
 const r=negociarElencoTecnico(c,'renovacao-intermediaria',alvo.id,3);
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(r.tecnico.gestao.elenco.find(x=>x.id===alvo.id).contrato,3);assert.equal(r.mundo.ajustesSalariaisHistoria.ultimoDia,168);
 assert.deepEqual(r.tecnico.temporadaPausada.calendario,p.calendario);
 assert.equal(negociarElencoTecnico(c,'compra','qualquer').tecnico.avisoGestao.erro,true);
 assert.equal(negociarElencoTecnico({...r,tecnico:fecharJanelaIntermediariaHistoria(r.tecnico)},'renovacao-intermediaria',alvo.id,3).tecnico.avisoGestao.erro,true);
});
