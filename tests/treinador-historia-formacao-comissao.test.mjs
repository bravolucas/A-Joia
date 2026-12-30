import test from 'node:test';
import assert from 'node:assert/strict';
import {gerarMundoJogadores} from '../src/comum/lib.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {prepararGestaoTecnico,consultarComissaoNominalHistoria,negociarElencoTecnico,resumoGestaoTecnico,atualizarGestaoAnual,planejarComissaoConfiancaF7} from '../src/treinador/mercadoTecnico.js';
import {avancarMercadoTecnicosIA,criarMercadoTecnicosIA} from '../src/treinador/mercadoTecnicosIA.js';
import {vinculosComissaoHistoria,candidatosComissaoDisponiveisHistoria} from '../src/treinador/comissaoNominalHistoria.js';
import {bonusAuxiliarTecnico} from '../src/treinador/comissaoTecnico.js';
import {consultarComissaoPessoalF7,contatosComissaoPessoalF7,reservadosComissaoPessoalF7} from '../src/treinador/comissaoPessoalF7.js';
const CLUBES=['A','B','C'].map(nome=>({nome,liga:'brasileirao',elenco:60,forca:60}));
const p={id:'ex-atleta:fixture',atletaId:'fixture',nome:'Ex-atleta',cargo:'auxiliar',idade:39,reputacao:45,anoEntrada:2030};
function pronto(){
 let c=prepararGestaoTecnico({nome:'Treinador',idade:45,ano:2030,mundo:gerarMundoJogadores(geradorTecnico('unificado')),tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Avaí',liga:'brasileirao',elenco:65,ano:2030,fase:'pretemporada',temporadas:[],personagens:[],reputacao:50,moral:50,diretoria:60,torcida:50}});
 const g=c.tecnico.gestao;
 return {...c,tecnico:{...c.tecnico,gestao:{...g,saldo:100000,tetoSalarial:resumoGestaoTecnico(g).folha+10000},mercadoTecnicosIA:{tecnicos:{},candidatosComissaoHistoria:[p]}}};
}
test('contrato nominal debita uma vez, mantém identidade e ativa função',()=>{
 const c=pronto(),q=consultarComissaoNominalHistoria(c,p.id),antes=JSON.stringify(c);
 assert.equal(q.status,'negociavel',q.motivo);
 const r=negociarElencoTecnico(c,'comissao-nominal-historia',p.id,{cotacao:q});
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);
 assert.equal(JSON.stringify(c),antes);assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-q.custo);
 const contrato=r.tecnico.gestao.comissao[0];assert.equal(contrato.profissionalId,p.id);assert.equal(contrato.atletaId,p.atletaId);assert.equal(contrato.custo,12*contrato.salario);
 assert.equal(r.mundo.gestoesClubes['Avaí'].comissao[0].profissionalId,p.id);
 assert.equal(bonusAuxiliarTecnico(r.tecnico),1);assert.equal(vinculosComissaoHistoria(r).get(p.id),'Avaí');
 assert.equal(negociarElencoTecnico(r,'comissao-nominal-historia',p.id,{cotacao:q}).tecnico.avisoGestao.erro,true);
 assert.equal(atualizarGestaoAnual(r.tecnico.gestao,2031).comissao.length,0);
});
test('exclusividade entre clubes, orçamento, cargo e janela',()=>{
 const c=pronto(),t=c.tecnico,g=t.gestao,q=consultarComissaoNominalHistoria(c,p.id);
 const outro={...c,mundo:{...c.mundo,gestoesClubes:{...c.mundo.gestoesClubes,B:{clube:'B',ano:2030,comissao:[{id:'auxiliar',ano:2030,profissionalId:p.id}]}}}};
 assert.equal(consultarComissaoNominalHistoria(outro,p.id).status,'indisponivel');
 assert.equal(consultarComissaoNominalHistoria({...c,tecnico:{...t,gestao:{...g,saldo:0}}},p.id).status,'orcamento');
 assert.equal(consultarComissaoNominalHistoria({...c,tecnico:{...t,gestao:{...g,comissao:[{id:'auxiliar',ano:2030,salario:1}]}}},p.id).status,'cargo');
 assert.equal(consultarComissaoNominalHistoria({...c,tecnico:{...t,modalidade:'express'}},p.id).status,'janela');
 assert.equal(negociarElencoTecnico(c,'comissao-nominal-historia',p.id,{cotacao:{...q,custo:1}}).tecnico.avisoGestao.erro,true);
 assert.equal(candidatosComissaoDisponiveisHistoria({...c,tecnico:{...t,mercadoTecnicosIA:{...t.mercadoTecnicosIA,tecnicos:{x:{atletaId:p.atletaId}}}}}).length,0);
});

test('F7: cargos consultivos contratáveis conservam orçamento e exclusividade',()=>{
 const original=pronto();
 for(const cargo of ['analista-desempenho','diretor-base','diretor-esportivo','especialista-bolas-paradas']){
  const candidato={...p,id:'ex-'+cargo,atletaId:cargo,cargo};
  const c={...original,tecnico:{...original.tecnico,mercadoTecnicosIA:{tecnicos:{},candidatosComissaoHistoria:[candidato]}}};
  const q=consultarComissaoNominalHistoria(c,candidato.id);assert.equal(q.status,'negociavel',q.motivo);assert.ok(q.salario>0);
  const r=negociarElencoTecnico(c,'comissao-nominal-historia',candidato.id,{cotacao:q});
  assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-q.custo);
  assert.equal(r.tecnico.gestao.comissao[0].id,cargo);assert.equal(bonusAuxiliarTecnico(r.tecnico),0);
  assert.equal(negociarElencoTecnico(r,'comissao-nominal-historia',candidato.id,{cotacao:q}).tecnico.avisoGestao.erro,true);
 }
});

test('F7: comissão pessoal preserva vínculo anterior e requer nova contratação',()=>{
 const c=pronto(),q=consultarComissaoNominalHistoria(c,p.id);
 const r=negociarElencoTecnico(c,'comissao-nominal-historia',p.id,{cotacao:q});assert.equal(r.tecnico.avisoGestao.erro,false);
 const ctx={clube:'Avaí',ano:2030,manter:true};
 const salvo=negociarElencoTecnico(r,'comissao-pessoal-f7',p.id,ctx);assert.equal(salvo.tecnico.avisoGestao.erro,false);
 assert.equal(contatosComissaoPessoalF7(salvo.tecnico).length,1);assert.equal(consultarComissaoPessoalF7(salvo)[0].status,'equipe');
 assert.strictEqual(salvo.mundo,r.mundo);assert.strictEqual(salvo.tecnico.gestao,r.tecnico.gestao);
 const outro=pronto(),g=outro.tecnico.gestao;
 const mudou={...salvo,tecnico:{...salvo.tecnico,clube:'B',gestao:{...g,clube:'B',comissao:[]}}};
 assert.equal(consultarComissaoPessoalF7(mudou)[0].status,'vinculado');
 assert.equal(negociarElencoTecnico(mudou,'convidar-comissao-pessoal-f7',p.id,{cotacao:q}).tecnico.avisoGestao.erro,true);
 // Vínculo antigo expirou; volta à lista de candidatos, sem transferência implícita.
 const livre=JSON.parse(JSON.stringify({...mudou,tecnico:{...mudou.tecnico,ano:2031,gestao:{...mudou.tecnico.gestao,ano:2031}}}));
 assert.equal(consultarComissaoPessoalF7(livre)[0].status,'livre');
 const novo=consultarComissaoNominalHistoria(livre,p.id);assert.equal(novo.status,'negociavel',novo.motivo);
 const n=negociarElencoTecnico(livre,'convidar-comissao-pessoal-f7',p.id,{cotacao:novo});
 assert.equal(n.tecnico.avisoGestao.erro,false,n.tecnico.avisoGestao.texto);assert.equal(n.tecnico.gestao.saldo,livre.tecnico.gestao.saldo-novo.custo);
 assert.equal(n.tecnico.gestao.comissao[0].profissionalId,p.id);assert.equal(n.mundo.gestoesClubes['Avaí'].comissao[0].ano,2030);
 assert.equal(negociarElencoTecnico(n,'convidar-comissao-pessoal-f7',p.id,{cotacao:novo}).tecnico.avisoGestao.erro,true);
});
test('F7: contato não contratado, escopo errado e modo Express são recusados',()=>{
 const c=pronto(),ctx={clube:'Avaí',ano:2030,manter:true};
 assert.equal(negociarElencoTecnico(c,'comissao-pessoal-f7',p.id,ctx).tecnico.avisoGestao.erro,true);
 const r=negociarElencoTecnico(c,'comissao-nominal-historia',p.id,{cotacao:consultarComissaoNominalHistoria(c,p.id)});
 assert.equal(negociarElencoTecnico(r,'comissao-pessoal-f7',p.id,{...ctx,ano:2029}).tecnico.avisoGestao.erro,true);
 assert.equal(negociarElencoTecnico({...r,tecnico:{...r.tecnico,modalidade:'express'}},'comissao-pessoal-f7',p.id,ctx).tecnico.avisoGestao.erro,true);
 const a=negociarElencoTecnico(r,'comissao-pessoal-f7',p.id,ctx);
 const b=negociarElencoTecnico(a,'comissao-pessoal-f7',p.id,{...ctx,manter:false});assert.equal(contatosComissaoPessoalF7(b.tecnico).length,0);assert.strictEqual(a.tecnico.gestao,b.tecnico.gestao);
});
const equipe=()=>[p,{...p,id:'ex-2',atletaId:'f2',nome:'Preparador',cargo:'preparador'},{...p,id:'ex-3',atletaId:'f3',nome:'Segundo auxiliar'}];
function comConfianca(extra={}){
 const c=pronto(),contatos=equipe().map(x=>({id:x.id,atletaId:x.atletaId,nome:x.nome,cargo:x.cargo,clubeOrigem:'Antigo',anoRegistro:2029}));
 return {...c,tecnico:{...c.tecnico,mercadoTecnicosIA:{tecnicos:{},candidatosComissaoHistoria:equipe()},comissaoPessoalF7:{versao:1,contatos},...extra}};
}
test('F11.5: trazer a comissão contrata quem cabe, uma vez por cargo, e desconta a soma exata',()=>{
 const c=comConfianca(),antes=JSON.stringify(c),plano=planejarComissaoConfiancaF7(c);
 assert.deepEqual(plano.itens.map(q=>q.id),[p.id,'ex-2']);assert.equal(plano.fora[0].id,'ex-3');assert.match(plano.fora[0].motivo,/Cargo já ocupado/);
 const ctx={clube:'Avaí',ano:2030,custo:plano.custo,ids:plano.itens.map(q=>q.id)};
 const r=negociarElencoTecnico(c,'trazer-comissao-pessoal-f7','lista',ctx);
 assert.equal(r.tecnico.avisoGestao.erro,false,r.tecnico.avisoGestao.texto);assert.equal(JSON.stringify(c),antes);
 assert.equal(r.tecnico.gestao.saldo,c.tecnico.gestao.saldo-plano.custo);assert.equal(r.tecnico.gestao.comissao.length,2);
 assert.equal(negociarElencoTecnico(r,'trazer-comissao-pessoal-f7','lista',ctx).tecnico.avisoGestao.erro,true,'não cobra duas vezes');
 assert.equal(negociarElencoTecnico(c,'trazer-comissao-pessoal-f7','lista',{...ctx,custo:1}).tecnico.avisoGestao.erro,true);
 const pobre={...c,tecnico:{...c.tecnico,gestao:{...c.tecnico.gestao,saldo:plano.itens[0].custo}}};
 assert.deepEqual(planejarComissaoConfiancaF7(pobre).itens.map(q=>q.id),[p.id],'só quem o caixa paga');
});
test('F11.5: contato antigo continua no mercado; quem não é de confiança sai após quatro anos',()=>{
 const antigos=equipe().map(x=>({...x,anoEntrada:2020})),c=comConfianca();
 c.tecnico={...c.tecnico,mercadoTecnicosIA:{tecnicos:{},candidatosComissaoHistoria:antigos},comissaoPessoalF7:{versao:1,contatos:c.tecnico.comissaoPessoalF7.contatos.slice(0,1)}};
 assert.deepEqual(candidatosComissaoDisponiveisHistoria(c).map(x=>x.id),[p.id]);
 const mercado={...criarMercadoTecnicosIA({clubes:CLUBES,ano:2030}),candidatosComissaoHistoria:[...Array.from({length:80},(_,i)=>({...p,id:'n'+i,atletaId:'n'+i})),...antigos,{...p,id:'velho',atletaId:'v',idade:70,anoEntrada:2020}]};
 const m=avancarMercadoTecnicosIA({mercado,clubes:CLUBES,ano:2030,transicoes:[],confianca:[p.id,'velho']});
 const ids=m.candidatosComissaoHistoria.map(x=>x.id);assert.equal(ids.length,64);assert.ok(ids.includes(p.id));assert.ok(!ids.includes('ex-2')&&!ids.includes('velho'));
});
test('F11.5: só fica reservado quem fechou a temporada na equipe do treinador',()=>{
 const c=comConfianca(),q=consultarComissaoNominalHistoria(c,p.id),r=negociarElencoTecnico(c,'comissao-nominal-historia',p.id,{cotacao:q});
 assert.deepEqual(reservadosComissaoPessoalF7(r,'Avaí',2030),[p.id]);
 assert.deepEqual(reservadosComissaoPessoalF7(r,'Avaí',2031),[]);assert.deepEqual(reservadosComissaoPessoalF7(r,null,2030),[]);
});
