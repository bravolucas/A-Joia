import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO,ESTADUAIS} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {cartasDaCarreira,cartasTreinadorExpress} from '../src/jogador/express/cartas.js';
import {registrarAcervoExpress,lerAcervoExpress} from '../src/jogador/express/acervo.js';
import {gravarPersistente,lerPersistente} from '../src/simulacao/armazenamentoMundo.js';
import {SAVE_EXPRESS_ANUAL,SAVE_HISTORIA,SAVE_EXPRESS,SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
import {svgDaTaca,competicaoDoTitulo} from '../src/comum/tacas.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'})),anoInicio:2026};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
const memoria=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const outros=[SAVE_HISTORIA,SAVE_EXPRESS,SAVE_TREINADOR];
const nomes=['Palmeiras','Ponte Preta','Flamengo','Atlético-MG','Grêmio','Athletico-PR','Bahia','Ceará','Sport Recife','Goiás'];
function aposentado(codigo){
 const s=criarCarreiraExpress({codigo,nome:'Técnico Teste',nac:'BRA',posicao:'ATA',fluxoDireto:true},cat);
 // Save de atleta encerrado com título preexistente, sem recalcular o passado.
 return {...s,etapa:'fim',ano:2046,clube:'Palmeiras',perfil:{...s.perfil,idade:40,ovr:80,pico:85},temporadas:[{ano:2045,idade:39,clube:'Palmeiras',ligaNome:'Brasileirão',ovrAntes:81,ovrDepois:80,jogos:40,gols:12,assist:6,titulos:[{tipo:'estadual',nome:ESTADUAIS.SP}],premios:[],campanhas:[]}],totais:{jogos:40,gols:12,assist:6}};
}
function contratar(s,nome){
 // Janela controlada: garantir uma vaga real para o clube alvo, sem forçar resultados.
 const t=s.tecnicoExpress,m=structuredClone(t.mercadoTecnicosIA),p=m.postos[nome];
 if(p.tecnicoId&&m.tecnicos[p.tecnicoId])m.tecnicos[p.tecnicoId].clube=null;
 m.postos[nome]={tecnicoId:null,desde:s.ano,motivoVaga:'fim-contrato'};
 const janela={...s,tecnicoExpress:{...t,mercadoTecnicosIA:m,ofertas:[{clube:nome}]}};
 const escolhido=agir(janela,{tipo:'clube-tecnico',clube:nome});
 assert.equal(escolhido.tecnicoExpress.fase,'decisao');assert.equal(escolhido.tecnicoExpress.clube,nome);
 return escolhido;
}
const simular=s=>agir(s,{tipo:'simular-tecnico',plano:'equilibrio'});
test('100 temporadas de técnico Express: títulos, cartas, histórico, universo e save',()=>{
 let campeoes=0,vices=0,eliminados=0;
 for(const nome of nomes)for(let i=0;i<10;i++){
  const atleta=aposentado('tec-estadual-'+nome+'-'+i),antes=structuredClone(atleta),cartas=cartasDaCarreira(atleta);
  const iniciado=agir(atleta,{tipo:'iniciar-tecnico'});assert.deepEqual(atleta,antes);
  const escolhido=contratar(iniciado,nome),snapshot=JSON.stringify(escolhido),s=simular(escolhido),t=s.tecnicoExpress,a=t.temporadas[0];
  assert.equal(JSON.stringify(escolhido),snapshot);assert.deepEqual(s.temporadas,atleta.temporadas);assert.deepEqual(s.totais,atleta.totais);assert.deepEqual(s.perfil,atleta.perfil);assert.deepEqual(cartasDaCarreira(s),cartas);
  const estadual=ESTADUAIS[CLUBES.find(c=>c.nome===nome).estado],campanhas=a.campanhas.filter(x=>x.tipo==='estadual'),ganhos=a.titulos.filter(x=>x.tipo==='estadual');
  assert.equal(campanhas.length,1);const c=campanhas[0];assert.equal(c.nome,estadual);assert.notEqual(c.campeao,c.vice);assert.ok(c.jogos>0);
  const ganhou=c.campeao===nome;assert.equal(ganhos.length,Number(ganhou));assert.equal(c.resultado==='Campeão',ganhou);
  if(ganhou){campeoes++;assert.equal(ganhos[0].nome,estadual);assert.equal(competicaoDoTitulo(estadual).tipo,'estadual');assert.match(svgDaTaca('estadual',estadual),/<svg /);}
  else if(c.vice===nome){vices++;assert.equal(c.resultado,'Vice-campeão');}else eliminados++;
  const esperado=[{tipo:'estadual',nome:estadual,clube:c.campeao}];
  assert.deepEqual(a.campeoes.filter(x=>x.tipo==='estadual'),esperado);
  assert.deepEqual(t.universoCompacto.edicoes.at(-1).campeoes.filter(x=>x.tipo==='estadual'),esperado);
  assert.equal(cartasTreinadorExpress(s).filter(x=>x.trofeu===estadual&&x.tipoTrofeu==='estadual').length,Number(ganhou));
  assert.equal(a.jogos,a.vitorias+a.empates+a.derrotas);assert.equal(a.pontos,3*a.vitorias+a.empates);
  const storage=memoria();for(const k of outros)storage.setItem(k,'sentinela');
  assert.equal(gravarPersistente(SAVE_EXPRESS_ANUAL,s,storage).ok,true);const reaberto=lerPersistente(SAVE_EXPRESS_ANUAL,storage);
  assert.deepEqual(reaberto.tecnicoExpress,JSON.parse(JSON.stringify(t)));assert.deepEqual(reaberto.tecnicoExpress.temporadas,t.temporadas);assert.deepEqual(reaberto.temporadas,atleta.temporadas);assert.equal(simular(reaberto),reaberto);
  registrarAcervoExpress(reaberto,storage);registrarAcervoExpress(reaberto,storage);
  const acervo=lerAcervoExpress(storage).carreiras;assert.equal(acervo.length,1);assert.equal(acervo[0].titulos,1);assert.equal(acervo[0].tecnico.titulos,a.titulos.length);
  assert.deepEqual(acervo[0].tecnico.historico[0].campanhas,campanhas);for(const k of outros)assert.equal(storage.getItem(k),'sentinela');
 }
 assert.ok(campeoes&&vices&&eliminados);console.log(JSON.stringify({temporadas:100,campeoes,vices,eliminados}));
});
test('carreira técnica estrangeira, desemprego e seleção não recebem estaduais pessoais',()=>{
 const base=agir(aposentado('tec-estadual-outros'),{tipo:'iniciar-tecnico'});
 const s=simular(contratar(base,'Manchester City'));assert.ok(!s.tecnicoExpress.temporadas[0].campanhas.some(x=>x.tipo==='estadual'));
 const sem=agir(base,{tipo:'aguardar-tecnico'});assert.equal(sem.tecnicoExpress.temporadas.length,0);assert.ok(!sem.tecnicoExpress.universoCompacto.edicoes.at(-1).campeoes.some(x=>x.tipo==='estadual'));
 const t=base.tecnicoExpress,selecionado=agir({...base,tecnicoExpress:{...t,ofertasSelecao:[{nac:'BRA'}]}},{tipo:'selecao-tecnico',nac:'BRA'});
 const selecao=simular(selecionado);assert.equal(selecao.tecnicoExpress.temporadas[0].tipoEquipe,'selecao');assert.ok(!selecao.tecnicoExpress.temporadas[0].titulos.some(x=>x.tipo==='estadual'));
});
test('segunda temporada e retomada de save técnico antigo preservam o histórico anterior',()=>{
 const base=agir(aposentado('tec-estadual-legado'),{tipo:'iniciar-tecnico'}),s=simular(contratar(base,'Palmeiras'));
 const t=s.tecnicoExpress,a=t.temporadas[0],antigo={...a,campanhas:a.campanhas.filter(c=>c.tipo!=='estadual'),titulos:a.titulos.filter(c=>c.tipo!=='estadual'),campeoes:a.campeoes.filter(c=>c.tipo!=='estadual')};
 const legado={...s,tecnicoExpress:{...t,temporadas:[antigo]}},storage=memoria();assert.ok(gravarPersistente(SAVE_EXPRESS_ANUAL,legado,storage).ok);
 const retomado=lerPersistente(SAVE_EXPRESS_ANUAL,storage),novo=simular(contratar(retomado,'Flamengo'));
 assert.deepEqual(novo.tecnicoExpress.temporadas[0],antigo);assert.equal(novo.tecnicoExpress.temporadas[1].ano,antigo.ano+1);
 assert.equal(novo.tecnicoExpress.temporadas[1].campanhas.filter(c=>c.tipo==='estadual')[0].nome,ESTADUAIS.RJ);
 assert.deepEqual(novo.temporadas,legado.temporadas);
});
