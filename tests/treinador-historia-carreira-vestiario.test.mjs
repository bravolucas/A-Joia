import test from 'node:test';
import assert from 'node:assert/strict';
import {pactoDiretoriaHistoria,fixarPactoDiretoriaHistoria,meritoEsportivoHistoria,avaliarDiretoriaTemporada,reavaliarDiretoriaTecnico} from '../src/treinador/exigenciasTecnico.js';
import {objetivoTecnico,painelEstabilidadeTecnico} from '../src/treinador/tecnico.js';
const base={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'Londrina',liga:'serieB',ano:2030,diretoria:60,torcida:55,temporadas:[]};
const meta={id:'titulo',nome:'Disputar o título',posicao:2};
test('pacto preserva meta e política da abertura; identidade por clube, liga e edição',()=>{
 const t=fixarPactoDiretoriaHistoria(base,meta),p=pactoDiretoriaHistoria(t);
 assert.deepEqual(p.objetivo,meta);assert.equal(p.ano,2030);
 assert.equal(base.pactoDiretoriaHistoria,undefined);
 assert.equal(fixarPactoDiretoriaHistoria(t,{...meta,posicao:1}),t);
 assert.deepEqual(objetivoTecnico(t),meta);
 assert.deepEqual(painelEstabilidadeTecnico(t).pacto,p);
 for(const alterado of [{ano:2031},{clube:'Guingamp'},{liga:'brasileirao'},{modalidade:'express'},{tipoEquipe:'selecao'},{motorTecnicoVersao:1}])
  assert.equal(pactoDiretoriaHistoria({...t,...alterado}),null);
 const salvo=JSON.parse(JSON.stringify(t));assert.deepEqual(pactoDiretoriaHistoria(salvo),p);
 assert.equal(fixarPactoDiretoriaHistoria({...base,modalidade:'express'},meta).pactoDiretoriaHistoria,undefined);
});
test('avaliação pendente conserva política e confiança originais após acesso, sem aplicar duas vezes',()=>{
 const t=fixarPactoDiretoriaHistoria(base,meta);
 const a={ano:2030,clube:'Londrina',liga:'serieB',posicao:1,objetivoPosicao:2,cumpriuObjetivo:true,campeao:true,acesso:{de:'serieB',para:'brasileirao'},titulosConquistados:['Série B']};
 const pend=avaliarDiretoriaTemporada(t,a,{pendente:true});
 assert.deepEqual(pend.politica,pactoDiretoriaHistoria(t).politica);
 const c={tecnico:{...t,ano:2031,liga:'brasileirao',ligasMundo:{Londrina:'brasileirao'},diretoria:1,torcida:1,temporadas:[{...a,avaliacaoDiretoria:pend}]}};
 const r=reavaliarDiretoriaTecnico(c),avaliacao=r.tecnico.temporadas[0].avaliacaoDiretoria;
 assert.equal(avaliacao.pendente,false);assert.deepEqual(avaliacao.politica,pend.politica);
 assert.equal(avaliacao.base.diretoria,60);assert.equal(avaliacao.base.torcida,55);
 assert.equal(reavaliarDiretoriaTecnico(r),r);
 assert.equal(c.tecnico.temporadas[0].avaliacaoDiretoria.pendente,true);
});
test('mérito esportivo não confunde posição, acesso, título e decisão pendente',()=>{
 const a={ano:2030,clube:'Londrina',liga:'serieB',objetivoPosicao:6,posicao:1,campeao:true,acesso:{para:'brasileirao'}};
 assert.deepEqual(meritoEsportivoHistoria(a),{meta:6,posicao:1,saldo:5,status:'superou',acesso:true,campeao:true,avaliacaoPendente:false});
 assert.equal(meritoEsportivoHistoria({...a,posicao:6,campeao:false,acesso:null}).status,'cumpriu');
 assert.equal(meritoEsportivoHistoria({...a,posicao:8}).status,'abaixo');
 assert.equal(meritoEsportivoHistoria({...a,posicao:19,rebaixado:true}).status,'rebaixado');
 assert.equal(meritoEsportivoHistoria({...a,avaliacaoDiretoria:{pendente:true}}).avaliacaoPendente,true);
 for(const x of [{...a,interrompida:true},{...a,tipoEquipe:'selecao'},{...a,objetivoPosicao:undefined},{...a,posicao:0}])assert.equal(meritoEsportivoHistoria(x),null);
});
