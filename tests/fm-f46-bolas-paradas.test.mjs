import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarRotinaBolasParadasHistoria,configurarBolasParadasHistoria,preferenciasBolasParadasHistoria} from '../src/treinador/rotinasBolasParadasHistoria.js';
const t={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario'};
const elenco=Array.from({length:10},(_,i)=>({id:i+1,nome:'Atleta '+i,posicao:'MC',passe:90-i,finalizacao:60+i,defesa:50+i,fisico:65+i,drible:70+i}));
test('F4.6: rotinas não duplicam atletas por fase nem alteram dados',()=>{
 const lista=[...elenco,{...elenco[0]},{id:99,posicao:'GOL',passe:99},{id:98,posicao:'MC',suspenso:true,passe:99}];
 const antes=JSON.stringify(lista);
 for(const ofensiva of ['primeiro-pau','segundo-pau','curta'])for(const defensiva of ['zona','individual','mista']){
 const r=planejarRotinaBolasParadasHistoria(lista,{ofensiva,defensiva});
 for(const grupo of [[...r.cobrador,...r.alvos,...r.cobertura],[...r.marcadores,...r.rebote]]){assert.equal(new Set(grupo.map(p=>p.id)).size,grupo.length);assert.ok(grupo.every(p=>!['98','99'].includes(p.id)));}
 assert.equal(r.cobrador.length,1);assert.equal(r.marcadores.length,defensiva==='zona'?4:3);
 }
 assert.equal(JSON.stringify(lista),antes);
 assert.equal(planejarRotinaBolasParadasHistoria(lista,{ofensiva:'invalida'}),null);
});
test('F4.6: preferências serializáveis e restritas a clube e temporada',()=>{
 const c={tecnico:t},op={clube:'A',ano:2030,ofensiva:'curta',defensiva:'zona'};
 const n=configurarBolasParadasHistoria(c,op);
 assert.equal(preferenciasBolasParadasHistoria(JSON.parse(JSON.stringify(n)).tecnico).ofensiva,'curta');
 assert.equal(preferenciasBolasParadasHistoria({...n.tecnico,ano:2031}).ofensiva,'segundo-pau');
 assert.equal(c.tecnico.bolasParadasF46,undefined);
 for(const patch of [{modalidade:'express'},{partidaManualHistoria:{}},{resultadoLigaPendente:true},{clube:'B'}])assert.throws(()=>configurarBolasParadasHistoria({tecnico:{...t,...patch}},op));
 assert.throws(()=>configurarBolasParadasHistoria(c,{...op,defensiva:'invalida'}));
});

test('F4.6: reserva escolhas manuais e substitui indisponíveis sem alterar preferências',()=>{
 const manuais={alvos:['1'],cobertura:['2'],rebote:['10']};
 const plano=planejarRotinaBolasParadasHistoria(elenco,{manuais});
 assert.equal(plano.alvos[0].id,'1');assert.equal(plano.cobertura[0].id,'2');assert.equal(plano.rebote[0].id,'10');
 assert.equal(plano.cobrador[0].id,'3');
 const novo=planejarRotinaBolasParadasHistoria(elenco.map(p=>p.id===1?{...p,suspenso:true}:p),{manuais});
 assert.ok(novo.alvos.every(p=>p.id!=='1'));assert.equal(novo.alvos.length,2);assert.deepEqual(manuais.alvos,['1']);
 const op={clube:'A',ano:2030,ofensiva:'curta',defensiva:'mista',manuais};
 assert.deepEqual(preferenciasBolasParadasHistoria(configurarBolasParadasHistoria({tecnico:t},op).tecnico).manuais.alvos,['1']);
 assert.throws(()=>configurarBolasParadasHistoria({tecnico:t},{...op,manuais:{cobrador:['1'],alvos:['1']}}));
});

import {classificarChancesBolasParadasF46} from '../src/simulacao/eventosBolasParadasF46.js';
import {rotinaEmCampoF46} from '../src/treinador/rotinasBolasParadasHistoria.js';
test('F4.6: classificação determinística preserva placar, xG e número de chances',()=>{
 const estado={semente:'f46-teste',bolasParadasF46:{ofensiva:'curta',defensiva:'zona',manuais:{cobrador:['1']}},participantes:elenco.map(p=>({...p,vaga:p.posicao,inicio:1,fim:90}))};
 const resultado={pro:1,contra:1,resultado:'E',finalizacoes:Array.from({length:200},(_,i)=>({lado:i%2?'pro':'contra',minuto:35,xg:.16,desfecho:i<2?'gol':'fora'}))};
 const antes=JSON.stringify(resultado),r=classificarChancesBolasParadasF46(resultado,estado,35);
 assert.equal(r.pro,resultado.pro);assert.equal(r.contra,resultado.contra);assert.equal(r.finalizacoes.length,resultado.finalizacoes.length);
 assert.deepEqual(r.finalizacoes.map(f=>[f.lado,f.xg,f.desfecho]),resultado.finalizacoes.map(f=>[f.lado,f.xg,f.desfecho]));
 assert.ok(r.finalizacoes.some(f=>f.origemF46==='escanteio'));assert.ok(r.finalizacoes.some(f=>f.origemF46==='falta'));
 assert.deepEqual(r,classificarChancesBolasParadasF46(resultado,JSON.parse(JSON.stringify(estado)),35));
 assert.equal(JSON.stringify(resultado),antes);
 assert.equal(classificarChancesBolasParadasF46(resultado,{semente:'legado'},35),resultado);
 const ativo=rotinaEmCampoF46(estado,35,estado.bolasParadasF46);assert.equal(ativo.cobrador[0].id,'1');
 const fora={...estado,participantes:estado.participantes.map(p=>p.id===1?{...p,fim:34}:p)};
 assert.notEqual(rotinaEmCampoF46(fora,35,fora.bolasParadasF46).cobrador[0].id,'1');
});

import {criarEstadoDinamicoHistoria,simularDinamicaHistoria,PARAMETROS_DISCIPLINA_HISTORIA} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
test('F4.6: estado automático preserva configuração e registra chances sem divergência de placar',()=>{
 const pos=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','PD','PE','ATA'];
 const titulares=pos.map((vaga,i)=>({vaga,jogador:{id:String(i),nome:'Atleta '+i,posicao:vaga,ovr:80,passe:80,defesa:80,fisico:80,finalizacao:80,drible:80}}));
 const config={ofensiva:'curta',defensiva:'zona',manuais:{cobrador:['5']}};
 const contexto={semente:'f46-auto',escalacao:{clube:'A',titulares,cadastroConfirmadoHistoria:true},pro:'A',contra:'B',bolasParadasF46:config};
 const e=criarEstadoDinamicoHistoria(contexto);
 assert.deepEqual(e.bolasParadasF46,config);assert.notEqual(e.bolasParadasF46,config);
 const disciplina={...PARAMETROS_DISCIPLINA_HISTORIA,amareloPorMinuto:0,vermelhoPorMinuto:0,lesaoPorMinuto:0};
 const a=simularDinamicaHistoria({pro:5,contra:5},geradorTecnico('f46-auto-teste'),contexto,{disciplina});
 const b=simularDinamicaHistoria({pro:5,contra:5},geradorTecnico('f46-auto-teste'),JSON.parse(JSON.stringify(contexto)),{disciplina});
 assert.deepEqual(a,b);assert.deepEqual(a.dinamicaHistoria.bolasParadasF46,config);
 for(const lado of ['pro','contra'])assert.equal(a[lado],a.finalizacoes.filter(f=>f.lado===lado&&f.desfecho==='gol').length);
 assert.ok(a.finalizacoes.some(f=>f.origemF46==='escanteio'||f.origemF46==='falta'));
});

import {atributosBolasParadasF46} from '../src/treinador/atributosBolasParadasF46.js';
import {perfilAtletaHistoria,codificarAtributosHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
test('F4.6: perfil canônico alimenta a folha compacta sem alterar o atleta',()=>{
 const p={id:'can-1',nome:'Atleta',posicao:'MC',ovr:75,potencial:83};
 const perfil=perfilAtletaHistoria(p).atributos,antes=JSON.stringify(p);
 const atributos=atributosBolasParadasF46(p);
 assert.deepEqual(atributos,{passe:perfil.passe,drible:perfil.drible,finalizacao:perfil.finalizacao,fisico:perfil.forca,defesa:perfil.marcacao});
 assert.equal(JSON.stringify(p),antes);
 const codificado={...p,atributosHistoria:codificarAtributosHistoria(perfil)};
 assert.deepEqual(atributosBolasParadasF46(codificado),atributos);
 const folha={id:p.id,nome:p.nome,posicao:p.posicao,ovr:p.ovr,atributosF46:atributos};
 assert.deepEqual(atributosBolasParadasF46(JSON.parse(JSON.stringify(folha))),atributos);
 assert.deepEqual(atributosBolasParadasF46({id:'sem-dados',posicao:'MC'}),{});
 assert.equal(atributosBolasParadasF46({...p,passe:99}).passe,99);
 assert.ok(JSON.stringify(atributos).length<100);
});

import {estatisticasBolasParadasF46} from '../src/simulacao/eventosBolasParadasF46.js';
test('F4.6: leitura legada e estatísticas por origem sem dupla contagem',()=>{
 assert.deepEqual(preferenciasBolasParadasHistoria(undefined),{ofensiva:'segundo-pau',defensiva:'mista'});
 assert.deepEqual(preferenciasBolasParadasHistoria({}),preferenciasBolasParadasHistoria(undefined));
 const jogo={casa:'A',fora:'B',finalizacoes:[{time:'A',origemF46:'escanteio',xg:.2,desfecho:'gol'},{time:'A',origemF46:'falta',xg:.1,desfecho:'fora'},{time:'B',origemF46:'escanteio',xg:.15,desfecho:'defesa'},{time:'A',xg:.3,desfecho:'gol'}]};
 const antes=JSON.stringify(jogo),r=estatisticasBolasParadasF46(jogo);
 assert.deepEqual(r[0].escanteios,{finalizacoes:1,gols:1,xg:.2});assert.deepEqual(r[0].faltas,{finalizacoes:1,gols:0,xg:.1});assert.deepEqual(r[1].escanteios,{finalizacoes:1,gols:0,xg:.15});assert.equal(r[1].faltas.finalizacoes,0);
 assert.equal(estatisticasBolasParadasF46({finalizacoes:[]}),null);assert.equal(JSON.stringify(jogo),antes);
});
