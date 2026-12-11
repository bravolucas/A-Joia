import test from 'node:test';
import assert from 'node:assert/strict';
import {pendenciasPortalF10} from '../src/treinador/portalCarreiraF10.js';
const jogos=(n,minutos)=>Array.from({length:n},()=>({minutos,duracao:90}));
const carreira=({folha=5,teto=15,acordos=[]}={})=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',diretoria:60,torcida:50,
  gestao:{clube:'A',ano:2030,saldo:100,tetoSalarial:teto,folhaJogadoresHistoria:folha,elenco:[],comissao:[]},
  convivenciaHistoria:{versao:1,clube:'A',ano:2030,acordos,partidas:[]}};
 return {tecnico:t,mundo:{jogadores:[],financasClubesV2:{A:{divida:0,ultimoAno:2029,historico:[{ano:2029,receitaTV:120,bilheteria:60,patrocinio:60,operacao:24,divida:0}]}}}};
};
test('F10.1: agrupa pedidos de saída e insatisfação em um item do vestiário',()=>{
 const c=carreira({acordos:[{id:'1',papel:'titular',jogos:jogos(8,0)},{id:'2',papel:'titular',jogos:jogos(5,30)},{id:'3',papel:'reserva',jogos:jogos(5,90)}]});
 const antes=JSON.stringify(c),itens=pendenciasPortalF10(c.tecnico,c);
 const v=itens.find(x=>x.id==='vestiario');
 assert.equal(v.titulo,'1 pedido(s) de saída · 1 atleta(s) insatisfeito(s)');assert.equal(v.area,'elenco');
 assert.equal(itens.filter(x=>x.id==='vestiario').length,1);assert.equal(JSON.stringify(c),antes);
});
test('F10.1: alerta financeiro da F9 aparece uma vez, só com a carreira completa',()=>{
 const c=carreira({folha:50});
 const sem=pendenciasPortalF10(c.tecnico);assert.equal(sem.some(x=>x.id==='financas'),false);
 const f=pendenciasPortalF10(c.tecnico,c).find(x=>x.id==='financas');
 assert.match(f.titulo,/folha acima do teto/);assert.match(f.titulo,/caixa negativo em 4 mês/);assert.equal(f.area,'transferencias');
 assert.equal(pendenciasPortalF10(carreira().tecnico,carreira()).some(x=>['financas','vestiario'].includes(x.id)),false);
});
test('F10.1: carreira de outro objeto ou seleção não mistura diagnósticos',()=>{
 const c=carreira({folha:50});
 assert.equal(pendenciasPortalF10(c.tecnico,{...c,tecnico:{...c.tecnico}}).some(x=>x.id==='financas'),false);
 assert.deepEqual(pendenciasPortalF10({...c.tecnico,tipoEquipe:'selecao'},c).filter(x=>['financas','vestiario'].includes(x.id)),[]);
});
test('F10.1/F2.6: aposentadorias garantidas viram um item do elenco',()=>{
 const c=carreira();
 c.tecnico.gestao.elenco=[{mundoId:9}];c.mundo.jogadores=[{id:9,nome:'Veterano',posicao:'ATA',idade:41,ovr:60,clubeNome:'A'}];
 const it=pendenciasPortalF10(c.tecnico,c).find(x=>x.id==='aposentadorias');
 assert.equal(it.titulo,'1 atleta(s) encerram a carreira ao fim da temporada');assert.equal(it.area,'elenco');
});
test('F10.1/F9.4: cargo sob pressão vira pendência só pelo diagnóstico, sem alterar a carreira',()=>{
 const c=carreira();c.tecnico.diretoria=40;
 const antes=JSON.stringify(c),it=pendenciasPortalF10(c.tecnico,c).find(x=>x.id==='diretoria');
 assert.equal(it.titulo,'Diretoria: cargo sob pressão');assert.equal(it.prioridade,2);assert.equal(JSON.stringify(c),antes);
 assert.equal(pendenciasPortalF10(carreira().tecnico,carreira()).some(x=>x.id==='diretoria'),false);
});
