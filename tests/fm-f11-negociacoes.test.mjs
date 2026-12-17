import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES_CONVITES_TECNICO,gerarPropostasTecnico,consultarVagasTecnico,candidatarTecnico,negociarContratoTecnico,aceitarPropostaTecnico} from '../src/treinador/tecnico.js';
import {criarMercadoTecnicosIA} from '../src/treinador/mercadoTecnicosIA.js';
import {negociacaoAtualF11,registrarDesfechoNegociacaoF11,avaliarCondicoesF11} from '../src/treinador/negociacoesF11.js';
import {relatorioCandidaturasF11} from '../src/treinador/relatorioCandidaturasF11.js';
const clube=CLUBES_CONVITES_TECNICO.find(x=>x.nome==='Flamengo'),outro=CLUBES_CONVITES_TECNICO.find(x=>x.nome==='Santos');
function base(){
 const mercado=criarMercadoTecnicosIA({clubes:[clube,outro],ano:2031,seed:'f11'});
 // Abrir vagas reais no fixture e remover vínculos correspondentes.
 for(const nome of [clube.nome,outro.nome]){const p=mercado.postos[nome];if(mercado.tecnicos[p.tecnicoId])mercado.tecnicos[p.tecnicoId].clube=null;mercado.postos[nome]={tecnicoId:null,motivoVaga:'fim-contrato'};}
 return {nome:'Auditoria F11',idade:50,ano:2031,tecnico:{modalidade:'historia',motorTecnicoVersao:2,fase:'resultado',desempregado:true,clube:null,ano:2031,idade:50,reputacao:80,temporadas:[],mercadoTecnicosIA:mercado,propostas:[{...clube,tipo:'clube'}],candidaturasTecnico:[{ano:2031,clube:clube.nome,aceito:true}]}};
}
test('F11: recusa registrada não ressuscita em recálculo, reload ou candidatura repetida',()=>{
 const c=base(),antes=JSON.stringify(c),n=negociarContratoTecnico(c,clube.nome,'salario',()=>0);
 assert.equal(JSON.stringify(c),antes);assert.equal(n.tecnico.ultimaNegociacao.aceita,false);
 assert.equal(negociacaoAtualF11(n.tecnico,clube.nome).status,'recusada');assert.equal(n.tecnico.desempregado,true);
 const r=JSON.parse(JSON.stringify(n)),v=gerarPropostasTecnico(r.tecnico,()=>.5);
 assert.ok(!v.some(p=>p.nome===clube.nome));assert.strictEqual(candidatarTecnico(r,clube.nome),r);
 assert.equal(consultarVagasTecnico(r.tecnico).find(x=>x.nome===outro.nome).avaliacao.status,'elegivel');
 const stale={...r,tecnico:{...r.tecnico,propostas:c.tecnico.propostas}};
 assert.throws(()=>aceitarPropostaTecnico(stale,clube.nome));assert.throws(()=>negociarContratoTecnico(stale,clube.nome,'prudente',()=>.99));
 const seguinte={...r.tecnico,ano:2032};assert.equal(negociacaoAtualF11(seguinte,clube.nome),null);
 assert.equal(relatorioCandidaturasF11(r.tecnico).negociacoesRecusadas,1);
});
test('F11: assinatura registra salário efetivo e diferencia interesse de contratação',()=>{
 const c=base(),n=negociarContratoTecnico(c,clube.nome,'prudente',()=>.99,{clausula:true}),d=negociacaoAtualF11(n.tecnico,clube.nome);
 assert.equal(n.tecnico.clube,clube.nome);assert.equal(d.status,'assinada');assert.equal(d.salario,n.tecnico.salario);assert.equal(d.clausula,true);assert.equal(d.candidatura,true);assert.equal(n.tecnico.desfechosNegociacaoF11.length,1);assert.equal(relatorioCandidaturasF11(n.tecnico).contratosConfirmados,1);
 assert.equal(aceitarPropostaTecnico(c,clube.nome).tecnico.desfechosNegociacaoF11[0].estrategia,'direta');
 const antigo={...c.tecnico,desfechosNegociacaoF11:undefined};assert.equal(relatorioCandidaturasF11(antigo).contratosConfirmados,0);
 assert.deepEqual(registrarDesfechoNegociacaoF11({...c.tecnico,modalidade:'express'},clube,{status:'assinada'}),{});
});

test('F11: reputação influencia contraproposta sem modificar candidatura',()=>{
 const t=base().tecnico,p={nome:'Clube teste',elenco:80,salario:100,tipo:'clube'},pedido={duracao:5,multiplicadorSalario:1.35,clausula:true};
 const jovem={...t,reputacao:25},antes=JSON.stringify(jovem);
 const a=avaliarCondicoesF11(jovem,p,pedido),b=avaliarCondicoesF11({...t,reputacao:100},p,pedido);
 assert.equal(a.status,'contraproposta');assert.equal(a.condicoes.duracao,2);assert.equal(a.condicoes.salario,100);
 assert.ok(b.condicoes.salario>a.condicoes.salario);assert.ok(b.condicoes.duracao>a.condicoes.duracao);
 assert.equal(JSON.stringify(jovem),antes);
 assert.equal(avaliarCondicoesF11(t,p,{duracao:6}).status,'invalida');
 assert.equal(avaliarCondicoesF11({...t,modalidade:'express'},p,pedido).status,'invalida');
 assert.equal(avaliarCondicoesF11(t,p,{duracao:1,multiplicadorSalario:1}).status,'aceita');
});

test('F11: vigência e janela de renovação respeitam ano e vínculo',async()=>{
 const {vigenciaContratoF11,prepararRenovacaoF11}=await import('../src/treinador/negociacoesF11.js');
 const t={...base().tecnico,clube:'Flamengo',desempregado:false,contratoF11:{clube:'Flamengo',anoInicio:2031,anoFimExclusivo:2034,duracao:3,salario:100}};
 const p={nome:'Flamengo',salario:100,elenco:80,tipo:'clube'};
 assert.equal(vigenciaContratoF11(t).restantes,3);
 assert.equal(prepararRenovacaoF11(t,p).status,'indisponivel');
 const ultimo={...t,ano:2033};
 assert.equal(vigenciaContratoF11(ultimo).status,'ultimo-ano');
 assert.equal(prepararRenovacaoF11(ultimo,p).anoInicio,2034);
 assert.equal(prepararRenovacaoF11({...ultimo,copasEmJogo:true},p).status,'indisponivel');
 assert.equal(prepararRenovacaoF11({...ultimo,finaisPendentes:[{}]},p).status,'indisponivel');
 assert.equal(vigenciaContratoF11({...t,ano:2034}).status,'vencido');
 assert.equal(vigenciaContratoF11({...t,clube:'Santos'}),null);
 assert.equal(vigenciaContratoF11({...t,contratoF11:undefined}),null);
 assert.equal(vigenciaContratoF11({...t,modalidade:'express'}),null);
});

test('F11: renovação preserva salário vigente e exige confiança da diretoria',async()=>{
 const {confirmarRenovacaoF11,ativarRenovacaoF11}=await import('../src/treinador/negociacoesF11.js');
 const t={...base().tecnico,clube:'Flamengo',desempregado:false,diretoria:70,salario:80,contratoF11:{clube:'Flamengo',anoInicio:2029,anoFimExclusivo:2032}};
 const p={nome:'Flamengo',salario:100,elenco:80,tipo:'clube'};
 const r=confirmarRenovacaoF11(t,p,{duracao:2});assert.equal(r.status,'confirmada');
 const n={...t,...r.patch};assert.equal(n.salario,80);assert.deepEqual(ativarRenovacaoF11(n),{});
 const a=ativarRenovacaoF11({...n,ano:2032});assert.equal(a.salario,100);assert.equal(a.contratoF11.anoFimExclusivo,2034);assert.equal(a.renovacaoF11,null);
 assert.deepEqual(ativarRenovacaoF11({...n,clube:'Santos'}),{renovacaoF11:null});
 assert.equal(confirmarRenovacaoF11({...t,diretoria:30},p).status,'recusada');
});

test('F11: approved financial targets use real annual transfer fees and preserve future financial goals',async()=>{
 const {vincularOrcamentoContratoF11,fecharMetasTemporadaF11}=await import('../src/treinador/negociacoesF11.js');
 const t={...base().tecnico,clube:'Flamengo',desempregado:false,contratoF11:{clube:'Flamengo',anoInicio:2031,anoFimExclusivo:2034},metasContratoF11:[{tipo:'titulo-liga',clube:'Flamengo',ano:2032,status:'pendente'},{tipo:'limite-folha',clube:'Flamengo',ano:2032,status:'pendente',limite:100,moeda:'EUR'}],gestao:{clube:'Flamengo',ano:2031,movimentos:[{tipo:'compra',ano:2031,valor:80,moeda:'EUR'},{tipo:'venda',ano:2031,valor:120,moeda:'EUR'},{tipo:'compra',ano:2030,valor:900,moeda:'EUR'}]}};
 const o={clube:'Flamengo',ano:2031,aprovado:true,moeda:'EUR',limiteTransferencias:100,metaReceitaVendas:150};
 const n={...t,...vincularOrcamentoContratoF11(t,o)};
 assert.equal(n.metasContratoF11.length,4);assert.deepEqual(vincularOrcamentoContratoF11(n,o),{});
 const p=fecharMetasTemporadaF11(n,{clube:'Flamengo',ano:2031,rebaixado:true});
 assert.equal(p.metasContratoF11.find(m=>m.tipo==='limite-transferencias').status,'cumprida');
 assert.equal(p.metasContratoF11.find(m=>m.tipo==='receita-vendas').status,'descumprida');
 assert.equal(p.metasContratoF11[0].tipo,'acesso');assert.equal(p.metasContratoF11[1].tipo,'limite-folha');
 assert.deepEqual(fecharMetasTemporadaF11(n,{clube:'Flamengo',ano:2031,interrompida:true}),{});
 assert.deepEqual(vincularOrcamentoContratoF11({...t,modalidade:'express'},o),{});
});

test('F11: academy promotion objectives count unique manual promotions in the current season',async()=>{
 const {registrarMetaPromocoesF11,fecharMetasTemporadaF11}=await import('../src/treinador/negociacoesF11.js');
 const t={...base().tecnico,clube:'Flamengo',desempregado:false,contratoF11:{clube:'Flamengo',anoInicio:2031,anoFimExclusivo:2033},gestao:{clube:'Flamengo',ano:2031,movimentos:[{tipo:'promocao-base',ano:2031,jogador:'a'},{tipo:'promocao-base',ano:2031,jogador:'a'},{tipo:'promocao-base',ano:2030,jogador:'b'},{tipo:'compra',ano:2031,jogador:'c'}]}};
 const o={aprovado:true,clube:'Flamengo',ano:2031,promocoesBase:2};const n={...t,...registrarMetaPromocoesF11(t,o)};
 assert.deepEqual(registrarMetaPromocoesF11(n,o),{});
 const p=fecharMetasTemporadaF11(n,{clube:'Flamengo',ano:2031});assert.equal(p.metasContratoF11[0].valorApurado,1);assert.equal(p.metasContratoF11[0].status,'descumprida');
 assert.deepEqual(fecharMetasTemporadaF11(n,{clube:'Flamengo',ano:2031,interrompida:true}),{});
});
test('F11: youth development uses matched identities and starting age',async()=>{
 const {apurarEvolucaoJovensF11}=await import('../src/treinador/negociacoesF11.js');
 const t={...base().tecnico,clube:'Flamengo',desempregado:false};const a={clube:t.clube,ano:t.ano,completo:true,atletas:[{id:'a',idade:21,ovr:60},{id:'b',idade:22,ovr:70}]};const b={...a,atletas:[{id:'a',idade:22,ovr:64},{id:'b',idade:23,ovr:80},{id:'c',idade:18,ovr:75}]};
 assert.equal(apurarEvolucaoJovensF11(t,a,b).ganhoMedio,4);assert.equal(apurarEvolucaoJovensF11(t,a,b).atletasAvaliados,1);assert.equal(apurarEvolucaoJovensF11(t,a,{...b,completo:false}),null);
});

test('F11: bonus contratual preserva carteira e nao paga duas vezes',async()=>{
 const {registrarBonusContratoF11,liquidarBonusContratoF11}=await import('../src/treinador/negociacoesF11.js');
 let t={...base().tecnico,clube:'Flamengo',desempregado:false,salario:100,contratoF11:{clube:'Flamengo',anoInicio:2030,anoFimExclusivo:2033,salario:100},carteiraTecnico:{saldo:500,pagamentos:[],compras:[]}};
 t={...t,...registrarBonusContratoF11(t,{clube:t.clube,tipo:'titulo-liga',valor:200,aprovado:true})};
 const temporada={clube:t.clube,ano:t.ano,campeao:true};
 assert.deepEqual(liquidarBonusContratoF11(t,{...temporada,interrompida:true}),{});
 assert.deepEqual(liquidarBonusContratoF11(t,{...temporada,campeao:false}),{});
 const patch=liquidarBonusContratoF11(t,temporada);
 assert.equal(patch.carteiraTecnico.saldo,700);assert.equal(t.carteiraTecnico.saldo,500);
 assert.equal(patch.carteiraTecnico.pagamentos.length,1);
 assert.deepEqual(liquidarBonusContratoF11({...t,...patch},temporada),{});
 assert.deepEqual(liquidarBonusContratoF11({...t,modalidade:'express'},temporada),{});
});

 test('F11: condições malformadas não interrompem a negociação',()=>{
 const t=base().tecnico,p={nome:'Clube teste',tipo:'clube',salario:100,elenco:70};
 for(const condicoes of [null,[],false,42,'contrato']) assert.equal(avaliarCondicoesF11(t,p,condicoes).status,'invalida');
 assert.equal(avaliarCondicoesF11(t,p,{}).status,'aceita');
});

test('F11: mesa contratual respeita janela e copas pendentes',async()=>{
 const {atualizarMesaF11}=await import('../src/treinador/negociacoesF11.js');
 const t={...base().tecnico,desempregado:false,propostas:[{nome:clube.nome,tipo:'clube',salario:100,elenco:70}]};
 for(const estado of [{fase:'temporada'},{copasEmJogo:true},{finaisPendentes:[{}]},{ano:null}]){
  const n={...t,...estado},antes=JSON.stringify(n);
  assert.equal(atualizarMesaF11(n,clube.nome,'propor').status,'indisponivel');
  assert.equal(JSON.stringify(n),antes);
 }
 assert.equal(atualizarMesaF11(t,clube.nome,'propor').status,'pronta');
});
