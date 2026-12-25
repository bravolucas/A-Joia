import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/treinador/tecnico.js';
import {analiseIndividualPilotoF14,analisePilotoF14} from '../src/simulacao/analiseFinalizacoesF14.js';
import {compactarJogos,jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
import {codificarAtributosHistoria,GRUPOS_ATRIBUTOS_HISTORIA} from '../src/simulacao/perfilAtletaHistoria.js';

function carreira(clube='Flamengo',pais='Brasil',liga='brasileirao'){
 const c=T.iniciarCarreiraTecnico({nome:'Calendário contínuo',ano:2030,idade:40,aposentado:true,legado:{pontos:500},temporadas:[]});
 c.tecnico={...c.tecnico,clube,pais,liga,clubeInicialEscolhido:true,elenco:85,diretoria:95,torcida:80,modoTreinadorRapido:true};
 return T.iniciarCalendarioTecnico(c,null,()=>.4);
}
const jogosDisputados=c=>(c.tecnico.calendarioRecentes||[]).length;

test('calendário contínuo começa a temporada sem simular nenhum jogo',()=>{
 const c=carreira();
 assert.equal(c.tecnico.fase,'calendario');
 assert.equal(c.tecnico.temporadaPausada.indice,0);
 assert.equal(c.tecnico.temporadaPausada.confrontos.length,0);
 assert.equal(c.tecnico.temporadaPausada.datas.length,c.tecnico.temporadaPausada.calendario.length);
 // datas crescentes e dentro do período da liga
 const d=c.tecnico.temporadaPausada.datas;assert.ok(d.every((x,i)=>!i||x>d[i-1]));
 assert.ok(T.proximoCompromissoTecnico(c.tecnico));
 assert.ok(c.tecnico.copasEmJogo?.campeonatos.length>0,'copas entram no mesmo calendário desde o início');
});

test('pular e jogar avançam exatamente uma partida; estratégia escolhida fica registrada',()=>{
 let c=carreira();
 for(let i=0;i<6;i++){
  const antes=jogosDisputados(c),prox=T.proximoCompromissoTecnico(c.tecnico);
  const liga=prox.tipo==='liga'&&!prox.adversario.folga;
  c=T.avancarCalendarioTecnico(c,liga?{modo:'jogar',estrategia:'atacar'}:{modo:'pular'},()=>.4);
  assert.equal(jogosDisputados(c),antes+1);
  if(liga){assert.equal(c.tecnico.temporadaPausada.confrontos.at(-1).intervencao,'atacar');assert.equal(c.tecnico.calendarioRecentes[0].estrategia,'atacar');}
  // o save sobrevive a serializar e recarregar no meio da temporada
  c=JSON.parse(JSON.stringify(c));
 }
});

test('simular até uma data não para no caminho e devolve o jogo naquele dia',()=>{
 let c=carreira();
 const alvo=c.tecnico.temporadaPausada.datas[15];
 c=T.avancarCalendarioTecnico(c,{modo:'ate',data:alvo},()=>.4);
 assert.equal(c.tecnico.fase,'calendario');
 assert.ok(T.proximoCompromissoTecnico(c.tecnico).data>=alvo);
 assert.equal(c.tecnico.temporadaPausada.indice,15);
 // as outras ligas do mundo andaram junto com o calendário
 const ligas=Object.values(c.tecnico.temporadaPausada.mundo.ligas);
 assert.ok(ligas.length>5&&ligas.some(l=>l.classificacao[0].jogos>0));
});

for(const [clube,pais,liga] of [['Flamengo','Brasil','brasileirao'],['Arsenal','Inglaterra','inglaterra'],['Real Madrid','Espanha','espanha']])
test(`temporada inteira pelo calendário fecha liga, copas e mundo (${clube})`,()=>{
 let c=carreira(clube,pais,liga);
 c=T.avancarCalendarioTecnico(c,{modo:'ate',data:Infinity},()=>.4);
 const t=c.tecnico,a=t.temporadas.at(-1);
 assert.equal(t.fase,'resultado');
 assert.equal(t.copasEmJogo,null);
 assert.equal(t.temporadaPausada,null);
 assert.equal(a.jogos,a.confrontos.filter(j=>!j.folga).length);
 assert.equal(a.jogos,38);
 assert.equal(t.ano,2031);
 assert.ok(a.torneios.length>0);
 assert.ok(a.torneios.every(x=>x.faseUsuario&&x.faseUsuario!=='Em disputa'),a.torneios.map(x=>x.faseUsuario).join());
 for(const x of a.torneios.filter(x=>x.campeao===clube))assert.ok(a.titulosConquistados.includes(x.nome));
 assert.ok(Object.keys(a.classificacoesMundo).length>10);
 assert.equal(t.temporadas.length,1);
});

test('pedido de demissão no meio do calendário registra a temporada interrompida',()=>{
 let c=carreira();
 c=T.avancarCalendarioTecnico(c,{modo:'ate',data:c.tecnico.temporadaPausada.datas[5]},()=>.4);
 const d=T.pedirDemissaoTecnico(c,()=>.4);
 assert.equal(d.tecnico.temporadaPausada,null);assert.equal(d.tecnico.copasEmJogo,null);
 assert.equal(d.tecnico.temporadas.at(-1).interrompida,true);
 assert.equal(d.tecnico.temporadas.at(-1).jogos,5);
});

test('resultado de liga jogada é persistido e bloqueia avanço até confirmação, inclusive após recarregar',()=>{
 let c=carreira('Real Madrid','Espanha','espanha');
 for(let i=0;i<80;i++){
  const p=T.proximoCompromissoTecnico(c.tecnico);
  if(p?.tipo==='liga'&&!p.adversario.folga)break;
  c=T.avancarCalendarioTecnico(c,{modo:'pular'},()=>.4);
 }
 const antes=T.proximoCompromissoTecnico(c.tecnico);
 assert.equal(antes.tipo,'liga');
 const indice=c.tecnico.temporadaPausada.indice;
 c=T.avancarCalendarioTecnico(c,{modo:'jogar',estrategia:'atacar',apresentarResultado:true},()=>.4);
 assert.equal(c.tecnico.temporadaPausada.indice,indice+1);
 const pendente=c.tecnico.resultadoLigaPendente;
 assert.equal(pendente.dados.ligaId,'espanha');
 assert.equal(pendente.resultado.rodada,antes.rodada);
 assert.equal(pendente.resultado.estrategia,'atacar');
 c=JSON.parse(JSON.stringify(c));
 assert.deepEqual(c.tecnico.resultadoLigaPendente,pendente);
 assert.strictEqual(T.avancarCalendarioTecnico(c,{modo:'pular'},()=>.4),c);
 assert.strictEqual(T.avancarCalendarioTecnico(c,{modo:'ate',data:Infinity},()=>.4),c);
 const confirmado=T.avancarCalendarioTecnico(c,{modo:'confirmarResultadoLiga'});
 assert.equal(confirmado.tecnico.resultadoLigaPendente,undefined);
 assert.equal(confirmado.tecnico.temporadaPausada.indice,indice+1);
 assert.deepEqual(confirmado.tecnico.calendarioRecentes,c.tecnico.calendarioRecentes);
 assert.strictEqual(T.avancarCalendarioTecnico(confirmado,{modo:'confirmarResultadoLiga'}),confirmado);
});

test('principais jogos: treinador não atravessa copa ou decisão de liga, e confirma resultado sem duplicar',()=>{
 let c=carreira('Real Madrid','Espanha','espanha');c.tecnico.simulacaoLiga='principais';
 let automaticas=0,importantes=0,copas=0;
 for(let i=0;i<250&&T.proximoCompromissoTecnico(c.tecnico);i++){
  const p=T.proximoCompromissoTecnico(c.tecnico),indice=c.tecnico.temporadaPausada?.indice??38;
  const novo=T.avancarCalendarioTecnico(c,{modo:'principais'},()=>.4);
  if(p.tipo==='liga'&&p.automatica){
   const depois=novo.tecnico.temporadaPausada?.indice??38;
   assert.ok(depois>indice);automaticas+=depois-indice;
   const prox=T.proximoCompromissoTecnico(novo.tecnico);assert.ok(!prox||prox.tipo!=='liga'||!prox.automatica);c=novo;
  }else{
   assert.equal(novo.tecnico.temporadaPausada?.indice??38,indice);
   if(p.tipo==='copa'){copas++;assert.equal(T.proximoCompromissoTecnico(novo.tecnico)?.chave,p.chave);}
   if(p.tipo==='liga'&&!p.adversario.folga){
    importantes++;assert.ok(p.motivoImportancia);
    c=T.avancarCalendarioTecnico(novo,{modo:'jogar',estrategia:'manter',apresentarResultado:true},()=>.4);
    const pendente=c.tecnico.resultadoLigaPendente;
    assert.equal(pendente.resultado.motivoImportancia,p.motivoImportancia);
    c=JSON.parse(JSON.stringify(c));assert.deepEqual(c.tecnico.resultadoLigaPendente,pendente);
    assert.strictEqual(T.avancarCalendarioTecnico(c,{modo:'principais'},()=>.4),c);
    const confirmado=T.avancarCalendarioTecnico(c,{modo:'confirmarResultadoLiga'},()=>.4);
    automaticas+=(confirmado.tecnico.temporadaPausada?.indice??38)-(c.tecnico.temporadaPausada?.indice??38);
    c=confirmado;
   }else if(p.tipo==='copa'||p.tipo==='marco')c=T.resolverCopaEscolhaTecnico(novo,p.chave,p.decisao?(p.decisao.penaltis?'canto':'controlar'):'continuar');
   else c=T.avancarCalendarioTecnico(novo,{modo:'pular'},()=>.4);
  }
 }
 assert.ok(automaticas>0&&importantes>0&&copas>0);
 assert.equal(c.tecnico.fase,'resultado');assert.equal(c.tecnico.temporadas.at(-1).jogos,38);
 assert.equal(automaticas+importantes,38);
});

test('treinador pode alterar ritmo na temporada atual e persistir a opção',()=>{
 let c=carreira();
 c=T.avancarCalendarioTecnico(c,{modo:'ritmoLiga',ritmo:'principais'},()=>.4);
 assert.equal(c.tecnico.simulacaoLiga,'principais');assert.equal(c.simulacaoLiga,'principais');
 const prox=T.proximoCompromissoTecnico(c.tecnico);assert.ok(!prox?.automatica,'para na próxima decisão');
 const antes=c.tecnico.calendarioRecentes;
 c=T.avancarCalendarioTecnico(JSON.parse(JSON.stringify(c)),{modo:'ritmoLiga',ritmo:'jogo-a-jogo'},()=>.4);
 assert.equal(c.tecnico.simulacaoLiga,'jogo-a-jogo');assert.deepEqual(c.tecnico.calendarioRecentes,antes);
});

test('História v2 mostra a projeção da estratégia que será aplicada à próxima rodada',()=>{
 let c=carreira('Real Madrid','Espanha','espanha');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2,modalidade:'historia'}};
 for(let i=0;i<80;i++){
  const p=T.proximoCompromissoTecnico(c.tecnico);
  if(p?.tipo==='liga'&&!p.adversario.folga)break;
  c=T.avancarCalendarioTecnico(c,{modo:'pular'},()=>.4);
 }
 const prox=T.proximoCompromissoTecnico(c.tecnico);
 assert.equal(prox.tipo,'liga');
 const antes=JSON.stringify(c);
 const previa=T.prepararRodadaHistoria(c,prox);
 assert.notDeepEqual(previa.proteger,previa.atacar);
 assert.equal(JSON.stringify(c),antes);
 const rivalMaisForte={...prox,adversario:{...prox.adversario,forca:99}};
 assert.notDeepEqual(T.prepararRodadaHistoria(c,rivalMaisForte).atacar,previa.atacar);
 const n=T.avancarCalendarioTecnico(c,{modo:'jogar',estrategia:'proteger',apresentarResultado:true},()=>.4);
 assert.deepEqual(n.tecnico.resultadoLigaPendente.resultado.probabilidades,previa.proteger);
 assert.equal(n.tecnico.estilo,c.tecnico.estilo);
 assert.equal(n.tecnico.estrategiaRodada,undefined);
 assert.equal(T.prepararRodadaHistoria({...c,tecnico:{...c.tecnico,modalidade:'express'}},prox),null);
});

test('o Histórico de liga e o pós-jogo reutilizam a cronologia salva',()=>{
 let c=carreira('Real Madrid','Espanha','espanha');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2,modalidade:'historia'}};
 for(let i=0;i<80;i++){
  const p=T.proximoCompromissoTecnico(c.tecnico);
  if(p?.tipo==='liga'&&!p.adversario.folga)break;
  c=T.avancarCalendarioTecnico(c,{modo:'pular'},()=>.4);
 }
 c=T.avancarCalendarioTecnico(c,{modo:'jogar',estrategia:'atacar',apresentarResultado:true},()=>.4);
 const j=c.tecnico.temporadaPausada.confrontos.at(-1).registroPartida;
 const resultado=c.tecnico.resultadoLigaPendente.resultado;
 assert.equal(resultado.partidaId,j.partidaId);
 assert.deepEqual(resultado.cronologia,j.cronologia);
 assert.equal(j.cronologia.filter(e=>e.tipo==='gol').length,j.finalizacoes.filter(e=>e.desfecho==='gol').length);
 const reaberto=JSON.parse(JSON.stringify(c));
 assert.deepEqual(reaberto.tecnico.resultadoLigaPendente.resultado.cronologia,j.cronologia);
});

test('História v2 fecha temporada com chances, trocas e defesas preservadas depois de recarregar',()=>{
 let c=carreira('Real Madrid','Espanha','espanha');
 const posicoes=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA','ATA','MC','ZAG','GOL'];
 c={...c,mundo:{temporada:1,jogadores:posicoes.map((posicao,id)=>({id,nome:`Atleta ${id}`,clubeNome:'Real Madrid',liga:'espanha',posicao,ovr:75,idade:25,potencial:80,carreira:{}}))},tecnico:{...c.tecnico,motorTecnicoVersao:2,modalidade:'historia'}};
 c=T.avancarCalendarioTecnico(c,{modo:'ate',data:c.tecnico.temporadaPausada.datas[10]},()=>.4);
 const jaSalvos=JSON.parse(JSON.stringify(c.tecnico.temporadaPausada.confrontos));
 c=JSON.parse(JSON.stringify(c));
 c=T.avancarCalendarioTecnico(c,{modo:'ate',data:Infinity},()=>.4);
 const a=c.tecnico.temporadas.at(-1);
 assert.equal(c.tecnico.fase,'resultado');assert.equal(a.jogos,38);
 assert.deepEqual(a.confrontos.slice(0,jaSalvos.length),jaSalvos);
 for(const confronto of a.confrontos.filter(j=>!j.folga)){
  const j=confronto.registroPartida;assert.ok(Array.isArray(j.finalizacoes));
  assert.equal(j.cronologia.filter(e=>e.tipo==='gol').length,j.finalizacoes.filter(e=>e.desfecho==='gol').length);
  const titulares=j.escalacao.titulares.filter(x=>x.jogador).length;
  assert.equal(j.participantesHistoria.filter(p=>p.titular).length,titulares);
  assert.ok(j.participantesHistoria.length>=titulares);
  assert.ok(j.escalacao.suspensos?.every(p=>!j.participantesHistoria.some(x=>x.id===p.id))??true);
  const f=j.lancesAtletas[j.casa==='Real Madrid'?0:1];
  const expulsos=j.dinamicaHistoria.disciplina.filter(e=>e.tipo==='vermelho'&&e.time==='Real Madrid');
  assert.equal(f.minutos.reduce((s,n)=>s+n,0),j.dinamicaHistoria.periodos.reduce((s,p)=>s+(p.fim-p.inicio+1)*p.jogadores.pro,0));
 }
 assert.ok(c.mundo.jogadores.some(p=>p.jogos>0&&p.posicao==='GOL'));
});


test('História manual: partida parcial persiste e fecha uma única rodada e súmula',()=>{
 let c=carreira('Real Madrid','Espanha','espanha');
 const posicoes=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA','ATA','MC','ZAG','GOL'];
 c={...c,mundo:{temporada:1,jogadores:posicoes.map((posicao,id)=>({id,nome:`Atleta ${id}`,clubeNome:'Real Madrid',liga:'espanha',posicao,ovr:75,idade:25,potencial:80,carreira:{}}))},tecnico:{...c.tecnico,motorTecnicoVersao:2,modalidade:'historia'}};
 for(let i=0;i<80;i++){const p=T.proximoCompromissoTecnico(c.tecnico);if(p?.tipo==='liga'&&!p.adversario.folga&&T.prepararSessaoLigaHistoria(c,p))break;c=T.avancarCalendarioTecnico(c,{modo:'pular'},()=>.4);}
 const inicial=T.prepararSessaoLigaHistoria(c);assert.ok(inicial);
 const indice=c.tecnico.temporadaPausada.indice,chave=inicial.chave;
 c=T.avancarCalendarioTecnico(c,{modo:'iniciarManualHistoria',chave});
 assert.ok(c.tecnico.partidaManualHistoria);
 c=T.avancarCalendarioTecnico(c,{modo:'avancarManualHistoria',chave,minuto:0});
 assert.equal(c.tecnico.partidaManualHistoria.sessao.estado.ate,15);
 assert.equal(c.tecnico.temporadaPausada.indice,indice);
 assert.strictEqual(T.avancarCalendarioTecnico(c,{modo:'pular'}),c);
 c=JSON.parse(JSON.stringify(c));
 const primeiros=c.tecnico.partidaManualHistoria.sessao.finalizacoes;
 c=T.avancarCalendarioTecnico(c,{modo:'decidirManualHistoria',chave,minuto:15,decisao:{tipo:'tatica',estilo:'atacar'}});
 for(let minuto=15;minuto<90;minuto+=15)c=T.avancarCalendarioTecnico(c,{modo:'avancarManualHistoria',chave,minuto},()=>.4);
 assert.equal(c.tecnico.partidaManualHistoria,undefined);assert.equal(c.tecnico.temporadaPausada.indice,indice+1);
 const j=c.tecnico.resultadoLigaPendente.resultado;
 assert.ok(j.partidaId);assert.ok(j.dinamicaHistoria.manual);
 assert.deepEqual(j.dinamicaHistoria.intervencoes,[{minuto:16,estilo:'atacar'}]);
 assert.deepEqual(j.finalizacoes.filter(f=>f.minuto<=15).map(({time,...f})=>({...f,lado:time==='Real Madrid'?'pro':'contra'})),primeiros);
 assert.equal(j.cronologia.filter(e=>e.tipo==='gol').length,j.finalizacoes.filter(e=>e.desfecho==='gol').length);
 assert.strictEqual(T.avancarCalendarioTecnico(c,{modo:'avancarManualHistoria',chave,minuto:75}),c);
});


test('História V2: calendário, recarga e Arquivo Vivo preservam a mesma rodada do piloto F3',()=>{
 let c=carreira('Real Madrid','Espanha','espanha');
 const posicoes=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','MEI','ATA','ATA','ATA','MC','ZAG','GOL'];
 const clubes=['Real Madrid',...new Set(c.tecnico.temporadaPausada.calendario.map(p=>p.nome).filter(Boolean))];
 const atributos=Object.fromEntries(Object.values(GRUPOS_ATRIBUTOS_HISTORIA).flat().map(k=>[k,75]));
 const pacote=codificarAtributosHistoria(atributos);
 c={...c,mundo:{temporada:1,elencosCompletos:true,jogadores:clubes.flatMap((clube,indice)=>posicoes.map((posicao,i)=>({
  id:indice*100+i+1,nome:`Atleta ${indice}-${i}`,clubeNome:clube,liga:'espanha',posicao,ovr:75,idade:25,potencial:80,carreira:{},atributosHistoria:pacote
 })))},tecnico:{...c.tecnico,motorTecnicoVersao:2,modalidade:'historia'}};
 for(let i=0;i<80;i++){
  const p=T.proximoCompromissoTecnico(c.tecnico);
  if(p?.tipo==='liga'&&!p.adversario.folga&&T.prepararSessaoLigaHistoria(c,p)?.sessao.estado.adversarioConfirmadoHistoria)break;
  c=T.avancarCalendarioTecnico(c,{modo:'pular'},()=>.4);
 }
 const inicial=T.prepararSessaoLigaHistoria(c);
 assert.ok(inicial?.sessao.estado.adversarioConfirmadoHistoria);
 const chave=inicial.chave,indice=c.tecnico.temporadaPausada.indice;
 c=T.avancarCalendarioTecnico(c,{modo:'iniciarManualHistoria',chave});
 assert.equal(c.tecnico.partidaManualHistoria.sessao.estado.pilotoPosseF3,undefined);
 c=T.avancarCalendarioTecnico(c,{modo:'decidirManualHistoria',chave,minuto:0,decisao:{tipo:'piloto-f3-f4',ativo:true}});
 assert.equal(c.tecnico.partidaManualHistoria.sessao.estado.atributosCalibracaoF3['1'],pacote);
 c=T.avancarCalendarioTecnico(c,{modo:'avancarManualHistoria',chave,minuto:0},()=>.4);
 const primeiros=c.tecnico.partidaManualHistoria.sessao.estado.posseF3;
 assert.ok(primeiros.length>0);
 c=JSON.parse(JSON.stringify(c));
 while(c.tecnico.partidaManualHistoria){
  const {ate}=c.tecnico.partidaManualHistoria.sessao.estado;
  c=T.avancarCalendarioTecnico(c,{modo:'avancarManualHistoria',chave,minuto:ate},()=>.4);
 }
 assert.equal(c.tecnico.temporadaPausada.indice,indice+1);
 const jogo=c.tecnico.resultadoLigaPendente.resultado;
 assert.ok(jogo.partidaId);
 assert.deepEqual(jogo.dinamicaHistoria.posseF3.slice(0,primeiros.length),primeiros);
 assert.equal(jogo.dinamicaHistoria.atributosCalibracaoF3,undefined);
 assert.equal(c.tecnico.calendarioRecentes.filter(j=>j.partidaId===jogo.partidaId).length,1);
 const arquivo=JSON.parse(JSON.stringify(compactarJogos([jogo],{arquivarSumulas:true})));
 const detalhada=jogosDaEdicao({jogos:arquivo});
 const equipe=analisePilotoF14(detalhada,'Real Madrid'),individual=analiseIndividualPilotoF14(detalhada,'Real Madrid');
 assert.equal(equipe.comDados,1);
 assert.equal(individual.comDados,1);
 assert.equal(individual.minutos,equipe.minutos);
 assert.equal(individual.atletas.reduce((total,p)=>total+p.certos,0),equipe.pro.certos);
 assert.equal(jogosDaEdicao({jogos:arquivo},{incluirSumulas:false})[0].dinamicaHistoria,undefined);
});

test('resultado da liga guarda as posições antes da rodada para a classificação ao vivo',()=>{
 let c=carreira('Real Madrid','Espanha','espanha');
 let jogos=0;
 for(let i=0;i<120&&jogos<3;i++){
  const p=T.proximoCompromissoTecnico(c.tecnico);
  if(p?.tipo==='liga'&&!p.adversario.folga)jogos++;
  c=T.avancarCalendarioTecnico(c,{modo:'pular'},()=>.4);
 }
 for(let i=0;i<80;i++){const p=T.proximoCompromissoTecnico(c.tecnico);if(p?.tipo==='liga'&&!p.adversario.folga)break;c=T.avancarCalendarioTecnico(c,{modo:'pular'},()=>.4);}
 const tabelaAntes=T.tabelaCalendarioTecnico(c.tecnico);
 c=T.avancarCalendarioTecnico(c,{modo:'jogar',estrategia:'equilibrar',apresentarResultado:true},()=>.4);
 const {posicoesAntes,tabela}=c.tecnico.resultadoLigaPendente.dados;
 assert.ok(posicoesAntes,'posições anteriores registradas');
 for(const l of tabelaAntes)assert.equal(posicoesAntes[l.nome],l.posicao);
 assert.equal(Object.keys(posicoesAntes).length,tabela.length);
});
