import test from 'node:test';
import assert from 'node:assert/strict';
import {simularCarreiraAutomatica,ovrDe,criarJogador,jogarTemporada,PAPEIS_CONTRATO,negociarJanelaH8,decidirJanelaH8,chancePedidoJanelaH8} from '../src/jogador/rapido.js';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {iniciarCicloH} from '../src/jogador/historia2/cicloTemporada.js';
import {prepararEscalacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarEvolucaoH4} from '../src/jogador/historia2/evolucaoEfetiva.js';
import {iniciarSaudeH7} from '../src/jogador/historia2/saudeLiga.js';
import {DATA_JANELA_H8,janelaH8Ativa,eventoJanelaH8,modoTransferenciaH8,preContratoH8,chanceNegociacaoH8,chancePedidoH8,bonusEmpresarioH8} from '../src/jogador/historia2/janelaH8.js';

const FLAGS={versao:1,ativo:true,registros:[],motorLiga:1,motorEvolucao:1,motorSaude:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorNotas:1,motorPosicional:1,motorCopasAutomaticas:1,motorPlayoffs:1,motorProrrogacao:1,motorMercado:1};
const prepararCard=(a,k)=>iniciarSaudeH7(a,iniciarEvolucaoH4(a,prepararEscalacaoH(a,iniciarCicloH(a,iniciarLivroH6(a,k,{optIn:true})),ovrDe(a))));
const ordemPapel=id=>PAPEIS_CONTRATO.findIndex(p=>p.id===id);

test('H8 regras puras: elegibilidade, datas, modo, pré-contrato e chance',()=>{
 const c={ano:2026,historia2:{...FLAGS}};
 assert.equal(janelaH8Ativa(c),true);
 assert.equal(janelaH8Ativa({...c,historia2:{...FLAGS,motorMercado:0}}),false,'sem a flag não abre');
 assert.equal(janelaH8Ativa({...c,tecnico:{}}),false);
 assert.equal(janelaH8Ativa({...c,emprestimo:{destino:'X'}}),false);
 assert.deepEqual([DATA_JANELA_H8.europa,DATA_JANELA_H8.outras],[1,7]);
 assert.equal(eventoJanelaH8(true).data,1);assert.equal(eventoJanelaH8(false).tipo,'janelaH8');
 assert.equal(modoTransferenciaH8({dataJanela:7,destinoEuropa:false}),'imediata');
 assert.equal(modoTransferenciaH8({dataJanela:7,destinoEuropa:true}),'fim-temporada','Brasil→Europa em julho só no fim');
 assert.equal(modoTransferenciaH8({dataJanela:1,destinoEuropa:true}),'imediata');
 assert.equal(modoTransferenciaH8({dataJanela:7,destinoEuropa:false,destinoNoCalendario:false}),'fim-temporada');
 assert.equal(preContratoH8({contrato:{restantes:1}}),true);assert.equal(preContratoH8({contrato:{restantes:2}}),false);
 for(const x of [{forcaDestino:90,forcaAtual:50,ovr:40},{forcaDestino:40,forcaAtual:90,ovr:99}]){const p=chanceNegociacaoH8(x);assert.ok(p>=20&&p<=80);}
});

test('H8 flag desligada: nenhuma janela na agenda (e ligada: janela presente)',{timeout:300000},()=>{
 for(const mercado of [0,1]){
 const c=criarJogador({nome:'Sem janela',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'H8-OFF',simulacaoLiga:'jogo-a-jogo',ritmo:'normal'});
 c.museuId='h8-off';c.clubeNome='Flamengo';c.primeiroClube=c.clubeNome;c.flags.baseEscolhida=true;
 c.historia2={...FLAGS,motorMercado:mercado};
 const {card}=jogarTemporada(c,{copasInterativas:true,prepararCard});
 const tem=JSON.stringify(card.calendarioCopas||{}).includes('"janelaH8"');
 assert.equal(tem,mercado===1,mercado?'com a flag a janela entra na agenda':'sem a flag não há janela');
 }
});

function carreira(codigo,politica,maxTemp=3){
 const janelas=[],fechadas=[];let ultimo=null;
 try{
  simularCarreiraAutomatica({nome:'Janela '+codigo,nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',ritmo:'normal',codigo,pe:'destro',numero:9,simulacaoLiga:'jogo-a-jogo'},undefined,undefined,{
   motorAtivo:FLAGS,prepararCard,
   janelaH8:(a,k)=>{janelas.push({ano:k.ano,clube:k.clube,ofertas:structuredClone(k.janelaH8.ofertas)});return politica(a,k);},
   aoFechar:x=>{ultimo=x;fechadas.push(x.temporadas.at(-1));if(x.temporadas.length>=maxTemp)throw Object.assign(Error('parar'),{parar:true});}
  });
 }catch(e){if(!e.parar)throw e;}
 return {janelas,fechadas,ultimo};
}

test('H8 troca imediata: muda no meio do ano, estatísticas conciliadas por clube e papel prometido no contrato',{timeout:600000},()=>{
 let pedido=null;
 const r=carreira('H8-T1',(a,k)=>{
  const o=k.janelaH8.ofertas.find(x=>x.modo==='imediata');
  if(!o)return {acao:'recusar'};
  assert.ok(PAPEIS_CONTRATO.some(p=>p.id===o.papel),'proposta traz papel prometido');
  assert.ok(ordemPapel(o.papelMaximo)>=ordemPapel(o.papel));
  pedido={clube:o.clube,papel:o.papel,max:o.papelMaximo};
  return {acao:'aceitar',clube:o.clube};
 },2);
 const t=r.fechadas.find(x=>x.transferenciaH8);
 assert.ok(t,'houve transferência no meio da temporada');
 assert.equal(t.transferenciaH8.para,pedido.clube);
 assert.equal(t.trechosH8?.length,1);
 assert.notEqual(t.trechosH8[0].clube,t.clube);
 assert.equal(t.conciliacaoEstatisticasH6?.aplicavel,true);
 assert.deepEqual(t.conciliacaoEstatisticasH6?.problemas||[],[]);
 const clubes=new Set((t.porCompeticao||[]).map(l=>l.clube));
 assert.ok(clubes.has(t.trechosH8[0].clube)&&clubes.has(t.clube),'linhas separadas por clube');
 const tr=r.ultimo.transferencias.find(x=>x.para===pedido.clube&&x.ano===t.ano);
 assert.ok(tr,'transferência registrada');
 const k=r.ultimo.contrato;
 if(k?.clube===pedido.clube)assert.equal(k.papel,pedido.papel,'papel prometido vai para o contrato');
});

test('H8 acordo para o fim da temporada é cumprido no fechamento',{timeout:600000},()=>{
 let alvo=null;
 const r=carreira('H8-T1',(a,k)=>{
  const o=k.janelaH8.ofertas.find(x=>x.modo!=='imediata');
  if(!o||alvo)return {acao:'recusar'};
  alvo={clube:o.clube,ano:k.ano,papel:o.papel};return {acao:'aceitar',clube:o.clube};
 },3);
 assert.ok(alvo,'houve proposta com mudança no fim do ano');
 // O fechamento já registra a transferência no ano seguinte (o atleta começa nele no clube novo).
 const t=r.ultimo.transferencias.find(x=>x.para===alvo.clube&&x.ano===alvo.ano+1);
 assert.ok(t,'acordo virou transferência no fechamento');
 assert.ok(r.ultimo.contrato?.clube!==alvo.clube||r.ultimo.contrato.papel===alvo.papel||r.ultimo.ano>alvo.ano+1,'papel acordado vai para o contrato');
 const prox=r.fechadas.find(x=>x.ano===alvo.ano+1);
 if(prox)assert.equal(prox.clube,alvo.clube);
});

test('H8 perfis de empresário mexem na chance; cobrir é mais difícil; limites 15..85',()=>{
 const base={forcaDestino:70,forcaAtual:70,ovr:70};
 assert.ok(chancePedidoH8({...base,empresario:'agressivo',pedido:'salario'})>chancePedidoH8({...base,empresario:'iniciante',pedido:'salario'}));
 assert.ok(chancePedidoH8({...base,empresario:'cauteloso',pedido:'cobrir'})<chancePedidoH8({...base,empresario:'cauteloso',pedido:'salario'}));
 assert.equal(bonusEmpresarioH8('desconhecido'),0);
 for(const pedido of ['salario','cobrir'])for(const empresario of ['agressivo','iniciante']){
  const p=chancePedidoH8({forcaDestino:99,forcaAtual:10,ovr:10,empresario,pedido});assert.ok(p>=15&&p<=85);
 }
});

function naJanela(){
 let estado=null;
 try{simularCarreiraAutomatica({nome:'Mesa H8',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',ritmo:'normal',codigo:'H8-T1',pe:'destro',numero:9,simulacaoLiga:'jogo-a-jogo'},undefined,undefined,{
  motorAtivo:FLAGS,prepararCard,janelaH8:(a,k)=>{throw Object.assign(Error('janela'),{estado:{c:a,card:k}});}});}
 catch(e){if(!e.estado)throw e;estado=e.estado;}
 assert.ok(estado,'chegou a uma janela');return estado;
}
test('H8 mesa de negociação: multa, cobrir a rival e cláusula levada ao contrato',{timeout:300000},()=>{
 const {c,card}=naJanela();
 const [a,b]=card.janelaH8.ofertas;assert.ok(a&&b,'duas propostas');
 assert.ok(a.multa>0,'proposta mostra multa rescisória');
 // Sem rival melhor não há o que cobrir.
 const iguais={...card,janelaH8:{...card.janelaH8,ofertas:card.janelaH8.ofertas.map(o=>({...o,salario:100}))}};
 assert.throws(()=>negociarJanelaH8(c,iguais,a.clube,'cobrir'),/rival/);
 // Com rival melhor: ou iguala (+2%) e herda as luvas, ou retira.
 const comRival={...card,janelaH8:{...card.janelaH8,ofertas:card.janelaH8.ofertas.map(o=>o.clube===b.clube?{...o,salario:a.salario*2,luvas:50}:o)}};
 const p=chancePedidoJanelaH8(c,comRival,a,'cobrir');assert.ok(p>=15&&p<=85);
 const r=negociarJanelaH8(c,comRival,a.clube,'cobrir').janelaH8.ofertas.find(o=>o.clube===a.clube);
 if(r.situacao==='aberta'){assert.equal(r.salario,Math.round(a.salario*2*1.02));assert.equal(r.cobriu,b.clube);assert.ok(r.luvas>=50);}
 else assert.equal(r.situacao,'retirada');
 assert.equal(r.negociada,'cobrir');
 // Papel: sobe um nível (até o máximo do clube) ou o clube retira.
 if(ordemPapel(a.papelMaximo)>ordemPapel(a.papel)){
  const op=negociarJanelaH8(c,card,a.clube,'papel').janelaH8.ofertas.find(o=>o.clube===a.clube);
  assert.ok(op.situacao==='retirada'||ordemPapel(op.papel)===ordemPapel(a.papel)+1);
 }else assert.throws(()=>negociarJanelaH8(c,card,a.clube,'papel'),/papel acima/);
 // Multa: ou cai 35%, ou o clube retira; uma vez negociada não aceita outro pedido.
 const m=negociarJanelaH8(c,card,a.clube,'multa');const om=m.janelaH8.ofertas.find(o=>o.clube===a.clube);
 assert.ok(om.situacao==='retirada'||om.multa===Math.round(a.multa*0.65));
 if(om.situacao==='aberta'){
  assert.throws(()=>negociarJanelaH8(c,m,a.clube,'salario'),/já foi negociada/);
  const {c:depois}=decidirJanelaH8(c,m,{acao:'aceitar',clube:a.clube});
  const multa=om.modo==='imediata'?depois.contrato.multa:depois.transferenciaAcordadaH8.multa;
  assert.equal(multa,om.multa,'multa negociada vai para o contrato ou para o acordo');
 }
});

test('H8+H11 ídolo: recusar rende torcida, sair custa torcida',{timeout:300000},()=>{
 const {c,card}=naJanela();
 const idolo={...c,torcida:{...c.torcida,[card.clube]:95},jornada:{...c.jornada,capitao:{clube:card.clube,desde:c.ano-3}},
  temporadas:[...c.temporadas,...Array(5).fill(null).map((_,i)=>({ano:c.ano-6+i,clube:card.clube,jogos:30,gols:8,titulos:[{tipo:'liga'}]}))]};
 const antes=idolo.torcida[card.clube];
 const r=decidirJanelaH8(idolo,card,{acao:'recusar'});
 assert.ok(r.c.torcida[card.clube]>antes,'ficou por amor à camisa');
 assert.equal(idolo.torcida[card.clube],antes,'não altera o objeto original');
 const o=card.janelaH8.ofertas[0];
 const s=decidirJanelaH8(idolo,card,{acao:'aceitar',clube:o.clube});
 assert.ok(s.c.torcida[card.clube]<antes,'saída magoa a torcida');
 const comum=decidirJanelaH8(c,card,{acao:'recusar'});
 assert.equal(comum.c.torcida[card.clube],c.torcida[card.clube],'sem identificação, nada muda');
});
