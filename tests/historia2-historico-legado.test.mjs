import test from 'node:test';
import assert from 'node:assert/strict';
import {projetarHistoricoH14,congelarLegadoH15,consultarLegadoH15} from '../src/jogador/historia2/historicoLegado.js';
const c=()=>({museuId:'carreira',nome:'Atleta',nac:'BRA',idade:35,ano:2049,picoOvr:90,aposentado:true,clubeNome:'B',totais:{jogos:42,gols:20,assist:6},legado:{pontos:500,nivel:{nome:'Estrela'}},legadoNarrativo:[{nome:'Líder',motivo:'Capitania'}],mundo:{jogadores:[{id:1}]},temporadas:[
 {ano:2047,clube:'A',jogos:20,gols:8,assist:2,ovrDepois:88,titulos:[{tipo:'liga',nome:'Liga'}],porCompeticao:[{nome:'Liga',jogos:20,gols:8,assist:2,origem:'distribuicao-simulada'}],bola:{pos:2,top:[{nome:'Rival',id:1},{nome:'Atleta',voce:true}]}},
 {ano:2048,clube:'B',jogos:22,gols:10,assist:4,ovrDepois:90,titulos:[{tipo:'copaMundo',nome:'Copa do Mundo'},{tipo:'bolaOuro',nome:'Bola de Ouro'}],bola:{pos:1,top:[{nome:'Atleta',voce:true}]}}
],lista:[{ano:2047,tipo:'liga',nome:'Liga',clube:'A'},{ano:2048,tipo:'copaMundo',nome:'Copa do Mundo',clube:'Brasil'},{ano:2048,tipo:'bolaOuro',nome:'Bola de Ouro',clube:'Individual'}]});
test('H14 preserva os dois escopos e não atribui dados ausentes',()=>{
 const a=c(),antes=JSON.stringify(a),h=projetarHistoricoH14(a);
 assert.equal(h.acumulado.gols,18);assert.equal(h.totaisLegados.gols,20);assert.equal(h.acumulado.defesas,null);
 assert.equal(h.temporadas[1].competicoes[0].origem,'distribuicao-simulada');assert.equal(h.temporadas[1].conciliacao.gols,true);assert.equal(h.temporadas[0].conciliacao.gols,null);
 assert.equal(JSON.stringify(a),antes);
});
test('H14 separa títulos coletivos, seleção e prêmio; mantém pódio gravado',()=>{
 const h=projetarHistoricoH14(c());
 assert.deepEqual(h.titulos.map(t=>t.escopo).sort(),['clube','individual','selecao']);
 assert.equal(h.titulos.find(t=>t.escopo==='selecao').clube,null);
 assert.deepEqual(h.titulosSemLista,[]);assert.deepEqual(h.listaSemTemporada,[]);
 assert.equal(h.premios[1].podio[0].id,'1');assert.equal(h.premios[1].podio[1].voce,true);
});
test('H14 detecta inconsistências sem duplicar temporadas, títulos ou inventar ranking',()=>{
 const a=c();a.temporadas.push({...a.temporadas[0]});a.temporadas[1].bola.pos=999;
 a.temporadas[0].porCompeticao[0].gols=7;a.lista.pop();a.lista.push({ano:2000,tipo:'liga',nome:'Outra'});
 const h=projetarHistoricoH14(a);assert.deepEqual(h.duplicados,[2047]);assert.equal(h.temporadas.length,2);assert.equal(h.titulos.length,3);
 assert.equal(h.temporadas[1].conciliacao.gols,false);assert.equal(h.titulosSemLista.length,1);assert.equal(h.listaSemTemporada.length,1);assert.equal(h.premios.length,1);
});
test('H15 snapshot somente por opt-in após aposentadoria, sem copiar o mundo',()=>{
 const a=c();assert.equal(congelarLegadoH15(a),a);
 for(const extra of [{aposentado:false},{tecnico:{}},{legadoH15:{versao:99}},{museuId:null}]){const x={...a,...extra};assert.equal(congelarLegadoH15(x,{optIn:true}),x);}
 const b=congelarLegadoH15(a,{optIn:true});assert.equal(b.mundo,a.mundo);assert.equal(b.temporadas,a.temporadas);assert.equal(a.legadoH15,undefined);
 assert.equal(b.legadoH15.mundo,undefined);assert.equal(congelarLegadoH15(b,{optIn:true}),b);assert.equal(b.legadoH15.acumulado.gols,18);
});
test('H15 preserva a carreira de jogador quando a fase técnico avança',()=>{
 const b=congelarLegadoH15(c(),{optIn:true}),r=JSON.parse(JSON.stringify(b));r.ano=2060;r.idade=46;r.tecnico={temporadas:[{ano:2059,titulos:99}]};r.totais.gols=1000;
 const l=consultarLegadoH15(r);assert.equal(l.origem,'encerramento registrado');assert.equal(l.ano,2049);assert.equal(l.idade,35);assert.equal(l.totaisLegados.gols,20);assert.equal(l.temporadas,2);
});
test('H15 leitura de carreira antiga sem gravar data de aposentadoria fictícia',()=>{
 const a=c();const l=consultarLegadoH15(a);assert.equal(l.origem,'histórico legado');assert.equal(l.ano,null);assert.equal(l.idade,null);assert.equal(a.legadoH15,undefined);assert.equal(consultarLegadoH15({...a,aposentado:false}),null);
});
