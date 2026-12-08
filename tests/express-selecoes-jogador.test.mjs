import test from 'node:test';
import assert from 'node:assert/strict';
import {selecaoComplementarExpress} from '../src/jogador/express/selecoesJogadorExpress.js';
import {painelCarreiraExpress} from '../src/jogador/express/painelCarreira.js';
import {NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
const catalogo=NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}));
test('Calendário internacional Express: determinismo, copas e amistosos sem duplicação do Mundial',()=>{
 let convocados=0,amistosos=0,copas=0,titulos=0;
 for(const nac of ['BRA','ENG','JAP','MAR','EUA','NZL']){
  const selecao=catalogo.find(n=>n.nac===nac);if(!selecao)continue;
  for(let ano=2026;ano<2034;ano++)for(let i=0;i<25;i++){
   const perfil={codigo:'int-'+i,nac,idade:25,ovr:95,potencial:98};
   const args={ano,perfil,selecao,catalogo,ultima:{nota:8,jogos:45},semente:nac+'|'+ano+'|'+i};
   const r=selecaoComplementarExpress(args);assert.deepEqual(r,selecaoComplementarExpress(args));
   assert.equal(selecaoComplementarExpress({...args,mundial:{convocado:true}}),null);
   if(r?.convocado){convocados++;assert.ok(r.usuario.jogos>0);assert.ok(r.usuario.cleanSheets<=r.usuario.jogos);if(r.nome==='Amistosos internacionais'){amistosos++;assert.equal(r.titulo,false);}else copas++;if(r.titulo){titulos++;assert.equal(r.campeao,selecao.nome);}}
  }
 }
 assert.ok(convocados>100&&amistosos>0&&copas>0&&titulos>0);
});
test('Histórico internacional aceita múltiplas competições por ano e não conta gols da equipe',()=>{
 const card={ano:2030,jogos:47,gols:12,assist:8,selecoes:[{nome:'Copa América',convocado:true,usuario:{jogos:6,golsPro:14}},{nome:'Amistosos internacionais',convocado:true}],porCompeticao:[{nome:'Liga',jogos:40,gols:8,assist:5},{nome:'Copa América',jogos:4,gols:3,assist:2},{nome:'Amistosos internacionais',jogos:3,gols:1,assist:1}],titulos:[{tipo:'selecao',nome:'Copa América'}]};
 const r=painelCarreiraExpress([card]);assert.equal(r.convocacoes,2);assert.equal(r.internacionais.length,2);assert.equal(r.clubes.jogos,40);assert.equal(r.selecao.jogos,7);assert.equal(r.selecao.gols,4);assert.equal(r.internacionais[0].titulos.length,1);assert.equal(r.internacionais[1].titulos.length,0);
});
