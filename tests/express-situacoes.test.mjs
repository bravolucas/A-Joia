import test from 'node:test';
import assert from 'node:assert/strict';
import {situacaoExpress,resolverSituacaoExpress} from '../src/jogador/express/situacoes.js';
import {simularAtletaExpress} from '../src/jogador/express/atleta.js';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const estado={etapa:'decisao',ano:2030,perfil:{codigo:'contexto-1',idade:22},temporadas:[]};
test('situações determinísticas, sem repetição das duas últimas',()=>{
 const s=situacaoExpress(estado);
 assert.deepEqual(s,situacaoExpress(JSON.parse(JSON.stringify(estado))));
 const prox={...estado,ano:2031,temporadas:[{situacao:{id:s.id}}]};
 assert.notEqual(situacaoExpress(prox).id,s.id);
 assert.equal(resolverSituacaoExpress(estado,'invalida'),null);
 assert.equal(situacaoExpress({...estado,etapa:'mercado'}),null);
});
test('efeitos controlados na moral e minutagem',()=>{
 const perfil={codigo:'efeito',nome:'Teste',posicao:'ATA',nac:'BRA',idade:23,ovr:75,potencial:85,pico:75,moral:65};
 const args={perfil,clube:{nome:'Clube',forca:78},competicoes:[{nome:'Liga',jogos:38,golsPro:50}],posicoes:POSICOES,semente:'teste-efeito'};
 const a=simularAtletaExpress(args),b=simularAtletaExpress({...args,situacao:{moral:5,share:.06,risco:0}});
 assert.ok(b.card.jogos>=a.card.jogos);
 assert.ok(b.perfil.moral>=a.perfil.moral);
});
test('uma decisão contextual simula uma temporada, registra escolha e preserva janela anual',()=>{
 const base=criarCarreiraExpress({codigo:'situacao-real',nome:'Atleta',nac:'BRA',posicao:'ATA'},cat);
 const s=avancarCarreiraExpress(base,{tipo:'clube',clube:base.ofertas[0].clube},cat);
 assert.equal(avancarCarreiraExpress(s,{tipo:'situacao',opcao:'invalida'},cat),s);
 const situacao=situacaoExpress(s),opcao=situacao.opcoes[0];
 const r=avancarCarreiraExpress(s,{tipo:'situacao',opcao:opcao.id},cat);
 assert.equal(r.etapa,'resumo');assert.equal(r.temporadas.length,1);
 assert.equal(r.temporadas[0].situacao.opcao,opcao.id);
 assert.equal(avancarCarreiraExpress(r,{tipo:'situacao',opcao:opcao.id},cat),r);
 const mercado=avancarCarreiraExpress(r,{tipo:'continuar'},cat);
 assert.equal(mercado.etapa,'mercado');assert.ok(mercado.ofertas.length>=1);
 const prox=avancarCarreiraExpress(mercado,{tipo:'clube',clube:r.clube},cat);
 assert.notEqual(situacaoExpress(prox).id,situacao.id);
});

test('V6 aceita proposta no resumo em uma transação, preservando o fluxo legado',()=>{
 const base=criarCarreiraExpress({codigo:'fluidez-v6',nome:'Teste V6',nac:'BRA',posicao:'ATA'},cat);
 const d=avancarCarreiraExpress(base,{tipo:'clube',clube:base.ofertas[0].clube},cat);
 const r=avancarCarreiraExpress(d,{tipo:'simular',treino:'equilibrio'},cat);
 const m=avancarCarreiraExpress(r,{tipo:'continuar'},cat);
 for(const clube of [r.clube,...m.ofertas.map(o=>o.clube)]){
  const acao={tipo:'clube',clube};
  const direto=avancarCarreiraExpress(r,acao,cat);
  assert.deepEqual(direto,avancarCarreiraExpress(m,acao,cat));
  assert.deepEqual(direto,avancarCarreiraExpress(JSON.parse(JSON.stringify(r)),acao,cat));
  assert.equal(direto.temporadas.length,1);
  assert.equal(direto.etapa,'decisao');
 }
 assert.equal(avancarCarreiraExpress(r,{tipo:'clube',clube:'inexistente'},cat),r);
 assert.equal(avancarCarreiraExpress({...r,perfil:{...r.perfil,idade:40}},{tipo:'clube',clube:r.clube},cat).etapa,'resumo');
});

test('V6 escolhe situações ligadas a acontecimentos reais e preserva decisão antiga',()=>{
 const base={...estado,ano:2031,situacoesVersao:2,perfil:{...estado.perfil,idade:22},temporadas:[{ano:2030,titulos:[]}]};
 const casos=[
  [{...base,temporadas:[]},'estreia'],
  [{...base,temporadas:[{ano:2030,lesao:true}]},'retorno'],
  [{...base,transferencias:[{ano:2031,origem:'A',clube:'B'}]},'novo_clube'],
  [{...base,temporadas:[{ano:2030,acesso:'Rebaixamento'}]},'rebaixamento'],
  [{...base,temporadas:[{ano:2030,titulos:[{nome:'Liga'}]}]},'campeao'],
  [{...base,perfil:{...base.perfil,idade:33}},'veterano'],
  [{...base,ano:2030},'selecao']
 ];
 for(const [e,id] of casos){
  const x=situacaoExpress(e);assert.equal(x.id,id);
  assert.deepEqual(x,situacaoExpress(JSON.parse(JSON.stringify(e))));
  assert.equal(x.opcoes.length,2);
  assert.notDeepEqual(resolverSituacaoExpress(e,x.opcoes[0].id),resolverSituacaoExpress(e,x.opcoes[1].id));
 }
 const legado={...base,situacoesVersao:undefined};
 assert.ok(['vestiario','imprensa','espaco','base','contrato'].includes(situacaoExpress(legado).id));
 assert.notEqual(situacaoExpress({...base,temporadas:[{situacao:{id:'retorno'},lesao:true}]}).id,'retorno');
});
