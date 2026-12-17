import test from 'node:test';
import {registrarJanelaSelecaoF12} from '../src/treinador/registroJanelaSelecaoF12.js';
import {simularAnoSelecaoTecnico} from '../src/treinador/selecoesTecnico.js';
import {estatisticasSelecaoF12} from '../src/treinador/estatisticasSelecaoF12.js';
import {criarInscricaoF12,regraInscricaoF12,resolverInscricaoF12} from '../src/treinador/inscricaoSelecaoF12.js';
import {escalacaoSelecaoF12} from '../src/treinador/escalacaoSelecaoF12.js';
import {prepararPartidaCopaHistoria,chaveCopaTecnico} from '../src/treinador/copasCarreiraTecnico.js';
import {resolverCopaEscolhaTecnico} from '../src/treinador/tecnico.js';
import {simularTemporadaTecnico,QUANTIDADE_DECISOES_TECNICO} from '../src/treinador/tecnico.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import assert from 'node:assert/strict';
import {agirPreliminarF12,lerPreliminarF12} from '../src/treinador/listaPreliminarF12.js';
import {atualizarSelecoesDinamicasV2} from '../src/treinador/selecoesDinamicasV2.js';
import {aplicarConvocacaoConfirmadaF12} from '../src/treinador/convocacaoConfirmadaF12.js';
const catalogo=[{nac:'BRA',nome:'Brasil',elenco:80},{nac:'ARG',nome:'Argentina',elenco:82}];
const j=(id,posicao,ovr=70,nac='BRA')=>({id,nome:'Atleta '+id,nac,clubeNome:'A',posicao,ovr,idade:24});
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',ano:2030,fase:'pretemporada'},mundo:{jogadores:[...Array.from({length:4},(_,i)=>j(i+1,'GOL')),...Array.from({length:12},(_,i)=>j(i+10,'ZAG')),...Array.from({length:12},(_,i)=>j(i+30,'MC')),...Array.from({length:12},(_,i)=>j(i+50,'ATA')),j(80,'ATA',99,'ARG')]}};
const agir=(c,tipo,id)=>agirPreliminarF12(c,{nac:'BRA',ano:2030,tipo,id});
const estado=atualizarSelecoesDinamicasV2({jogadores:c.mundo.jogadores,catalogo,ano:2030});
test('F12 confirmação manual aplica lista real e preserva os demais países',()=>{
 let x=agir(c,'preencher');const removido=lerPreliminarF12(x).principal.find(id=>id==='10');
 x=agir(x,'remover',removido);x=agir(x,'principal','21');
 assert.equal(aplicarConvocacaoConfirmadaF12(x,estado,catalogo),estado);
 x=agir(x,'confirmar');assert.equal(lerPreliminarF12(x).confirmada,true);
 const antes=JSON.stringify(estado),y=aplicarConvocacaoConfirmadaF12(JSON.parse(JSON.stringify(x)),estado,catalogo);
 assert.equal(y.selecoes.BRA.origemConvocacao,'manual');assert.equal(y.selecoes.BRA.convocados.length,26);
 assert.equal(y.selecoes.BRA.convocados.some(p=>p.id===10),false);assert.equal(y.selecoes.BRA.convocados.some(p=>p.id===21),true);
 assert.equal(y.selecoes.ARG,estado.selecoes.ARG);assert.equal(JSON.stringify(estado),antes);assert.equal(y.historico.at(-1).ranking,y.ranking);
 assert.equal(aplicarConvocacaoConfirmadaF12(agir(x,'cancelar-confirmacao'),estado,catalogo),estado);
});
test('F12 revalida convocação e impede uso de lista inválida sem sorteio',()=>{
 assert.equal(agir(c,'confirmar'),c);
 const x=agir(agir(c,'preencher'),'confirmar'),id=lerPreliminarF12(x).principal[0];
 const y={...x,mundo:{jogadores:x.mundo.jogadores.map(p=>String(p.id)===id?{...p,suspenso:true}:p)}};
 assert.throws(()=>aplicarConvocacaoConfirmadaF12(y,estado,catalogo),/Revise a convocação/);
 assert.equal(lerPreliminarF12(agir(x,'remover',id)).confirmada,false);
 const z={...x,tecnico:{...x.tecnico,ano:2031}};assert.equal(aplicarConvocacaoConfirmadaF12(z,estado,catalogo),estado);
 assert.equal(aplicarConvocacaoConfirmadaF12({...x,tecnico:{...x.tecnico,modalidade:'express'}},estado,catalogo),estado);
});

test('F12 fluxo integrado: inicia Mundial com lista manual e preserva convocação no save',()=>{
 const base={...structuredClone(c),nome:'Teste F12',idade:45,ano:2030,tecnico:{
  ...c.tecnico,clube:'Brasil',liga:'selecao:CONMEBOL',elenco:90,reputacao:85,diretoria:60,torcida:55,
  titulos:0,vitorias:0,empates:0,derrotas:0,temporadas:[],
  decisoes:Array.from({length:QUANTIDADE_DECISOES_TECNICO},()=>({carta:'auditoria',opcao:'neutra'})),
  classificacaoSelecao:{nac:'BRA',copa:2030,classificado:true}
 }};
 let x=agir(base,'preencher');x=agir(x,'remover','10');x=agir(x,'principal','21');x=agir(x,'confirmar');
 const antes=JSON.stringify(x),ids=lerPreliminarF12(x).principal;
 const iniciado=simularTemporadaTecnico(JSON.parse(antes),geradorTecnico('F12-Mundial'),{copasInterativas:true});
 const salvo=JSON.parse(JSON.stringify(iniciado)),a=salvo.tecnico.temporadas.at(-1);
 assert.equal(a.origemConvocacao,'manual');
 assert.deepEqual(a.convocadosSelecao.map(p=>String(p.id)),ids);
 const mundial=salvo.tecnico.copasEmJogo.campeonatos.find(cp=>cp.nome==='Copa do Mundo');
 assert.ok(mundial);assert.equal(mundial.inscricaoSelecaoF12.status,'confirmada');
 assert.deepEqual(mundial.inscricaoSelecaoF12.ids,ids);
 assert.deepEqual(a.torneios.find(cp=>cp.nome==='Copa do Mundo').inscricaoSelecaoF12,mundial.inscricaoSelecaoF12);
 assert.deepEqual(resolverInscricaoF12(salvo.tecnico,mundial),a.convocadosSelecao);
 const futuro={...salvo.tecnico,selecoesV2:{selecoes:{BRA:{ano:2031,convocados:[]}}}};
 assert.deepEqual(resolverInscricaoF12(futuro,mundial),a.convocadosSelecao);
 assert.ok(escalacaoSelecaoF12(futuro,mundial));
 assert.equal(resolverInscricaoF12(futuro,{...mundial,inscricaoSelecaoF12:{...mundial.inscricaoSelecaoF12,ids:['80']}}),null);
 assert.equal(salvo.tecnico.ano,2031);
 assert.equal(JSON.stringify(x),antes);
 const suspenso={...x,mundo:{...x.mundo,jogadores:x.mundo.jogadores.map(p=>String(p.id)===ids[0]?{...p,suspenso:true}:p)}};
 const antesErro=JSON.stringify(suspenso);
 assert.throws(()=>simularTemporadaTecnico(suspenso,()=>{throw Error('RNG não deveria ser chamado');},{copasInterativas:true}),/Revise a convocação/);
 assert.equal(JSON.stringify(suspenso),antesErro);
});

test('F12 folha internacional usa exclusivamente os convocados da edição e mantém o perfil da seleção',()=>{
 const t={...c.tecnico,clube:'Brasil',ano:2031,formacao:'4-4-2',selecoesV2:estado};
 const campanha={ano:2030,selecao:'Brasil',usuario:'Brasil'};
 const antes=JSON.stringify(t),folha=escalacaoSelecaoF12(t,campanha);
 assert.equal(folha.titulares.length,11);assert.equal(folha.vagasAbertas,0);
 const ids=[...folha.titulares.map(x=>x.jogador.id),...folha.banco.map(x=>x.id)];
 assert.equal(new Set(ids).size,ids.length);
 assert.ok(ids.every(id=>estado.selecoes.BRA.convocados.some(p=>String(p.id)===id)));
 assert.ok(!ids.includes('80'));assert.equal(JSON.stringify(t),antes);
 assert.equal(escalacaoSelecaoF12(t,{...campanha,ano:2031}),null);
 assert.equal(escalacaoSelecaoF12({...t,modalidade:'express'},campanha),null);
 const pequena={...t,selecoesV2:{selecoes:{BRA:{...estado.selecoes.BRA,convocados:estado.selecoes.BRA.convocados.slice(0,5)}}}};
 assert.equal(escalacaoSelecaoF12(pequena,campanha),null);
});
test('F12 primeira partida interativa registra participantes da convocação, sem usar elenco do clube',()=>{
 const base={...structuredClone(c),nome:'Teste F12 partidas',idade:45,ano:2030,tecnico:{
  ...c.tecnico,clube:'Brasil',liga:'selecao:CONMEBOL',elenco:90,reputacao:85,diretoria:60,torcida:55,
  titulos:0,vitorias:0,empates:0,derrotas:0,temporadas:[],
  decisoes:Array.from({length:QUANTIDADE_DECISOES_TECNICO},()=>({carta:'auditoria',opcao:'neutra'})),
  classificacaoSelecao:{nac:'BRA',copa:2030,classificado:true}
 }};
 const x=agir(agir(base,'preencher'),'confirmar');
 const iniciado=simularTemporadaTecnico(x,geradorTecnico('F12-partida'),{copasInterativas:true});
 const cp=iniciado.tecnico.copasEmJogo.campeonatos[0],prep=prepararPartidaCopaHistoria(iniciado,cp);
 assert.equal(prep.campanha,cp);assert.equal(prep.folha.titulares.length,11);
 const salvo=JSON.parse(JSON.stringify(iniciado)),chave=chaveCopaTecnico(salvo.tecnico);
 const jogado=resolverCopaEscolhaTecnico(salvo,chave,'controlar');
 const jogo=jogado.tecnico.copasEmJogo.campeonatos[0].jogosUsuario[0];
 assert.ok(jogo.partidaId);assert.ok(jogo.escalacao);const lado=jogo.casa==='Brasil'?0:1;
 const ficha=jogo.lancesAtletas[lado];assert.ok(ficha.ids.length>=11);
 const ids=new Set(lerPreliminarF12(x).principal);
 assert.ok(ficha.ids.every(id=>ids.has(String(id))));
 assert.ok(ficha.gols.every(([autor,assist])=>ids.has(String(autor))&&(assist==null||ids.has(String(assist)))));
});

test('F12 inscrição distingue perfis, valida nacionalidade, duplicidade e limites sem apagar registros',()=>{
 const lista=estado.selecoes.BRA.convocados;
 const criar=(tipo,convocados=lista)=>criarInscricaoF12({nac:'BRA',ano:2030,nome:'Teste',tipo,convocados,origem:'manual'});
 const antes=JSON.stringify(lista);
 for(const tipo of ['copaMundo','continentalSelecao','eliminatorias','amistoso']){
  const r=criar(tipo);assert.equal(r.status,'confirmada');assert.equal(r.ids.length,26);assert.equal(r.goleiros,3);
  assert.equal(r.regra.bloqueio,['copaMundo','continentalSelecao'].includes(tipo)?'torneio':'janela-anual');
 }
 assert.equal(regraInscricaoF12('liga'),null);assert.equal(criar('liga'),null);
 assert.ok(criar('copaMundo',[...lista,j(80,'ATA',99,'ARG')]).motivos.includes('identidade-ou-nacionalidade'));
 assert.ok(criar('copaMundo',[...lista,lista[0]]).motivos.includes('identidade-ou-nacionalidade'));
 assert.ok(criar('copaMundo',[...lista,j(99,'ATA')]).motivos.includes('limite-inscricao'));
 assert.ok(criar('copaMundo',lista.filter(p=>p.posicao!=='GOL')).motivos.includes('goleiros-insuficientes'));
 assert.ok(criar('copaMundo',lista.slice(0,5)).motivos.includes('linha-insuficiente'));
 assert.equal(JSON.stringify(lista),antes);
 assert.equal(resolverInscricaoF12(c.tecnico,{}),undefined);
});

test('F12 eliminatórias e amistosos registram autoria nova sem modificar placares e sorteios',()=>{
 for(const ano of [2030,2031]){
  const selecoesV2=atualizarSelecoesDinamicasV2({jogadores:c.mundo.jogadores,catalogo,ano});
  const t={...c.tecnico,ano,clube:'Brasil',liga:'selecao:CONMEBOL',elenco:80,reputacao:80,diretoria:60,torcida:55,temporadas:[],selecoesV2,classificacaoSelecao:{nac:'BRA',copa:2030,classificado:false}};
  const antes=JSON.stringify(t);
  const novo=simularAnoSelecaoTecnico(t,80,80,geradorTecnico('janela-'+ano),{copasInterativas:true});
  const controle=simularAnoSelecaoTecnico({...t,modalidade:'express'},80,80,geradorTecnico('janela-'+ano),{copasInterativas:true});
  const a=novo.temporadas.at(-1),b=controle.temporadas.at(-1),cp=a.torneios.find(x=>x.tipo===(ano===2030?'amistoso':'eliminatorias')),outro=b.torneios.find(x=>x.tipo===cp.tipo);
  const resultados=jogos=>jogos.map(({casa,fora,golsCasa,golsFora,vencedor})=>({casa,fora,golsCasa,golsFora,vencedor}));
  assert.deepEqual(resultados(cp.jogosUsuario),resultados(outro.jogosUsuario));assert.ok(cp.jogosUsuario.length>0);
  assert.deepEqual(a.classificacao,b.classificacao);assert.deepEqual(novo.classificacaoSelecao,controle.classificacaoSelecao);
  assert.equal(JSON.stringify(t),antes);
  const ids=new Set(a.convocadosSelecao.map(p=>String(p.id))),partidas=new Set();
  for(const j of cp.jogosUsuario){
   assert.ok(j.partidaId);assert.ok(!partidas.has(j.partidaId));partidas.add(j.partidaId);
   const lado=j.casa==='Brasil'?0:1,f=j.lancesAtletas[lado];
   assert.equal(f.ids.length,11);assert.ok(f.ids.every(id=>ids.has(String(id))));
   assert.equal(f.gols.length,lado===0?j.golsCasa:j.golsFora);
   assert.equal(f.minutos,undefined);assert.equal(f.goleiro,null);
   assert.ok(f.gols.every(([autor,assist])=>ids.has(String(autor))&&(assist==null||ids.has(String(assist)))));
   const correspondente=[...(cp.grupos||[]),...(cp.fases||[])].flatMap(x=>x.jogos||[]).find(x=>x.partidaId===j.partidaId);assert.ok(correspondente);
  }
  const salvo=JSON.parse(JSON.stringify({...t,...novo})),stats=estatisticasSelecaoF12(salvo,ano);
  assert.equal(cp.ano,ano);assert.equal(stats.partidas,cp.jogosUsuario.length);
  const variante=anoCp=>({...salvo,temporadas:salvo.temporadas.map(a=>({...a,torneios:a.torneios.map(x=>x.nome===cp.nome?{...x,ano:anoCp}:x)}))});
  assert.deepEqual(estatisticasSelecaoF12(variante(undefined),ano),stats);
  assert.equal(estatisticasSelecaoF12(variante(ano+1),ano).partidas,0);
  assert.equal(stats.atletas.reduce((s,p)=>s+p.gols,0),cp.jogosUsuario.reduce((s,j)=>s+(j.casa==='Brasil'?j.golsCasa:j.golsFora),0));
  assert.ok(stats.atletas.every(p=>p.minutos===null&&p.defesas===null));
  assert.equal(registrarJanelaSelecaoF12(t,cp,ano),cp);
 }
});


test('F12 fechamento anual usa fichas reais para jogos, autoria e troféus internacionais',async()=>{
 const {registrarSelecoesDoAno}=await import('../src/simulacao/selecoesAtletas.js');
 const {conquistasDasSelecoes}=await import('../src/simulacao/historicoConquistas.js');
 const lista=estado.selecoes.BRA.convocados,linha=lista.filter(p=>p.posicao!=='GOL');
 const autor=linha.at(-1),assist=linha.at(-2),reserva=linha[0],titulares=[lista.find(p=>p.posicao==='GOL'),...linha.slice(-10)];
 const ids=[...titulares.map(p=>String(p.id)),String(reserva.id)];
 const ficha={ids,minutos:[...titulares.map(()=>90),0],gols:[[String(autor.id),String(assist.id),35]]};
 const jogo={partidaId:'mundial-real',casa:'Argentina',fora:'Brasil',golsCasa:0,golsFora:1,lancesAtletas:[null,ficha]};
 const estranho={...jogo,partidaId:'fora-da-inscricao',lancesAtletas:[null,{...ficha,ids:[...ids,'80']}]};
 const semFicha={...jogo,partidaId:'sem-ficha',lancesAtletas:null};
 const cp={nome:'Copa do Mundo',tipo:'copaMundo',ano:2030,selecao:'Brasil',campeao:'Brasil',faseUsuario:'Campeão',
  inscricaoSelecaoF12:criarInscricaoF12({nac:'BRA',ano:2030,nome:'Copa do Mundo',tipo:'copaMundo',convocados:lista,origem:'manual'}),
  fases:[{fase:'Final',jogos:[jogo]}],jogosUsuario:[jogo,jogo,estranho,semFicha]};
 const a={ano:2030,tipoEquipe:'selecao',clube:'Brasil',convocadosSelecao:lista,torneios:[cp]};
 const jogadoresArg=Array.from({length:15},(_,i)=>j(100+i,['GOL','ZAG','MC','ATA'][i%4],70,'ARG'));
 const snapshot={selecoes:{...estado.selecoes,ARG:{nome:'Argentina',convocados:jogadoresArg}}};
 const anterior={Brasil:{atletas:{[autor.id]:{id:autor.id,nome:autor.nome,posicao:autor.posicao,jogos:5,gols:2,assist:1,titulos:[],anos:[2029]}}}};
 const antes=JSON.stringify([a,anterior,snapshot]),jogadores=[...lista,...jogadoresArg];
 const arquivo=registrarSelecoesDoAno(anterior,a,jogadores,'F12-arquivo',snapshot,{historiaF12:true});
 const legado=registrarSelecoesDoAno(anterior,a,jogadores,'F12-arquivo',snapshot);
 assert.deepEqual(arquivo.Argentina,legado.Argentina);
 const r=arquivo.Brasil.atletas;
 assert.equal(r[autor.id].jogos,6);assert.equal(r[autor.id].gols,3);assert.equal(r[assist.id].assist,1);
 assert.deepEqual(r[autor.id].titulos,[{nome:'Copa do Mundo',ano:2030}]);
 assert.equal(r[reserva.id],undefined);assert.equal(r['80'],undefined);
 assert.equal(Object.keys(r).length,11);assert.ok(titulares.every(p=>r[p.id].titulos.length===1));
 assert.deepEqual(conquistasDasSelecoes({selecoes:arquivo,edicoes:[cp]},String(autor.id)),[[2030,'titulo','Copa do Mundo','Brasil','copaMundo']]);
 const dados=estatisticasSelecaoF12({modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',clube:'Brasil',temporadas:[a]});
 assert.equal(dados.partidas,1);assert.equal(dados.semFicha,2);assert.equal(dados.atletas.length,11);
 assert.equal(JSON.stringify([a,anterior,snapshot]),antes);
 const pendente=registrarSelecoesDoAno({}, {...a,torneios:[{...cp,finalPendente:true}]},jogadores,'F12-arquivo',snapshot,{historiaF12:true});
 assert.ok(Object.values(pendente.Brasil.atletas).every(p=>!p.titulos.length));
 const invalida=registrarSelecoesDoAno({}, {...a,torneios:[{...cp,inscricaoSelecaoF12:{...cp.inscricaoSelecaoF12,ids:['80']}}]},jogadores,'F12-arquivo',snapshot,{historiaF12:true});
 assert.equal(invalida.Brasil,undefined);
});


test('F12 recordes internacionais usam temporadas fechadas e excluem competições de clubes',async()=>{
 const {consultarRecordesFutebol}=await import('../src/historia/recordesFutebol.js');
 const {edicoesJanelasSelecaoF12,jogosDaEdicao}=await import('../src/simulacao/mundoVivo.js');
 const lista=estado.selecoes.BRA.convocados,autor=lista.find(p=>p.posicao==='ATA');
 const cp={nome:'Amistosos internacionais',tipo:'amistoso',ano:2030,selecao:'Brasil',
  inscricaoSelecaoF12:criarInscricaoF12({nac:'BRA',ano:2030,nome:'Amistosos internacionais',tipo:'amistoso',convocados:lista,origem:'manual'})};
 const jogo={partidaId:'amistoso-2030',casa:'Brasil',fora:'Argentina',golsCasa:2,golsFora:0,
  lancesAtletas:[{ids:[String(autor.id)],gols:[[String(autor.id),null,20],[String(autor.id),null,60]],minutos:[90]},null]};
 cp.jogosUsuario=[jogo];cp.fases=[{fase:'Amistosos',jogos:[jogo]}];
 const a={ano:2030,tipoEquipe:'selecao',clube:'Brasil',convocadosSelecao:lista,torneios:[cp]};
 const base={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'Clube A',temporadas:[a]}};
 const edicoes=edicoesJanelasSelecaoF12(base,a);
 assert.equal(edicoes.length,1);assert.equal(edicoes[0].campeao,undefined);
 assert.equal(jogosDaEdicao(edicoes[0]).length,1);
 assert.equal(edicoes[0].jogos.partidas[0][2],2);
 assert.deepEqual(edicoesJanelasSelecaoF12({...base,tecnico:{...base.tecnico,modalidade:'express'}},a),[]);
 const errado={ano:2030,nome:'Copa de clubes',tipo:'copa',campeao:'Brasil',jogos:[{casa:'Brasil',fora:'Clube B',golsCasa:20,golsFora:0}]};
 const pendente={ano:2030,nome:'Copa do Mundo',tipo:'copaMundo',campeao:'Brasil',finalPendente:true,jogos:[]};
 const c={...base,tecnico:{...base.tecnico,universo:{anos:[2030],edicoes:[...edicoes,errado,pendente]}}};
 const antes=JSON.stringify(c),r=consultarRecordesFutebol(c,'competicao',cp.nome);
 assert.equal(r.recordes.find(x=>x.id==='golsCarreira').simulado.valor,2);
 assert.equal(String(r.recordes.find(x=>x.id==='golsCarreira').simulado.atletaId),String(autor.id));
 const selecao=consultarRecordesFutebol(c,'selecao','Brasil');
 assert.equal(selecao.recordes.find(x=>x.id==='maiorVitoria').simulado.valor,2);
 assert.ok(!selecao.recordes.find(x=>x.id==='titulosTotal')?.simulado);
 const emCurso={...c,tecnico:{...c.tecnico,universo:{anos:[],edicoes:[]}}};
 assert.ok(!consultarRecordesFutebol(emCurso,'competicao',cp.nome).recordes.find(x=>x.id==='golsCarreira')?.simulado);
 assert.equal(JSON.stringify(c),antes);
});
