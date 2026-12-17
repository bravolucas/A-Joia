import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,CLUBES_CONVITES_TECNICO} from '../src/treinador/tecnico.js';
import {CLUBES} from '../src/dados/data.js';
import {recuperarExClubeAntesDaTemporadaF8} from '../src/treinador/recuperacaoTransicaoF8.js';
test('F8 integra recuperação à pré-temporada após uma edição real, sem repetir o ano',()=>{
 const base=criarJogador({nome:'Auditoria de transição',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'AUDIT-F8-TRANSICAO'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);
 c=simularAnoCompletoTecnico(prepararElencoTecnico(c));
 const t=c.tecnico,m=c.mundo,ultima=t.temporadas.at(-1),antigo=ultima.clube,ano=t.ano,arquivo=t.universo||c.universo;
 assert.equal(t.fase,'resultado');assert.equal(ultima.ano,ano-1);assert.ok(arquivo.anos.includes(ano-1));
 const fin=m.financasClubesV2[antigo];assert.equal(fin.ultimoAno,ano-1);
 const destino=CLUBES_CONVITES_TECNICO.find(x=>x.nome!==antigo&&x.liga===t.liga)||CLUBES_CONVITES_TECNICO.find(x=>x.nome!==antigo);
 assert.ok(destino);
 // Fixture controlada: representa o estado após a troca de emprego e uma
 // crise de vínculos. Não é medição de incidência natural, nem testa a oferta.
 // Mantém IDs e histórico reais; libera profissionais em vez de criar atletas.
 const ativos=m.jogadores.filter(p=>!p.aposentado&&p.clubeNome===antigo);
 assert.ok(ativos.length>2);
 const manter=new Set(ativos.slice(0,2).map(p=>String(p.id)));
 const jogadores=m.jogadores.map(p=>p.aposentado||p.clubeNome!==antigo||manter.has(String(p.id))?p:{...p,clubeNome:null,contrato:0,emprestimo:undefined});
 const f={...fin,tetoSalarial:Math.max(fin.tetoSalarial,10000)};
 const fixture={...c,mundo:{...m,jogadores,financasClubesV2:{...m.financasClubesV2,[antigo]:f}},tecnico:{...t,clube:destino.nome,liga:destino.liga,pais:destino.pais,tipoEquipe:'clube',selecao:null,demitido:false,desempregado:false,propostas:[],copasEmJogo:null,finaisPendentes:[]}};
 const previstos=recuperarExClubeAntesDaTemporadaF8(fixture,CLUBES);
 assert.notEqual(previstos,fixture,'fixture não produziu reposição');
 const antes=JSON.stringify(fixture);
 const seguinte=proximaTemporadaTecnico(fixture);
 const elenco=x=>x.mundo.jogadores.filter(p=>p.clubeNome===antigo&&!p.aposentado).map(p=>String(p.id)).sort();
 assert.deepEqual(elenco(seguinte),elenco(previstos));
 assert.ok(elenco(seguinte).length>2&&elenco(seguinte).length<=11);
 assert.equal(seguinte.tecnico.fase,'pretemporada');
 assert.equal(seguinte.tecnico.clube,destino.nome);
 assert.equal(seguinte.tecnico.ano,ano);assert.equal(seguinte.mundo.temporada,m.temporada);
 assert.deepEqual((seguinte.tecnico.universo||seguinte.universo).anos,arquivo.anos);
 assert.deepEqual(seguinte.mundo.financasClubesV2[antigo].historico,fin.historico);
 assert.equal(JSON.stringify(fixture),antes);
 console.log(JSON.stringify({antigo,destino:destino.nome,ano,antes:2,depois:elenco(seguinte).length,folha:seguinte.mundo.financasClubesV2[antigo].folhaMensal,teto:f.tetoSalarial,fixtureControlada:true}));
});
