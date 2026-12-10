import {auditarEmergenciaAnoHistoria} from '../src/simulacao/auditoriaEmergenciaHistoria.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarCarreiraTecnico,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico,passarAnoDesempregado} from '../src/treinador/tecnico.js';
import {decodificarAtributosHistoria,calcularOvrPerfilHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
import {diagnosticarElenco} from '../src/simulacao/profundidadeElenco.js';
import {escalarOnzePosicionalTecnico} from '../src/treinador/escalacaoPosicionalTecnico.js';
import {folhasSalariaisHistoria} from '../src/treinador/emprestimoHistoria.js';
import {salarioMensalEuro} from '../src/simulacao/economia.js';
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
 const folhas=folhasSalariaisHistoria(m.jogadores,p=>p.salario??salarioMensalEuro(p));
 const emergencia={clubes:0,comCarencia:0,profissionaisAbaixo11:0,abaixo7:0,elencoReduzido:0,improvisados:0,convocadosBase:0,clubesAcimaTeto:0,piorNumero:11,woPotenciais:[]};
 let promocoes=0,perfis=0,bytesAtributos=0,obras=0,despesaObras=0,jovensExcepcionais=0,jovensAcademia=0;
 const verificarPerfil=p=>{if(p.atributosHistoria==null)return;const a=decodificarAtributosHistoria(p.atributosHistoria);assert.ok(a,'perfil persistido inválido: '+p.id);assert.equal(calcularOvrPerfilHistoria(a,p.posicao),Math.round(p.ovr),'OVR divergente do perfil: '+p.id);perfis++;bytesAtributos+=Buffer.byteLength(JSON.stringify({atributosHistoria:p.atributosHistoria}));};
 for(const p of m.jogadores)if(!p.aposentado&&p.clubeNome){verificarPerfil(p);if(p.aposentadoriaHistoria)assert.fail('ativo com marcador de aposentadoria: '+p.id);}
 for(const [nome,f] of financas){
  assert.equal(f.ultimoAno,ano);
  const folhaAtual=(folhas.get(nome)||0)+(m.gestoesClubes?.[nome]?.comissao||[]).filter(p=>p.ano===ano+1).reduce((s,p)=>s+(p.salario||0),0);
  assert.ok(Number.isFinite(f.tetoSalarial)&&f.tetoSalarial>=0,'teto inválido: '+nome);
  if(folhaAtual>f.tetoSalarial)emergencia.clubesAcimaTeto++;assert.ok(Number.isFinite(f.saldo)&&f.saldo>=0&&Number.isFinite(f.divida)&&f.divida>=0,'caixa/dívida inválidos: '+nome);
  const b=f.historico.at(-1);
  const obra=b.investimentoAcademiaIA??0;assert.ok(Number.isInteger(obra)&&obra>=0,'obra inválida: '+nome);
  assert.equal(b.saldo,b.abertura+b.resultado+b.novoCredito-b.amortizacao-b.compras+b.vendas-obra-(b.comissaoIAProxima??0),'balanço não fecha: '+nome);
  if(obra>0){obras++;despesaObras+=obra;const a=m.academiasV2[nome];assert.equal(a.projetoEstrutura?.custo,obra);assert.equal(a.projetoEstrutura?.origem,'ia');assert.equal(a.projetoEstrutura?.anoConclusao,ano+2);}
  assert.equal(new Set(f.historico.map(x=>x.ano)).size,f.historico.length);
 }
 for(const [nome,a] of academias){
  assert.equal(a.ultimoAno,ano+1);assert.ok(a.candidatos.length<=12);promocoes+=a.promocoes.filter(p=>p.ano===ano+1).length;
  for(const p of a.candidatos){assert.ok(!todosIds.has(String(p.id)),'atleta duplicado na base: '+p.id);todosIds.add(String(p.id));assert.ok(p.idade<=20);assert.ok(Number.isFinite(p.potencial)&&p.potencial>=p.ovr&&p.potencial<=99);verificarPerfil(p);jovensAcademia++;if(p.potencial>=92)jovensExcepcionais++;}
  const profissionais=porClube.get(nome)||[],base=a.candidatos.filter(p=>p.idade>=16&&!p.emprestimo&&!p.aposentado);
  const d=diagnosticarElenco(profissionais,{contarSecundarias:true});
  emergencia.clubes++;if(!d.completo)emergencia.comCarencia++;if(profissionais.length<11)emergencia.profissionaisAbaixo11++;
  const escala=escalarOnzePosicionalTecnico(profissionais,'4-4-2',{emergencia:true,baseTemporaria:base});
  const titulares=escala.titulares.filter(x=>x.jogador),n=titulares.length;
  assert.equal(new Set(titulares.map(x=>String(x.jogador.id))).size,n,'atleta duplicado na escalação: '+nome);
  const elegiveis=[...profissionais,...base].filter(p=>!p.aposentado&&!p.indisponivel&&!p.suspenso&&!(p.lesao?.jogosRestantes>0));
  assert.equal(n,Math.min(11,new Set(elegiveis.map(p=>String(p.id))).size),'W.O. ou vaga artificial: '+nome);
  assert.ok(titulares.every(x=>todosIds.has(String(x.jogador.id))),'atleta inexistente na escalação: '+nome);
  if(n<7){emergencia.abaixo7++;emergencia.woPotenciais.push({clube:nome,elegiveis:n,profissionais:profissionais.length,base:base.length});}
  else if(n<11)emergencia.elencoReduzido++;
  emergencia.piorNumero=Math.min(emergencia.piorNumero,n);
  emergencia.improvisados+=titulares.filter(x=>x.jogador.improvisado).length;
  emergencia.convocadosBase+=titulares.filter(x=>x.jogador.baseTemporariaHistoria).length;
 }
 assert.ok(promocoes<=Math.ceil(porClube.size*22*.20),'renovação em massa: '+promocoes+' promoções em '+ano);
 assert.equal(t.selecoesV2.ano,ano+1);
 for(const s of Object.values(t.selecoesV2.selecoes)){assert.ok(Number.isFinite(s.forca)&&s.convocados.length<=26);assert.equal(new Set(s.convocados.map(p=>String(p.id))).size,s.convocados.length);assert.ok(s.convocados.every(p=>p.nac===s.nac&&todosIds.has(String(p.id))));}
 const arquivo=await codificarArquivoHistorico(u);const arquivoOriginal=Buffer.byteLength(JSON.stringify(u));
 const arquivoCompactado=arquivo.dados?.byteLength??arquivo.dados?.size??arquivoOriginal;
 const formatoArquivo=arquivo.formatoArquivo??'objeto';
 const tipoArquivo=arquivo.dados instanceof Blob?'blob':arquivo.dados instanceof ArrayBuffer?'arraybuffer':'objeto';
 const economiaArquivoPct=100*(1-arquivoCompactado/arquivoOriginal);
 assert.ok(Number.isFinite(arquivoCompactado)&&arquivoCompactado>0);
 if(formatoArquivo==='ajoia-universo-gzip-v1')assert.ok(arquivoCompactado<arquivoOriginal,'gzip não reduziu tamanho');
 assert.deepEqual(JSON.parse(JSON.stringify(await decodificarArquivoHistorico(arquivo))),JSON.parse(JSON.stringify(u)));
 const ativos=[...porClube.values()].flat(),media=(lista,chave)=>lista.reduce((n,p)=>n+p[chave],0)/Math.max(1,lista.length);
 // Quantis e composição da população, sem alterar o motor.
 const estatistica=lista=>{const valores=lista.map(p=>p.ovr).filter(Number.isFinite).sort((a,b)=>a-b),n=valores.length;if(!n)return {n:0};const q=f=>valores[Math.floor((n-1)*f)];return {n,media:valores.reduce((a,b)=>a+b,0)/n,p10:q(.1),p50:q(.5),p90:q(.9),elite:valores.filter(v=>v>=85).length};};
 const agrupar=(lista,chave)=>{const grupos=new Map();for(const p of lista){const k=chave(p);if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(p);}return Object.fromEntries([...grupos].sort(([a],[b])=>String(a).localeCompare(String(b))).map(([k,ps])=>[k,estatistica(ps)]));};
 const titulares=[...porClube.values()].flatMap(ps=>ps.slice().sort((a,b)=>b.ovr-a.ovr).slice(0,11));
 const formados=ativos.filter(p=>p.origem==='base'||p.daBase),gap=ps=>{const com=ps.filter(p=>Number.isFinite(p.potencial));return {n:com.length,media:com.length?com.reduce((s,p)=>s+Math.max(0,p.potencial-p.ovr),0)/com.length:null};};
 const saldoDivida=financas.map(([,f])=>{const r=f.historico.at(-1).receita;return r>0?f.divida/r:0;});
 const diagnosticoFormacao={ano,coortes:agrupar(ativos,p=>p.idade<=20?'16-20':p.idade<=24?'21-24':p.idade<=29?'25-29':p.idade<=34?'30-34':'35+'),porLiga:agrupar(ativos,p=>p.liga||'desconhecida'),porPosicao:agrupar(ativos,p=>p.posicao||'desconhecida'),top11:estatistica(titulares),formados:estatistica(formados),demais:estatistica(ativos.filter(p=>p.origem!=='base'&&!p.daBase)),lacunaFormados:gap(formados),lacunaGeral:gap(ativos),dividaAcimaReceita:saldoDivida.filter(x=>x>1).length,dividaAcima25pctReceita:saldoDivida.filter(x=>x>.25).length};
 const partidasEmergencia=auditarEmergenciaAnoHistoria(u,ano);
 console.log(JSON.stringify({diagnosticoFormacao,emergencia,partidasEmergencia}));
 assert.equal(partidasEmergencia.violacoes.length,0,'irregularidades de emergência: '+JSON.stringify(partidasEmergencia.violacoes.slice(0,10)));
 assert.ok(partidasEmergencia.woInicial<=Math.max(1,Math.floor(partidasEmergencia.comEvidencia*.005)),'W.O. deixou de ser excepcional: '+JSON.stringify(partidasEmergencia));
 // Limite operacional inicial de alerta: falhar se a insuficiência virar regra,
 // sem exigir artificialmente a cobertura exata de todas as posições.
 assert.ok(emergencia.abaixo7<=Math.max(1,Math.floor(emergencia.clubes*.01)),'risco de W.O. sistêmico: '+JSON.stringify(emergencia));
 const forcas=Object.values(t.forcasMundo||{}).filter(Number.isFinite),receitas=financas.reduce((n,[,f])=>n+f.historico.at(-1).receita,0),folha=financas.reduce((n,[,f])=>n+f.historico.at(-1).salarios,0);
 assert.ok(ativos.length>=porClube.size*18,'população profissional abaixo da cobertura mínima');
 assert.ok(forcas.length>=100&&forcas.every(x=>x>=10&&x<=99),'forças inválidas');
 console.log(JSON.stringify({origem:c.codigo,perfisPersistidos:perfis,bytesAtributos,obras,despesaObras,jovensAcademia,jovensExcepcionais,exAtletasTreinadores:tecnicos.filter(p=>p.atletaId!=null).length,exAtletasComissao:comissao.length,ativos:ativos.length,livres:m.jogadores.filter(p=>!p.aposentado&&!p.clubeNome).length,aposentados:m.jogadores.filter(p=>p.aposentado).length,idadeMedia:media(ativos,'idade'),ovrMedio:media(ativos,'ovr'),forcaMedia:forcas.reduce((n,v)=>n+v,0)/forcas.length,folhaSobreReceita:receitas?folha/receitas:0,arquivoOriginal,arquivoCompactado,formatoArquivo,tipoArquivo,economiaArquivoPct,ano,clube:t.clube,atletas:m.jogadores.length,clubes:financas.length,academias:academias.length,promocoes,dividaTotal:financas.reduce((n,[,f])=>n+f.divida,0),clubesEndividados:financas.filter(([,f])=>f.divida>0).length,receitaTotal:financas.reduce((n,[,f])=>n+f.historico.at(-1).receita,0),salariosTotais:financas.reduce((n,[,f])=>n+f.historico.at(-1).salarios,0),caixaTotal:financas.reduce((n,[,f])=>n+f.saldo,0),bytes:JSON.stringify(c).length}));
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
