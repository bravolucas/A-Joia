import test from 'node:test';
import assert from 'node:assert/strict';
import {pactoDiretoriaHistoria,fixarPactoDiretoriaHistoria,meritoEsportivoHistoria,avaliarDiretoriaTemporada,reavaliarDiretoriaTecnico} from '../src/treinador/exigenciasTecnico.js';
import {objetivoTecnico,painelEstabilidadeTecnico} from '../src/treinador/tecnico.js';
const base={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'Londrina',liga:'serieB',ano:2030,diretoria:60,torcida:55,temporadas:[]};
const meta={id:'titulo',nome:'Disputar o título',posicao:2};
test('pacto preserva meta e política da abertura; identidade por clube, liga e edição',()=>{
 const t=fixarPactoDiretoriaHistoria(base,meta),p=pactoDiretoriaHistoria(t);
 assert.deepEqual(p.objetivo,meta);assert.equal(p.ano,2030);
 assert.equal(base.pactoDiretoriaHistoria,undefined);
 assert.equal(fixarPactoDiretoriaHistoria(t,{...meta,posicao:1}),t);
 assert.deepEqual(objetivoTecnico(t),meta);
 assert.deepEqual(painelEstabilidadeTecnico(t).pacto,p);
 for(const alterado of [{ano:2031},{clube:'Guingamp'},{liga:'brasileirao'},{modalidade:'express'},{tipoEquipe:'selecao'},{motorTecnicoVersao:1}])
  assert.equal(pactoDiretoriaHistoria({...t,...alterado}),null);
 const salvo=JSON.parse(JSON.stringify(t));assert.deepEqual(pactoDiretoriaHistoria(salvo),p);
 assert.equal(fixarPactoDiretoriaHistoria({...base,modalidade:'express'},meta).pactoDiretoriaHistoria,undefined);
});
test('avaliação pendente conserva política e confiança originais após acesso, sem aplicar duas vezes',()=>{
 const t=fixarPactoDiretoriaHistoria(base,meta);
 const a={ano:2030,clube:'Londrina',liga:'serieB',posicao:1,objetivoPosicao:2,cumpriuObjetivo:true,campeao:true,acesso:{de:'serieB',para:'brasileirao'},titulosConquistados:['Série B']};
 const pend=avaliarDiretoriaTemporada(t,a,{pendente:true});
 assert.deepEqual(pend.politica,pactoDiretoriaHistoria(t).politica);
 const c={tecnico:{...t,ano:2031,liga:'brasileirao',ligasMundo:{Londrina:'brasileirao'},diretoria:1,torcida:1,temporadas:[{...a,avaliacaoDiretoria:pend}]}};
 const r=reavaliarDiretoriaTecnico(c),avaliacao=r.tecnico.temporadas[0].avaliacaoDiretoria;
 assert.equal(avaliacao.pendente,false);assert.deepEqual(avaliacao.politica,pend.politica);
 assert.equal(avaliacao.base.diretoria,60);assert.equal(avaliacao.base.torcida,55);
 assert.equal(reavaliarDiretoriaTecnico(r),r);
 assert.equal(c.tecnico.temporadas[0].avaliacaoDiretoria.pendente,true);
});
test('mérito esportivo não confunde posição, acesso, título e decisão pendente',()=>{
 const a={ano:2030,clube:'Londrina',liga:'serieB',objetivoPosicao:6,posicao:1,campeao:true,acesso:{para:'brasileirao'}};
 assert.deepEqual(meritoEsportivoHistoria(a),{meta:6,posicao:1,saldo:5,status:'superou',acesso:true,campeao:true,avaliacaoPendente:false});
 assert.equal(meritoEsportivoHistoria({...a,posicao:6,campeao:false,acesso:null}).status,'cumpriu');
 assert.equal(meritoEsportivoHistoria({...a,posicao:8}).status,'abaixo');
 assert.equal(meritoEsportivoHistoria({...a,posicao:19,rebaixado:true}).status,'rebaixado');
 assert.equal(meritoEsportivoHistoria({...a,avaliacaoDiretoria:{pendente:true}}).avaliacaoPendente,true);
 for(const x of [{...a,interrompida:true},{...a,tipoEquipe:'selecao'},{...a,objetivoPosicao:undefined},{...a,posicao:0}])assert.equal(meritoEsportivoHistoria(x),null);
});

import {perfilMercadoTecnico,temporadasMeritoHistoria,afinidadeProjetoHistoria,selecionarProjetosTecnico,avaliarCandidaturaTecnico} from '../src/treinador/mercadoProfissionalV2.js';
const acesso={ano:2030,clube:'Londrina',liga:'serieB',posicao:1,objetivoPosicao:10,cumpriuObjetivo:true,campeao:true,acesso:{de:'serieB',para:'brasileirao'},estilo:'defensivo',formacao:'4-4-2'};
const frances={ano:2032,clube:'Guingamp',liga:'franca',posicao:1,objetivoPosicao:10,cumpriuObjetivo:true,campeao:true,estilo:'ofensivo',formacao:'4-3-3'};
const clubes=[{nome:'Londrina',liga:'brasileirao',elenco:61},{nome:'Coritiba',liga:'brasileirao',elenco:69},{nome:'Santos',liga:'brasileirao',elenco:77},{nome:'Guingamp',liga:'franca',elenco:72},{nome:'Lyon',liga:'franca',elenco:82},{nome:'Milan',liga:'italia',elenco:88},{nome:'Vila Nova',liga:'serieB',elenco:58}];
test('reputação contextual usa apenas campanhas concluídas e agrupa divisões',()=>{
 const t={...base,ano:2033,reputacao:80,temporadas:[acesso,{...acesso,ano:2031,liga:'brasileirao',posicao:8,campeao:false,acesso:null},frances,{...frances,ano:2033,interrompida:true},{...frances,ano:2034,avaliacaoDiretoria:{pendente:true}},null]};
 const p=perfilMercadoTecnico(t);
 assert.equal(temporadasMeritoHistoria(t).length,3);assert.equal(p.contexto.temporadas,3);
 assert.equal(p.contexto.ligas[0].liga,'brasileirao');assert.equal(p.contexto.ligas[0].temporadas,2);
 assert.equal(p.contexto.ligas[0].acessos,1);assert.equal(p.contexto.ligas.find(x=>x.liga==='franca').titulos,1);
 assert.equal(p.ultima.ano,2032);assert.equal(p.elite,true);
 assert.deepEqual(perfilMercadoTecnico(JSON.parse(JSON.stringify(t))),p);
 for(const c of clubes){const a=afinidadeProjetoHistoria(p.contexto,c);assert.ok(a.nota>=-3&&a.nota<=7);assert.equal(a.nota,a.experiencia+a.tatica+(a.acesso??0));}
});
test('acesso do Londrina favorece progressão e respeita vagas reais em 100 sementes',()=>{
 const t={...base,ano:2031,reputacao:55,temporadas:[acesso]};
 const ref=clubes[0],vagas=new Set(['Coritiba','Santos','Vila Nova']);
 for(let i=0;i<100;i++){
  const r=selecionarProjetosTecnico({tecnico:t,clubes,referencia:ref,vagas,rng:()=>i/100});
  assert.ok(r.length>0);assert.ok(r.every(c=>vagas.has(c.nome)));assert.equal(r[0].liga,'brasileirao');assert.ok(r[0].nivelProjeto>0);
  assert.ok(r[0].afinidadeProjeto);
 }
 assert.equal(avaliarCandidaturaTecnico({tecnico:t,clube:clubes[5],referencia:ref,vagas}).status,'ocupado');
});
test('título francês não oferece segunda divisão brasileira, mesmo com poucas vagas',()=>{
 const t={...base,clube:'Guingamp',liga:'franca',ano:2033,reputacao:96,temporadas:[acesso,frances]};
 const ref=clubes[3],vagas=new Set(['Lyon','Milan','Vila Nova']);
 for(const patch of [{},{desempregado:true,clube:null,anosDesempregado:0},{demitido:true,clube:null,anosDesempregado:1}]){
  const r=selecionarProjetosTecnico({tecnico:{...t,...patch},clubes,referencia:ref,vagas,rng:()=>.5});
  assert.ok(r.length);assert.ok(r.every(c=>c.liga!=='serieB'));
  const somenteBaixo=selecionarProjetosTecnico({tecnico:{...t,...patch},clubes,referencia:ref,vagas:new Set(['Vila Nova']),rng:()=>.5});
  assert.deepEqual(somenteBaixo,[]);
 }
 const voluntaria=avaliarCandidaturaTecnico({tecnico:t,clube:clubes[6],referencia:ref,vagas});
 assert.equal(voluntaria.status,'elegivel');assert.equal(voluntaria.compatibilidade,'fora-da-faixa');
 const express={...t,modalidade:'express'};
 assert.equal(perfilMercadoTecnico(express).contexto,undefined);
 assert.ok(selecionarProjetosTecnico({tecnico:express,clubes,referencia:ref,vagas,rng:()=>.5}).every(c=>!Object.hasOwn(c,'afinidadeProjeto')));
});

import {identidadeTaticaIAHistoria,tecnicoAdversarioHistoria,perfilAdversarioIAHistoria} from '../src/treinador/identidadeTaticaIAHistoria.js';
import {probabilidadesConfrontoTecnico} from '../src/treinador/tecnico.js';
test('identidade tática é estável por profissional e varia entre técnicos',()=>{
 const estilos=new Set(),formacoes=new Set();
 for(let i=0;i<500;i++){
  const p={id:'ia-'+i,nome:'Técnico '+i,clube:'A'},a=identidadeTaticaIAHistoria(p);
  estilos.add(a.estilo);formacoes.add(a.formacao);
  assert.deepEqual(a,identidadeTaticaIAHistoria({...p,clube:'B',idade:75,reputacao:99}));
  assert.deepEqual(a,identidadeTaticaIAHistoria(JSON.parse(JSON.stringify(p))));
 }
 assert.equal(estilos.size,3);assert.equal(formacoes.size,3);
 assert.equal(identidadeTaticaIAHistoria({id:'usuario'}),null);
});
test('adversário usa apenas treinador canônico vigente; Express e vagas neutros',()=>{
 const nome='Guingamp',p={id:'ia-1',nome:'Técnico IA',clube:nome},mercado={postos:{[nome]:{tecnicoId:p.id,desde:2030}},tecnicos:{[p.id]:p}};
 const t={...base,mercadoTecnicosIA:mercado};
 assert.equal(tecnicoAdversarioHistoria(t,nome).id,p.id);
 const a=perfilAdversarioIAHistoria(t,{nome,forca:70});
 assert.ok(Math.abs(a.ataque+a.defesa-140)<1e-9);
 assert.deepEqual(perfilAdversarioIAHistoria({...t,modalidade:'express'},{nome,forca:70}),{forca:70});
 assert.deepEqual(perfilAdversarioIAHistoria({...t,tipoEquipe:'selecao'},{nome,forca:70}),{forca:70});
 assert.equal(tecnicoAdversarioHistoria({...t,ano:2029},nome),null);
 assert.equal(tecnicoAdversarioHistoria({...t,mercadoTecnicosIA:{...mercado,postos:{[nome]:{tecnicoId:null}}}},nome),null);
 assert.equal(tecnicoAdversarioHistoria({...t,mercadoTecnicosIA:{...mercado,tecnicos:{[p.id]:{...p,clube:'B'}}}},nome),null);
});
test('prévia de liga distingue estilos da IA e mantém probabilidades normalizadas',()=>{
 const nome='Guingamp',a={nome,forca:70,casa:true};
 const ids=Object.fromEntries(['ofensivo','defensivo','equilibrado'].map(estilo=>[estilo,Array.from({length:100},(_,i)=>'ia-'+i).find(id=>identidadeTaticaIAHistoria({id}).estilo===estilo)]));
 const t={...base,elenco:70,moral:50,reputacao:60,estilo:'equilibrado'};
 const com=id=>({...t,mercadoTecnicosIA:{postos:{[nome]:{tecnicoId:id,desde:2030}},tecnicos:{[id]:{id,nome:'IA',clube:nome}}}});
 const of=probabilidadesConfrontoTecnico(com(ids.ofensivo),a),de=probabilidadesConfrontoTecnico(com(ids.defensivo),a);
 assert.notDeepEqual(of,de);
 for(const p of [of,de]){assert.ok(Object.values(p).every(x=>x>=0&&x<=1));assert.ok(Math.abs(Object.values(p).reduce((x,y)=>x+y,0)-1)<1e-9);}
 assert.deepEqual(probabilidadesConfrontoTecnico({...com(ids.ofensivo),modalidade:'express'},a),probabilidadesConfrontoTecnico({...t,modalidade:'express'},a));
});

import {estilosCopasIAHistoria,perfilEstiloIAHistoria} from '../src/treinador/identidadeTaticaIAHistoria.js';
import {criarCampanhaCopa,decisaoCopa,chancesDecisaoCopa,escolherCopa} from '../src/treinador/copasEscolha.js';
test('snapshot de copa inclui somente técnicos vigentes e não é criado no Express',()=>{
 const t={...base,mercadoTecnicosIA:{postos:{A:{tecnicoId:'ia-1',desde:2030},B:{tecnicoId:null},C:{tecnicoId:'ia-3',desde:2031},Londrina:{tecnicoId:'usuario'}},tecnicos:{'ia-1':{id:'ia-1',nome:'IA',clube:'A'},'ia-3':{id:'ia-3',nome:'IA 3',clube:'C'}}}};
 assert.deepEqual(estilosCopasIAHistoria(t),{A:identidadeTaticaIAHistoria({id:'ia-1'}).estilo});
 assert.equal(estilosCopasIAHistoria({...t,modalidade:'express'}),undefined);
 assert.deepEqual(perfilEstiloIAHistoria(70,'invalido'),{forca:70});
});
test('copas preservam sorteio e prévia coerente com resolução e recarga',()=>{
 const clubes=Array.from({length:16},(_,i)=>({nome:'Clube '+i,forca:70,pais:'Brasil'}));
 const op={nome:'Copa teste',usuario:clubes[0].nome,forcaUsuario:70,clubes,ano:2030,formato:'mata',motorTecnicoVersao:2,seed:'cap4-copa'};
 const neutro=criarCampanhaCopa(op);
 const estilos=Object.fromEntries(clubes.map(c=>[c.nome,'ofensivo']));estilos['Fora da copa']='defensivo';
 const of=criarCampanhaCopa({...op,estilosIAHistoria:estilos});
 const de=criarCampanhaCopa({...op,estilosIAHistoria:Object.fromEntries(clubes.map(c=>[c.nome,'defensivo']))});
 const d=decisaoCopa(of),n=decisaoCopa(neutro);
 assert.ok(d&&!d.penaltis);
 assert.equal(d.adversario,n.adversario);assert.equal(d.chave,n.chave);
 assert.deepEqual(of.quadroMata,neutro.quadroMata);
 assert.equal(Object.keys(of.estilosIAHistoria).length,15);
 assert.equal(of.estilosIAHistoria['Fora da copa'],undefined);
 assert.equal(d.perfilTecnicoAdversario.estilo,'ofensivo');
 assert.deepEqual(d.perfilTecnicoAdversario,perfilEstiloIAHistoria(d.forcaAdv,'ofensivo'));
 assert.notDeepEqual(chancesDecisaoCopa(d),chancesDecisaoCopa(decisaoCopa(de)));
 assert.deepEqual(chancesDecisaoCopa(d),chancesDecisaoCopa(decisaoCopa(JSON.parse(JSON.stringify(of)))));
 const r=escolherCopa(of,d.chave,'controlar');
 assert.deepEqual(r.resultado.revelacao.probabilidades,chancesDecisaoCopa(d,'controlar'));
 assert.equal(n.perfilTecnicoAdversario,undefined);
 const legado=criarCampanhaCopa({...op,motorTecnicoVersao:1,estilosIAHistoria:estilos});
 assert.equal(legado.estilosIAHistoria,undefined);
});

import {adaptarPerfilIAHistoria} from '../src/treinador/identidadeTaticaIAHistoria.js';
import {taxasPartidaTecnico} from '../src/simulacao/motorPartidaTecnico.js';
import {configurarDelegacaoHistoria,delegacaoTreinoHistoria,recomendarTreinoDelegadoHistoria} from '../src/treinador/delegacaoHistoria.js';
import {definirPlanoTreinoHistoria,projetarTreinoHistoria,aplicarTreinoProjetadoHistoria} from '../src/treinador/treinamentoHistoria.js';
import {negociarElencoTecnico} from '../src/treinador/mercadoTecnico.js';
test('adaptação pré-jogo é limitada, simétrica e preserva perfil permanente',()=>{
 const a=perfilEstiloIAHistoria(75,'equilibrado'),b=perfilEstiloIAHistoria(55,'ofensivo'),original=structuredClone(a);
 assert.equal(adaptarPerfilIAHistoria(a,b).ataque,75.6);
 assert.equal(adaptarPerfilIAHistoria(b,a).ataque,55.6);
 assert.deepEqual(a,original);
 const x=taxasPartidaTecnico(a,b,.13),y=taxasPartidaTecnico(b,a,-.13);
 assert.ok(Math.abs(x.pro-y.contra)<1e-12&&Math.abs(x.contra-y.pro)<1e-12);
 const neutro={forca:75};assert.equal(adaptarPerfilIAHistoria(neutro,b),neutro);
 for(const forca of [10,99]){const p=adaptarPerfilIAHistoria(perfilEstiloIAHistoria(forca,'ofensivo'),b);assert.ok(p.ataque>=10&&p.ataque<=99&&p.defesa>=10&&p.defesa<=99);}
});
test('delegação exige contrato vigente, contexto correto e permite revogação',()=>{
 const t={...base,fase:'pretemporada',gestao:{clube:base.clube,ano:base.ano,comissao:[{id:'preparador',ano:base.ano,profissionalId:'p1'}],saldo:100,elenco:[]},elenco:70};
 const c={tecnico:t},ctx={clube:t.clube,ano:t.ano},n=negociarElencoTecnico(c,'delegacao-treino-historia','preparador',ctx);
 assert.equal(n.tecnico.avisoGestao.erro,false);assert.equal(n.tecnico.gestao,t.gestao);assert.equal(n.tecnico.elenco,70);
 assert.equal(delegacaoTreinoHistoria(n.tecnico).responsavel,'p1');assert.equal(t.delegacaoTreinoHistoria,undefined);
 assert.equal(delegacaoTreinoHistoria({...n.tecnico,ano:t.ano+1}),null);
 assert.equal(delegacaoTreinoHistoria({...n.tecnico,gestao:{...t.gestao,comissao:[]}}),null);
 assert.equal(delegacaoTreinoHistoria({...n.tecnico,modalidade:'express'}),null);
 assert.equal(delegacaoTreinoHistoria(definirPlanoTreinoHistoria(n.tecnico,'equilibrado')),null);
 assert.equal(delegacaoTreinoHistoria(configurarDelegacaoHistoria(n,'manual',ctx).tecnico),null);
 assert.throws(()=>configurarDelegacaoHistoria(c,'preparador',{...ctx,ano:1}));
 assert.throws(()=>configurarDelegacaoHistoria({tecnico:{...t,partidaManualHistoria:{}}},'preparador',ctx));
});
test('treinamento delegado seleciona plano e mantém projeção determinística',()=>{
 const t={...base,fase:'calendario',gestao:{clube:base.clube,ano:base.ano,comissao:[{id:'preparador',ano:base.ano}]},calendarioRecentes:[{ano:base.ano,data:7,partidaId:'j1',escalacao:{clube:base.clube},cargaFisicaHistoria:[['a',90]]}]};
 const n=configurarDelegacaoHistoria({tecnico:t},'preparador',{clube:t.clube,ano:t.ano}).tecnico;
 assert.equal(recomendarTreinoDelegadoHistoria(n,{dias:1,fadiga:[20],lesionados:0,atletas:1}).id,'recuperacao');
 assert.equal(recomendarTreinoDelegadoHistoria(n,{dias:6,fadiga:[0],lesionados:0,atletas:1}).id,'intenso');
 assert.equal(recomendarTreinoDelegadoHistoria(n,{dias:6,fadiga:[],lesionados:0,atletas:1}).id,'equilibrado');
 const elenco=[{id:'a',nome:'Atleta'}],p=projetarTreinoHistoria(n,elenco,{data:7.25});
 assert.ok(p?.delegado);assert.deepEqual(p,projetarTreinoHistoria(JSON.parse(JSON.stringify(n)),elenco,{data:7.25}));
 const aplicado=aplicarTreinoProjetadoHistoria(n,p);assert.equal(aplicado.ultimoTreinoHistoria.chave,p.chave);assert.equal(aplicarTreinoProjetadoHistoria(aplicado,p),aplicado);
});

import {agirConvivenciaHistoria,painelVestiarioHistoria,moralIndividualHistoria,ajusteVestiarioHistoria,registrarConvivenciaHistoria} from '../src/treinador/convivenciaHistoria.js';
const elencoVestiario=Array.from({length:11},(_,i)=>({id:'v'+i,mundoId:'v'+i,nome:'Atleta '+i,idade:20+i,qualidade:70,posicao:'MC'}));
const acordosVestiario=(minutos=0)=>elencoVestiario.slice(0,3).map(j=>({id:j.id,papel:'titular',jogos:Array.from({length:8},()=>({minutos,duracao:90})),conversa:false}));
const vestiario=(minutos=0)=>({...base,fase:'calendario',moral:55,gestao:{clube:base.clube,ano:base.ano,elenco:elencoVestiario},convivenciaHistoria:{versao:1,clube:base.clube,ano:base.ano,acordos:acordosVestiario(minutos),partidas:[]}});
const folhaVestiario={clube:base.clube,titulares:elencoVestiario.map(j=>({jogador:{id:j.id,ovr:70}}))};
test('moral e coesão refletem compromissos reais sem alterar OVR ou repetir moral coletiva',()=>{
 const t=vestiario(),antes=structuredClone(t),p=painelVestiarioHistoria(t);
 assert.equal(p.avaliados,3);assert.equal(p.insatisfeitos,3);assert.equal(p.coesao,2);
 assert.equal(p.jogadores[0].moral.valor,31);assert.equal(p.jogadores[5].moral.valor,55);
 assert.equal(ajusteVestiarioHistoria(t,folhaVestiario),-.6);
 assert.ok(ajusteVestiarioHistoria(vestiario(90),folhaVestiario)>0);
 assert.equal(ajusteVestiarioHistoria({...t,modalidade:'express'},folhaVestiario),0);
 assert.equal(ajusteVestiarioHistoria(t,{...folhaVestiario,clube:'Outro'}),0);
 assert.equal(ajusteVestiarioHistoria({...t,convivenciaHistoria:{...t.convivenciaHistoria,acordos:t.convivenciaHistoria.acordos.slice(0,2)}},folhaVestiario),0);
 assert.deepEqual(t,antes);
 assert.deepEqual(painelVestiarioHistoria(JSON.parse(JSON.stringify(t))),p);
 assert.deepEqual(moralIndividualHistoria(t,{...t.convivenciaHistoria.acordos[0],conversa:true}),moralIndividualHistoria(t,t.convivenciaHistoria.acordos[0]));
});
test('capitania é única, revinculada à temporada e não concede bônus artificial',()=>{
 const t=vestiario(),c={tecnico:t},acao={tipo:'capitao',clube:t.clube,ano:t.ano,id:'v0'};
 const n=agirConvivenciaHistoria(c,acao);
 assert.equal(painelVestiarioHistoria(n.tecnico).capitao.id,'v0');
 assert.equal(agirConvivenciaHistoria(n,acao),n);
 const trocado=agirConvivenciaHistoria(n,{...acao,id:'v1'});
 assert.equal(painelVestiarioHistoria(trocado.tecnico).capitao.id,'v1');
 assert.equal(painelVestiarioHistoria(trocado.tecnico).jogadores.filter(j=>j.capitao).length,1);
 assert.equal(ajusteVestiarioHistoria(trocado.tecnico,folhaVestiario),ajusteVestiarioHistoria(t,folhaVestiario));
 assert.equal(painelVestiarioHistoria({...trocado.tecnico,ano:t.ano+1}).capitao,null);
 const sem={...trocado.tecnico,gestao:{...t.gestao,elenco:t.gestao.elenco.filter(j=>j.id!=='v1')}};
 assert.equal(painelVestiarioHistoria(sem).capitao,null);
 assert.equal(agirConvivenciaHistoria(c,{...acao,id:'inexistente'}),c);
 assert.equal(agirConvivenciaHistoria(c,{...acao,ano:2029}),c);
 const jogo={tecnico:{...t,partidaManualHistoria:{}}};assert.equal(agirConvivenciaHistoria(jogo,acao),jogo);
});
test('minutos comprovados recuperam a moral; suspensão não gera falta de participação',()=>{
 let t=vestiario();
 const reg={ano:t.ano,partidaId:'v-jogo',escalacao:{...folhaVestiario,banco:[],suspensos:[{id:'v2'}]},cargaFisicaHistoria:[['v0',90],['v1',90]]};
 const n=registrarConvivenciaHistoria(t,reg);assert.notEqual(n,t);
 assert.equal(registrarConvivenciaHistoria(n,reg),n);
 assert.deepEqual(n.convivenciaHistoria.acordos[2],t.convivenciaHistoria.acordos[2]);
 for(let i=1;i<=8;i++)t=registrarConvivenciaHistoria(t,{...reg,partidaId:'v-'+i});
 assert.equal(painelVestiarioHistoria(t).jogadores[0].moral.valor,63);
 assert.equal(painelVestiarioHistoria(t).jogadores[2].moral.valor,31);
});

import {painelImprensaHistoria,responderImprensaHistoria} from '../src/treinador/imprensaHistoria.js';
test('hierarquia distingue liderança designada e participação real, sem duplicar cargos',()=>{
 const t=vestiario(),c={tecnico:t},acao={clube:t.clube,ano:t.ano};
 const recente=Array.from({length:4},(_,i)=>({ano:t.ano,partidaId:'h'+i,escalacao:{clube:t.clube},cargaFisicaHistoria:[['v8',90],['v3',90]]}));
 const n=agirConvivenciaHistoria(agirConvivenciaHistoria({tecnico:{...t,calendarioRecentes:recente}},{...acao,tipo:'capitao',id:'v0'}),{...acao,tipo:'vice-capitao',id:'v1'});
 const p=painelVestiarioHistoria(n.tecnico);
 assert.equal(p.capitao.id,'v0');assert.equal(p.viceCapitao.id,'v1');
 assert.equal(p.jogadores.find(j=>j.id==='v8').influencia,'referencia');
 assert.equal(p.jogadores.find(j=>j.id==='v3').influencia,'nucleo');
 assert.equal(Object.values(p.grupos).reduce((a,b)=>a+b,0),11);
 assert.equal(agirConvivenciaHistoria(n,{...acao,tipo:'vice-capitao',id:'v0'}),n);
 const m=agirConvivenciaHistoria(n,{...acao,tipo:'capitao',id:'v1'});
 assert.equal(painelVestiarioHistoria(m.tecnico).viceCapitao,null);
 assert.equal(painelVestiarioHistoria(m.tecnico).capitao.id,'v1');
 assert.equal(painelVestiarioHistoria(t).jogadores.find(j=>j.id==='v8').influencia,'elenco');
 assert.equal(painelVestiarioHistoria({...n.tecnico,ano:t.ano+1}).viceCapitao,null);
});
const jogosImprensa=(n=5,offset=0)=>Array.from({length:n},(_,i)=>({ano:base.ano,partidaId:'i'+(offset+i),escalacao:{clube:base.clube},casa:i%2?base.clube:'Rival '+i,fora:i%2?'Rival '+i:base.clube,golsCasa:i%2?0:2,golsFora:i%2?2:0,competicao:'liga'}));
test('imprensa usa placar oficial, respeita clube e edição e não inventa notícias',()=>{
 const jogos=jogosImprensa(),t={...base,fase:'calendario',calendarioRecentes:[...jogos,jogos[0],{...jogos[0],partidaId:'outro',ano:2029},{...jogos[0],partidaId:'outro2',escalacao:{clube:'Outro'}}]};
 const p=painelImprensaHistoria(t);
 assert.equal(p.derrotas,5);assert.equal(p.jogos,5);assert.equal(p.entrevista.tema,'crise');
 assert.equal(p.noticias[0].pro,0);assert.equal(p.noticias[1].contra,2);
 assert.equal(painelImprensaHistoria({...t,modalidade:'express'}),null);
 assert.equal(painelImprensaHistoria({...t,calendarioRecentes:[]}).entrevista,null);
 assert.equal(painelImprensaHistoria({...t,partidaManualHistoria:{}}).entrevista,null);
});
test('entrevista tem efeito limitado, cooldown por partida e não altera resultado ou finanças',()=>{
 const t={...base,fase:'calendario',moral:50,calendarioRecentes:jogosImprensa(),gestao:{saldo:100}},c={tecnico:t},ctx={clube:t.clube,ano:t.ano,id:'i0'};
 const n=negociarElencoTecnico(c,'entrevista-historia','responsabilidade',ctx);
 assert.equal(n.tecnico.avisoGestao.erro,false);assert.equal(n.tecnico.torcida,57);assert.equal(n.tecnico.diretoria,60);
 assert.equal(n.tecnico.gestao,t.gestao);assert.equal(n.tecnico.calendarioRecentes,t.calendarioRecentes);
 assert.equal(painelImprensaHistoria(n.tecnico).entrevista,null);
 assert.throws(()=>responderImprensaHistoria(n,'responsabilidade',ctx));
 assert.throws(()=>responderImprensaHistoria(c,'responsabilidade',{...ctx,ano:2029}));
 assert.equal(painelImprensaHistoria({...n.tecnico,calendarioRecentes:[...jogosImprensa(2,6),...t.calendarioRecentes]}).entrevista,null);
 assert.ok(painelImprensaHistoria({...n.tecnico,calendarioRecentes:[...jogosImprensa(3,6),...t.calendarioRecentes]}).entrevista);
 assert.deepEqual(painelImprensaHistoria(JSON.parse(JSON.stringify(n.tecnico))),painelImprensaHistoria(n.tecnico));
});

import {painelProfissionalHistoria,registrarContratacaoHistoria,desvincularAnoSemClubeHistoria} from '../src/treinador/transicoesProfissionaisHistoria.js';
test('transições profissionais preservam fatos e distinguem demissão de saída voluntária',()=>{
 const t={...base,ano:2034,fase:'resultado',demitido:true,temporadas:[
  {ano:2030,clube:'Londrina',interrompida:true,pediuDemissao:true},
  {ano:2031,clube:'Guingamp',demitido:true,avaliacaoDiretoria:{pendente:true}},
  {ano:2032,clube:'Londrina',demitido:true,avaliacaoDiretoria:{pendente:false,motivo:'Meta não cumprida'}}
 ],saidasVoluntarias:[{ano:2030,clube:'Londrina',motivo:'pedido-demissao'}],anoSabatico:[{ano:2033,nome:'Curso de treinador'}],anosDesempregado:1};
 const p=painelProfissionalHistoria(t);
 assert.equal(p.status,'sem-clube');assert.equal(p.clube,null);assert.equal(p.pressao,null);
 assert.equal(p.eventos.length,3);assert.equal(p.eventos.filter(e=>e.tipo==='demissao').length,1);
 assert.equal(painelProfissionalHistoria({...t,modalidade:'express'}),null);
 const proposta={nome:'Guingamp',tipo:'clube'},extras=registrarContratacaoHistoria(t,proposta);
 assert.equal(extras.contratacoesHistoria[0].retorno,true);
 assert.deepEqual(registrarContratacaoHistoria({...t,...extras},proposta),{});
 const n={...t,...extras,demitido:false,desempregado:false,clube:proposta.nome};
 assert.equal(painelProfissionalHistoria(n).status,'empregado');
 assert.equal(painelProfissionalHistoria(n).eventos[0].tipo,'contratacao');
 assert.deepEqual(painelProfissionalHistoria(JSON.parse(JSON.stringify(n))),painelProfissionalHistoria(n));
});
test('ano sem clube limpa vínculo ativo sem perder referência, gestão ou histórico',()=>{
 const t={...base,demitido:true,gestao:{clube:base.clube,saldo:100},promessaContrato:{clube:base.clube},contratoCurto:{clube:base.clube},clausulaRebaixamento:{clube:base.clube},participantesLiga:{liga:base.liga}};
 const n={...t,...desvincularAnoSemClubeHistoria(t),clube:null};
 assert.equal(n.clubeReferencia,base.clube);assert.equal(n.tipoEquipe,null);assert.equal(n.liga,null);
 assert.equal(n.promessaContrato,null);assert.equal(n.contratoCurto,null);assert.equal(n.clausulaRebaixamento,null);
 assert.equal(n.gestao,t.gestao);assert.equal(n.temporadas,t.temporadas);
 assert.deepEqual(desvincularAnoSemClubeHistoria({...t,modalidade:'express'}),{});
});
test('desemprego prolongado reduz crédito recente sem apagar títulos ou penalizar Express',()=>{
 const t={...base,ano:2031,reputacao:80,desempregado:true,temporadas:[{ano:2030,clube:'Guingamp',liga:'franca',posicao:1,objetivoPosicao:8,campeao:true,cumpriuObjetivo:true,titulosConquistados:['Ligue 1']}]};
 const inicial=perfilMercadoTecnico(t),dois=perfilMercadoTecnico({...t,anosDesempregado:2}),cinco=perfilMercadoTecnico({...t,anosDesempregado:5});
 assert.equal(inicial.prestigio,dois.prestigio);assert.ok(cinco.prestigio<dois.prestigio);assert.ok(cinco.mundial<dois.mundial);
 assert.equal(cinco.elite,true);assert.equal(cinco.contexto.ligas[0].titulos,1);
 const exp={...t,modalidade:'express'};assert.equal(perfilMercadoTecnico(exp).prestigio,perfilMercadoTecnico({...exp,anosDesempregado:5}).prestigio);
});

import {delegacaoEscalacaoHistoria,ajusteRotacaoAuxiliarHistoria} from '../src/treinador/delegacaoHistoria.js';
import {escalacaoHistoricaTecnico} from '../src/treinador/escalacaoHistoricaTecnico.js';
test('auxiliar decide rotação somente com mandato vigente, sem custo ou alteração tática',()=>{
 const t={...base,fase:'calendario',formacao:'4-3-3',gestao:{clube:base.clube,ano:base.ano,saldo:100,elenco:[],comissao:[{id:'auxiliar',ano:base.ano,profissionalId:'aux-1'}]}};
 const c={tecnico:t},ctx={clube:t.clube,ano:t.ano};
 const n=negociarElencoTecnico(c,'delegacao-escalacao-historia','auxiliar',ctx);
 assert.equal(n.tecnico.avisoGestao.erro,false);
 assert.equal(n.tecnico.gestao,t.gestao);assert.equal(n.tecnico.formacao,t.formacao);
 assert.equal(delegacaoEscalacaoHistoria(n.tecnico).responsavel,'aux-1');
 assert.deepEqual(delegacaoEscalacaoHistoria(JSON.parse(JSON.stringify(n.tecnico))),delegacaoEscalacaoHistoria(n.tecnico));
 for(const mod of [{ano:2031},{clube:'B'},{modalidade:'express'},{gestao:{...t.gestao,comissao:[]}}])assert.equal(delegacaoEscalacaoHistoria({...n.tecnico,...mod}),null);
 for(const mod of [{partidaManualHistoria:{}},{resultadoLigaPendente:{}},{copasEmJogo:{pausa:{}}}])assert.equal(negociarElencoTecnico({tecnico:{...t,...mod}},'delegacao-escalacao-historia','auxiliar',ctx).tecnico.avisoGestao.erro,true);
 const r=negociarElencoTecnico(n,'delegacao-escalacao-historia','manual',ctx);
 assert.equal(delegacaoEscalacaoHistoria(r.tecnico),null);assert.equal(t.delegacaoEscalacaoHistoria,undefined);
 assert.equal(ajusteRotacaoAuxiliarHistoria({condicaoHistoria:0}),-3);assert.equal(ajusteRotacaoAuxiliarHistoria({condicaoHistoria:100}),0);
});
test('rotação delegada altera a escolha real do onze, não o OVR nem os registros existentes',()=>{
 const pos=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MEI','PD','PE','ATA'];
 const jogadores=pos.map((posicao,i)=>({id:'p'+i,nome:'Atleta '+i,clubeNome:base.clube,posicao,ovr:70,idade:25}));
 jogadores.find(j=>j.posicao==='ATA').ovr=73;
 const titular=jogadores.find(j=>j.posicao==='ATA'),reserva={...titular,id:'reserva-ata',nome:'Reserva',ovr:70};
 jogadores.push(reserva);
 const t={...base,fase:'calendario',formacao:'4-3-3',gestao:{clube:base.clube,ano:base.ano,elenco:[],comissao:[{id:'auxiliar',ano:base.ano,profissionalId:'aux-1'}]},calendarioRecentes:[{partidaId:'partida-a',ano:base.ano,data:7,escalacao:{clube:base.clube},cargaFisicaHistoria:[[titular.id,90]]}]};
 const c={tecnico:t,mundo:{jogadores}},ctx={clube:t.clube,ano:t.ano};
 const antes=JSON.stringify(c),manual=escalacaoHistoricaTecnico(c,t,{data:7.01});
 const n=negociarElencoTecnico(c,'delegacao-escalacao-historia','auxiliar',ctx);
 const folha=escalacaoHistoricaTecnico(n,n.tecnico,{data:7.01});
 const ata=f=>f.titulares.find(x=>x.vaga==='ATA').jogador;
 assert.equal(ata(manual).id,titular.id);assert.equal(ata(folha).id,reserva.id);
 assert.equal(ata(folha).ovr,reserva.ovr);assert.equal(folha.formacao,manual.formacao);
 assert.equal(folha.delegacaoEscalacaoHistoria.responsavel,'aux-1');
 const ids=[...folha.titulares.map(x=>x.jogador?.id).filter(Boolean),...folha.banco.map(x=>x.id)];assert.equal(new Set(ids).size,ids.length);
 assert.equal(JSON.stringify(c),antes);
 assert.deepEqual(escalacaoHistoricaTecnico(JSON.parse(JSON.stringify(n)),JSON.parse(JSON.stringify(n.tecnico)),{data:7.01}),folha);
 const r=negociarElencoTecnico(n,'delegacao-escalacao-historia','manual',ctx);assert.deepEqual(escalacaoHistoricaTecnico(r,r.tecnico,{data:7.01}),manual);
});

import {delegacaoScoutingHistoria} from '../src/treinador/delegacaoHistoria.js';
import {estadoScoutingHistoria,planoOlheiroHistoria,agirScoutingHistoria} from '../src/treinador/scoutingHistoria.js';
import {VERSAO_ECONOMIA} from '../src/simulacao/economia.js';
test('olheiro usa mandato limitado, dados públicos e créditos reais, sem contratar',()=>{
 const t={...base,fase:'pretemporada',gestao:{clube:base.clube,ano:base.ano,saldo:100,tetoSalarial:30,elenco:[],comissao:[{id:'olheiro',ano:base.ano,profissionalId:'o1',salario:2}]}};
 const atleta=(id,posicao,valor=10)=>({id,nome:id,posicao,ovr:65,idade:22,clubeNome:'B',contrato:1,valor,salario:2,economia:VERSAO_ECONOMIA});
 const c={tecnico:t,mundo:{jogadores:[atleta('g','GOL'),atleta('d','LD'),atleta('e','LE'),atleta('z','ZAG',999)]}},ctx={clube:t.clube,ano:t.ano,limite:2};
 assert.equal(planoOlheiroHistoria(c),null);
 const n=negociarElencoTecnico(c,'delegacao-scouting-historia','olheiro',ctx);
 assert.equal(n.tecnico.avisoGestao.erro,false);assert.equal(delegacaoScoutingHistoria(n.tecnico).limite,2);
 const antes=JSON.stringify(n),p=planoOlheiroHistoria(n);assert.equal(p.sugestoes.length,2);assert.ok(p.sugestoes.every(j=>!Object.hasOwn(j,'ovr')));
 const r=agirScoutingHistoria(n,{tipo:'rodada-olheiro',clube:t.clube,ano:t.ano,chaveRodada:p.chaveRodada});
 const s=estadoScoutingHistoria(r);assert.equal(s.gastos,2);assert.equal(s.gastosDelegados,2);assert.equal(s.relatorios.length,2);assert.equal(s.observados.length,2);
 assert.equal(r.mundo,n.mundo);assert.equal(r.tecnico.gestao,n.tecnico.gestao);assert.equal(JSON.stringify(n),antes);
 assert.equal(agirScoutingHistoria(r,{tipo:'rodada-olheiro',clube:t.clube,ano:t.ano}),r);
 const revogado=negociarElencoTecnico(r,'delegacao-scouting-historia','manual',ctx);assert.equal(planoOlheiroHistoria(revogado),null);
 const novamente=negociarElencoTecnico(revogado,'delegacao-scouting-historia','olheiro',ctx);assert.equal(planoOlheiroHistoria(novamente).restantes,0);
 assert.equal(planoOlheiroHistoria({...r,tecnico:{...r.tecnico,modalidade:'express'}}),null);
 assert.deepEqual(planoOlheiroHistoria(JSON.parse(JSON.stringify(r))),planoOlheiroHistoria(r));
});

import {delegacaoTrocasHistoria,aplicarMandatoTrocasSessaoHistoria} from '../src/treinador/delegacaoHistoria.js';
test('mandato de substituições separado e limitado ao auxiliar contratado',()=>{
 const t={...base,fase:'calendario',gestao:{clube:base.clube,ano:base.ano,comissao:[{id:'auxiliar',ano:base.ano,profissionalId:'aux-1'}]}};
 const ctx={clube:t.clube,ano:t.ano},c={tecnico:t};
 const n=negociarElencoTecnico(c,'delegacao-trocas-historia','auxiliar',ctx);
 assert.equal(n.tecnico.avisoGestao.erro,false);assert.equal(delegacaoEscalacaoHistoria(n.tecnico),null);assert.equal(delegacaoTrocasHistoria(n.tecnico).responsavel,'aux-1');
 const sessao={estado:{ate:0}},s=aplicarMandatoTrocasSessaoHistoria(n.tecnico,sessao);
 assert.equal(s.estado.auxiliarTrocasHistoria.ativo,true);assert.equal(sessao.estado.auxiliarTrocasHistoria,undefined);
 for(const alterado of [{ano:t.ano+1},{modalidade:'express'},{gestao:{...t.gestao,comissao:[]}}])assert.equal(aplicarMandatoTrocasSessaoHistoria({...n.tecnico,...alterado},sessao),sessao);
 assert.equal(negociarElencoTecnico({tecnico:{...t,partidaManualHistoria:{}}},'delegacao-trocas-historia','auxiliar',ctx).tecnico.avisoGestao.erro,true);
 assert.equal(delegacaoTrocasHistoria(negociarElencoTecnico(n,'delegacao-trocas-historia','manual',ctx).tecnico),null);
});

test('autorização de scouting é vinculada à lista exibida, créditos e folha efetiva',()=>{
 const t={...base,fase:'calendario',gestao:{clube:base.clube,ano:base.ano,saldo:100,tetoSalarial:30,elenco:[],comissao:[{id:'olheiro',ano:base.ano,profissionalId:'o1',salario:2}]}};
 const atleta=(id,posicao)=>({id,nome:id,posicao,ovr:65,idade:22,clubeNome:'B',contrato:1,valor:10,salario:2,economia:VERSAO_ECONOMIA});
 const ctx={clube:t.clube,ano:t.ano,limite:6},c={tecnico:t,mundo:{jogadores:[atleta('g1','GOL'),atleta('g2','GOL'),atleta('d1','LD'),atleta('d2','LD'),atleta('e1','LE'),atleta('e2','LE')]}};
 const n=negociarElencoTecnico(c,'delegacao-scouting-historia','olheiro',ctx),p=planoOlheiroHistoria(n),acao={tipo:'rodada-olheiro',clube:t.clube,ano:t.ano,chaveRodada:p.chaveRodada};
 assert.equal(p.sugestoes.length,3);
 assert.deepEqual(planoOlheiroHistoria(JSON.parse(JSON.stringify(n))),p);
 const r=agirScoutingHistoria(n,acao);assert.equal(estadoScoutingHistoria(r).gastos,3);
 const seguinte=planoOlheiroHistoria(r);assert.equal(seguinte.sugestoes.length,3);
 assert.notEqual(seguinte.chaveRodada,p.chaveRodada);
 assert.equal(agirScoutingHistoria(r,acao),r);
 const rr=agirScoutingHistoria(r,{...acao,chaveRodada:seguinte.chaveRodada});assert.equal(estadoScoutingHistoria(rr).gastos,6);
 const mudou={...n,mundo:{jogadores:n.mundo.jogadores.map(j=>j.id===p.sugestoes[0].id?{...j,valor:90}:j)}};
 assert.equal(agirScoutingHistoria(mudou,acao),mudou);
 const folha={...n,tecnico:{...n.tecnico,gestao:{...n.tecnico.gestao,folhaJogadoresHistoria:29}}};
 assert.equal(planoOlheiroHistoria(folha).sugestoes.length,0);
 const pendente={...n,tecnico:{...n.tecnico,copasEmJogo:{campeonatos:[{fase:'fim',resultado:{}}]}}};
 assert.equal(planoOlheiroHistoria(pendente),null);assert.equal(agirScoutingHistoria(pendente,acao),pendente);
 assert.equal(negociarElencoTecnico(pendente,'delegacao-scouting-historia','manual',ctx).tecnico.avisoGestao.erro,true);
});
