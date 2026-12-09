import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarCarreiraTecnico,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico,passarAnoDesempregado} from '../src/treinador/tecnico.js';
import {decodificarAtributosHistoria,calcularOvrPerfilHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
import {diagnosticarElenco} from '../src/simulacao/profundidadeElenco.js';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from '../src/simulacao/arquivoHistoricoGzip.js';
const duracao=Number(process.env.HISTORIA_AUDIT_ANOS||6);
const origens=process.env.HISTORIA_AUDIT_ORIGEM?[process.env.HISTORIA_AUDIT_ORIGEM]:['direta','legado'];
assert.ok(Number.isInteger(duracao)&&duracao>=1&&duracao<=45);
assert.ok(origens.every(o=>['direta','legado'].includes(o)));
function iniciar(origem){
 const semente=process.env.HISTORIA_AUDIT_SEMENTE;
 const codigo=semente?('F'+semente.at(-1)+(origem==='direta'?'D':'L')+'-AUD26'):'HISTORIA-V2-'+origem;
 if(semente)assert.ok(['universo-validacao-C','universo-validacao-D','universo-validacao-E','universo-validacao-F','universo-validacao-G','universo-validacao-H','universo-validacao-I','universo-validacao-J','universo-validacao-K','universo-validacao-L'].includes(semente),'semente desconhecida');
 const base=criarJogador({nome:'Auditoria História '+origem,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo});
 if(semente){assert.equal(base.codigo,codigo,'semente truncada ou normalizada');console.log(JSON.stringify({sementeSolicitada:semente,sementeEfetiva:base.codigo,origem}));}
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
 const tecnicos=Object.values(t.mercadoTecnicosIA.tecnicos||{}),comissao=t.mercadoTecnicosIA.candidatosComissaoHistoria||[],transicoes=[...tecnicos.filter(p=>p.atletaId!=null),...comissao];
 assert.equal(new Set(transicoes.map(p=>String(p.atletaId))).size,transicoes.length,'ex-atleta duplicado em funções técnicas');
 assert.ok(comissao.length<=64,'cadastro de comissão excedeu limite');
 for(const p of transicoes){assert.equal(p.id,'ex-atleta:'+String(p.atletaId));assert.ok(p.anoEntrada<=ano+1&&p.anoEntrada>0);if(p.cargo==='treinador'&&p.anoEntrada===ano+1){assert.equal(p.temporadas,0);assert.equal(p.titulos,0);}}
 const contratosIA=Object.values(m.gestoesClubes||{}).flatMap(g=>(g.comissao||[]).filter(p=>p.ano===ano+1&&p.origem==='ia'));assert.equal(new Set(contratosIA.map(p=>p.profissionalId)).size,contratosIA.length,'profissional da comissão em dois clubes');
 const ids=m.jogadores.map(p=>String(p.id));assert.equal(new Set(ids).size,ids.length,'ID profissional duplicado');
 const todosIds=new Set(ids),porClube=new Map();
 for(const p of m.jogadores)if(p.clubeNome&&!p.aposentado){
  assert.ok(Number.isFinite(p.ovr)&&Number.isFinite(p.idade),'atleta com valor inválido');
  if(!porClube.has(p.clubeNome))porClube.set(p.clubeNome,[]);porClube.get(p.clubeNome).push(p);
 }
 const financas=Object.entries(m.financasClubesV2||{}),academias=Object.entries(m.academiasV2||{});
 assert.ok(financas.length>100&&academias.length>100,'universo v2 não foi ativado');
 let promocoes=0,perfis=0,bytesAtributos=0,obras=0,despesaObras=0,jovensExcepcionais=0,jovensAcademia=0;
 const verificarPerfil=p=>{if(p.atributosHistoria==null)return;const a=decodificarAtributosHistoria(p.atributosHistoria);assert.ok(a,'perfil persistido inválido: '+p.id);assert.equal(calcularOvrPerfilHistoria(a,p.posicao),Math.round(p.ovr),'OVR divergente do perfil: '+p.id);perfis++;bytesAtributos+=Buffer.byteLength(JSON.stringify({atributosHistoria:p.atributosHistoria}));};
 for(const p of m.jogadores)if(!p.aposentado&&p.clubeNome){verificarPerfil(p);if(p.aposentadoriaHistoria)assert.fail('ativo com marcador de aposentadoria: '+p.id);}
 for(const [nome,f] of financas){
  assert.equal(f.ultimoAno,ano);assert.ok(Number.isFinite(f.saldo)&&f.saldo>=0&&Number.isFinite(f.divida)&&f.divida>=0,'caixa/dívida inválidos: '+nome);
  const b=f.historico.at(-1);
  const obra=b.investimentoAcademiaIA??0;assert.ok(Number.isInteger(obra)&&obra>=0,'obra inválida: '+nome);
  assert.equal(b.saldo,b.abertura+b.resultado+b.novoCredito-b.amortizacao-b.compras+b.vendas-obra-(b.comissaoIAProxima??0),'balanço não fecha: '+nome);
  if(obra>0){obras++;despesaObras+=obra;const a=m.academiasV2[nome];assert.equal(a.projetoEstrutura?.custo,obra);assert.equal(a.projetoEstrutura?.origem,'ia');assert.equal(a.projetoEstrutura?.anoConclusao,ano+2);}
  assert.equal(new Set(f.historico.map(x=>x.ano)).size,f.historico.length);
 }
 for(const [nome,a] of academias){
  assert.equal(a.ultimoAno,ano+1);assert.ok(a.candidatos.length<=12);promocoes+=a.promocoes.filter(p=>p.ano===ano+1).length;
  for(const p of a.candidatos){assert.ok(!todosIds.has(String(p.id)),'atleta duplicado na base: '+p.id);todosIds.add(String(p.id));assert.ok(p.idade<=20);assert.ok(Number.isFinite(p.potencial)&&p.potencial>=p.ovr&&p.potencial<=99);verificarPerfil(p);jovensAcademia++;if(p.potencial>=92)jovensExcepcionais++;}
  assert.ok(diagnosticarElenco(porClube.get(nome)||[],{contarSecundarias:true}).completo,'carência no elenco: '+nome);
 }
 assert.ok(promocoes<=Math.ceil(porClube.size*22*.20),'renovação em massa: '+promocoes+' promoções em '+ano);
 assert.equal(t.selecoesV2.ano,ano+1);
 for(const s of Object.values(t.selecoesV2.selecoes)){assert.ok(Number.isFinite(s.forca)&&s.convocados.length<=26);assert.equal(new Set(s.convocados.map(p=>String(p.id))).size,s.convocados.length);assert.ok(s.convocados.every(p=>p.nac===s.nac&&todosIds.has(String(p.id))));}
 const arquivo=await codificarArquivoHistorico(u);const arquivoOriginal=Buffer.byteLength(JSON.stringify(u));
 const arquivoCompactado=arquivo.dados?.byteLength??arquivo.dados?.size??arquivoOriginal;
 const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
 assert.equal(hash(await decodificarArquivoHistorico(arquivo)),hash(u),'arquivo histórico divergente após decodificação');
 const ativos=[...porClube.values()].flat(),media=(lista,chave)=>lista.reduce((n,p)=>n+p[chave],0)/Math.max(1,lista.length);
 // Quantis e composição da população, sem alterar o motor.
 const estatistica=lista=>{const valores=lista.map(p=>p.ovr).filter(Number.isFinite).sort((a,b)=>a-b),n=valores.length;if(!n)return {n:0};const q=f=>valores[Math.floor((n-1)*f)];return {n,media:valores.reduce((a,b)=>a+b,0)/n,p10:q(.1),p50:q(.5),p90:q(.9),elite:valores.filter(v=>v>=85).length};};
 const agrupar=(lista,chave)=>{const grupos=new Map();for(const p of lista){const k=chave(p);if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(p);}return Object.fromEntries([...grupos].sort(([a],[b])=>String(a).localeCompare(String(b))).map(([k,ps])=>[k,estatistica(ps)]));};
 const titulares=[...porClube.values()].flatMap(ps=>ps.slice().sort((a,b)=>b.ovr-a.ovr).slice(0,11));
 const formados=ativos.filter(p=>p.origem==='base'||p.daBase),gap=ps=>{const com=ps.filter(p=>Number.isFinite(p.potencial));return {n:com.length,media:com.length?com.reduce((s,p)=>s+Math.max(0,p.potencial-p.ovr),0)/com.length:null};};
 const saldoDivida=financas.map(([,f])=>{const r=f.historico.at(-1).receita;return r>0?f.divida/r:0;});
 const financeiroPorLiga={};for(const [,f] of financas){const b=f.historico.at(-1),k=b.liga||'desconhecida',r=financeiroPorLiga[k]??={clubes:0,receita:0,salarios:0,operacao:0,juros:0,novoCredito:0,amortizacao:0,divida:0,compras:0,vendas:0,folhaAcimaTeto:0,dividaAcimaReceita:0};r.clubes++;for(const x of ['receita','salarios','operacao','juros','novoCredito','amortizacao','compras','vendas'])r[x]+=b[x]||0;r.divida+=f.divida;r.folhaAcimaTeto+=Number(f.folhaMensal>f.tetoSalarial);r.dividaAcimaReceita+=Number(f.divida>b.receita);}
 const diagnosticoFormacao={ano,financeiroPorLiga,coortes:agrupar(ativos,p=>p.idade<=20?'16-20':p.idade<=24?'21-24':p.idade<=29?'25-29':p.idade<=34?'30-34':'35+'),porLiga:agrupar(ativos,p=>p.liga||'desconhecida'),porPosicao:agrupar(ativos,p=>p.posicao||'desconhecida'),top11:estatistica(titulares),formados:estatistica(formados),demais:estatistica(ativos.filter(p=>p.origem!=='base'&&!p.daBase)),lacunaFormados:gap(formados),lacunaGeral:gap(ativos),dividaAcimaReceita:saldoDivida.filter(x=>x>1).length,dividaAcima25pctReceita:saldoDivida.filter(x=>x>.25).length};
 console.log(JSON.stringify({diagnosticoFormacao}));
 const forcas=Object.values(t.forcasMundo||{}).filter(Number.isFinite),receitas=financas.reduce((n,[,f])=>n+f.historico.at(-1).receita,0),folha=financas.reduce((n,[,f])=>n+f.historico.at(-1).salarios,0);
 assert.ok(ativos.length>=porClube.size*18,'população profissional abaixo da cobertura mínima');
 assert.ok(forcas.length>=100&&forcas.every(x=>x>=10&&x<=99),'forças inválidas');
 console.log(JSON.stringify({origem:c.codigo,perfisPersistidos:perfis,bytesAtributos,obras,despesaObras,jovensAcademia,jovensExcepcionais,exAtletasTreinadores:tecnicos.filter(p=>p.atletaId!=null).length,exAtletasComissao:comissao.length,ativos:ativos.length,livres:m.jogadores.filter(p=>!p.aposentado&&!p.clubeNome).length,aposentados:m.jogadores.filter(p=>p.aposentado).length,idadeMedia:media(ativos,'idade'),ovrMedio:media(ativos,'ovr'),forcaMedia:forcas.reduce((n,v)=>n+v,0)/forcas.length,folhaSobreReceita:receitas?folha/receitas:0,arquivoOriginal,arquivoCompactado,ano,clube:t.clube,atletas:m.jogadores.length,clubes:financas.length,academias:academias.length,promocoes,dividaTotal:financas.reduce((n,[,f])=>n+f.divida,0),clubesEndividados:financas.filter(([,f])=>f.divida>0).length,receitaTotal:financas.reduce((n,[,f])=>n+f.historico.at(-1).receita,0),salariosTotais:financas.reduce((n,[,f])=>n+f.historico.at(-1).salarios,0),caixaTotal:financas.reduce((n,[,f])=>n+f.saldo,0),bytes:JSON.stringify(c).length}));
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
 assert.equal(c.tecnico.ano,primeiro+duracao);if(duracao===45)assert.equal(c.tecnico.idade,85);assert.ok(campanhas>=1);
});
