import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarCarreiraTecnico,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico,passarAnoDesempregado} from '../src/treinador/tecnico.js';
import {diagnosticarElenco} from '../src/simulacao/profundidadeElenco.js';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from '../src/simulacao/arquivoHistoricoGzip.js';
const duracao=Number(process.env.HISTORIA_AUDIT_ANOS||6);
const origens=process.env.HISTORIA_AUDIT_ORIGEM?[process.env.HISTORIA_AUDIT_ORIGEM]:['direta','legado'];
assert.ok(Number.isInteger(duracao)&&duracao>=1&&duracao<=30);
assert.ok(origens.every(o=>['direta','legado'].includes(o)));
function iniciar(origem){
 const base=criarJogador({nome:'Auditoria História '+origem,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'HISTORIA-V2-'+origem});
 const perfil={...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null};
 const jogador=origem==='legado'?{...perfil,aposentado:true,temporadas:[{ano:perfil.ano-1,clube:'Corinthians',titulos:[]}],legado:{pontos:600}}:perfil;
 let c=origem==='legado'?iniciarCarreiraTecnico(jogador):iniciarCarreiraTecnicoDireta(jogador,'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);
 return prepararElencoTecnico(c);
}
async function verificar(c,ano){
 const t=c.tecnico,m=c.mundo,u=t.universo||c.universo;
 assert.equal(t.motorTecnicoVersao,2);assert.ok(u?.anos?.includes(ano),'ano ausente no arquivo mundial');
 assert.equal(new Set(u.anos).size,u.anos.length,'ano duplicado no arquivo');
 assert.equal(t.mercadoTecnicosIA.ultimoAno,ano);
 const postos=Object.values(t.mercadoTecnicosIA.postos).map(p=>p.tecnicoId).filter(Boolean);
 assert.equal(new Set(postos).size,postos.length,'treinador em dois clubes');
 const ids=m.jogadores.map(p=>String(p.id));assert.equal(new Set(ids).size,ids.length,'ID profissional duplicado');
 const todosIds=new Set(ids),porClube=new Map();
 for(const p of m.jogadores)if(p.clubeNome&&!p.aposentado){
  assert.ok(Number.isFinite(p.ovr)&&Number.isFinite(p.idade),'atleta com valor inválido');
  if(!porClube.has(p.clubeNome))porClube.set(p.clubeNome,[]);porClube.get(p.clubeNome).push(p);
 }
 const financas=Object.entries(m.financasClubesV2||{}),academias=Object.entries(m.academiasV2||{});
 assert.ok(financas.length>100&&academias.length>100,'universo v2 não foi ativado');
 let promocoes=0;
 for(const [nome,f] of financas){
  assert.equal(f.ultimoAno,ano);assert.ok(Number.isFinite(f.saldo)&&f.saldo>=0&&Number.isFinite(f.divida)&&f.divida>=0,'caixa/dívida inválidos: '+nome);
  const b=f.historico.at(-1);
  const obra=b.investimentoAcademiaIA??0;assert.ok(Number.isInteger(obra)&&obra>=0,'obra inválida: '+nome);
  assert.equal(b.saldo,b.abertura+b.resultado+b.novoCredito-b.amortizacao-b.compras+b.vendas-obra,'balanço não fecha: '+nome);
  if(obra>0){const a=m.academiasV2[nome];assert.equal(a.projetoEstrutura?.custo,obra);assert.equal(a.projetoEstrutura?.origem,'ia');assert.equal(a.projetoEstrutura?.anoConclusao,ano+2);}
  assert.equal(new Set(f.historico.map(x=>x.ano)).size,f.historico.length);
 }
 for(const [nome,a] of academias){
  assert.equal(a.ultimoAno,ano+1);assert.ok(a.candidatos.length<=12);promocoes+=a.promocoes.filter(p=>p.ano===ano+1).length;
  for(const p of a.candidatos){assert.ok(!todosIds.has(String(p.id)),'atleta duplicado na base: '+p.id);todosIds.add(String(p.id));assert.ok(p.idade<=20);}
  assert.ok(diagnosticarElenco(porClube.get(nome)||[],{contarSecundarias:true}).completo,'carência no elenco: '+nome);
 }
 assert.ok(promocoes<=Math.ceil(porClube.size*22*.20),'renovação em massa: '+promocoes+' promoções em '+ano);
 assert.equal(t.selecoesV2.ano,ano+1);
 for(const s of Object.values(t.selecoesV2.selecoes)){assert.ok(Number.isFinite(s.forca)&&s.convocados.length<=26);assert.equal(new Set(s.convocados.map(p=>String(p.id))).size,s.convocados.length);assert.ok(s.convocados.every(p=>p.nac===s.nac&&todosIds.has(String(p.id))));}
 const arquivo=await codificarArquivoHistorico(u);const arquivoOriginal=Buffer.byteLength(JSON.stringify(u));
 const arquivoCompactado=arquivo.dados?.byteLength??arquivoOriginal;
 assert.deepEqual(JSON.parse(JSON.stringify(await decodificarArquivoHistorico(arquivo))),JSON.parse(JSON.stringify(u)));
 const ativos=[...porClube.values()].flat(),media=(lista,chave)=>lista.reduce((n,p)=>n+p[chave],0)/Math.max(1,lista.length);
 const forcas=Object.values(t.forcasMundo||{}).filter(Number.isFinite),receitas=financas.reduce((n,[,f])=>n+f.historico.at(-1).receita,0),folha=financas.reduce((n,[,f])=>n+f.historico.at(-1).salarios,0);
 assert.ok(ativos.length>=porClube.size*18,'população profissional abaixo da cobertura mínima');
 assert.ok(forcas.length>=100&&forcas.every(x=>x>=10&&x<=99),'forças inválidas');
 console.log(JSON.stringify({ativos:ativos.length,livres:m.jogadores.filter(p=>!p.aposentado&&!p.clubeNome).length,aposentados:m.jogadores.filter(p=>p.aposentado).length,idadeMedia:media(ativos,'idade'),ovrMedio:media(ativos,'ovr'),forcaMedia:forcas.reduce((n,v)=>n+v,0)/forcas.length,folhaSobreReceita:receitas?folha/receitas:0,arquivoOriginal,arquivoCompactado,ano,clube:t.clube,atletas:m.jogadores.length,clubes:financas.length,academias:academias.length,promocoes,dividaTotal:financas.reduce((n,[,f])=>n+f.divida,0),clubesEndividados:financas.filter(([,f])=>f.divida>0).length,receitaTotal:financas.reduce((n,[,f])=>n+f.historico.at(-1).receita,0),salariosTotais:financas.reduce((n,[,f])=>n+f.historico.at(-1).salarios,0),caixaTotal:financas.reduce((n,[,f])=>n+f.saldo,0),bytes:JSON.stringify(c).length}));
}
for(const origem of origens)test('História v2: '+duracao+' anos completos, finanças, newgens e arquivo — '+origem,async()=>{
 let c=iniciar(origem);const legado=JSON.stringify(c.temporadas),primeiro=c.tecnico.ano;let campanhas=0;
 for(let i=0;i<duracao;i++){
  const ano=c.tecnico.ano;
  if(c.tecnico.fase==='resultado'){
   if(c.tecnico.demitido||c.tecnico.desempregado){
    const p=c.tecnico.propostas?.find(p=>p.tipo!=='selecao');
    if(!p){c=passarAnoDesempregado(c);await verificar(c,ano);c=JSON.parse(JSON.stringify(c));continue;}
    c=aceitarPropostaTecnico(c,p.nome);
   }
   c=proximaTemporadaTecnico(c);
  }
  c=prepararElencoTecnico(c);
  c=simularAnoCompletoTecnico(c);
  assert.equal(c.tecnico.fase,'resultado');assert.equal(c.tecnico.ano,ano+1);
  const a=c.tecnico.temporadas.at(-1);assert.equal(a.ano,ano);assert.equal(a.jogos,a.vitorias+a.empates+a.derrotas);assert.equal(a.pontos,3*a.vitorias+a.empates);
  campanhas++;await verificar(c,ano);
  assert.equal(JSON.stringify(c.temporadas),legado,'legado do jogador alterado');
  c=JSON.parse(JSON.stringify(c));
 }
 assert.equal(c.tecnico.ano,primeiro+duracao);assert.ok(campanhas>=1);
});
