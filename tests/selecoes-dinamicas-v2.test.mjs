import test from 'node:test';
import assert from 'node:assert/strict';
import {convocarSelecaoV2,atualizarSelecoesDinamicasV2,catalogoSelecoesV2} from '../src/treinador/selecoesDinamicasV2.js';
const catalogo=[{nome:'Brasil',nac:'BRA',elenco:80},{nome:'Argentina',nac:'ARG',elenco:80}];
const base=['GOL','ZAG','LD','LE','MC','VOL','MEI','PD','PE','ATA'];
const atletas=(ovr)=>Array.from({length:40},(_,i)=>({id:i,nac:'BRA',nome:'Atleta '+i,posicao:base[i%10],ovr,idade:25,clubeNome:'Clube',jogos:30}));
test('convoca até 26 atletas reais, sem duplicação e exclui indisponíveis',()=>{
 const p=atletas(85);p[0].aposentado=true;p[1].nac='ARG';p[2].suspenso=true;
 const r=convocarSelecaoV2(p,'BRA');assert.equal(r.length,26);assert.equal(new Set(r.map(x=>x.id)).size,26);assert.equal(r.filter(x=>x.posicao==='GOL').length,3);assert.ok(r.every(x=>x.nac==='BRA'&&x.id>2));
});
test('geração melhor fortalece seleção, países sem dados mantêm referência',()=>{
 const a=atualizarSelecoesDinamicasV2({jogadores:atletas(65),catalogo,ano:2030}),b=atualizarSelecoesDinamicasV2({jogadores:atletas(90),catalogo,ano:2031,anterior:a});
 assert.ok(b.selecoes.BRA.forca>a.selecoes.BRA.forca);assert.equal(b.selecoes.ARG.forca,80);assert.equal(b.selecoes.ARG.convocados.length,0);assert.equal(b.ranking[0].nac,'BRA');assert.equal(b.historico.length,2);
 assert.equal(catalogoSelecoesV2(catalogo,b)[0].elenco,b.selecoes.BRA.forca);
});
test('mesmo ano não duplica ranking e preserva snapshots anteriores',()=>{
 let r=atualizarSelecoesDinamicasV2({jogadores:atletas(80),catalogo,ano:2030});const a=JSON.stringify(r);const n=atualizarSelecoesDinamicasV2({jogadores:atletas(80),catalogo,ano:2030,anterior:r});assert.deepEqual(n,r);assert.equal(JSON.stringify(r),a);
});
