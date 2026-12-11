import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarCarreiraTecnico,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico,proximaTemporadaTecnico,aceitarPropostaTecnico,passarAnoDesempregado} from '../src/treinador/tecnico.js';
import {CLUBES} from '../src/dados/data.js';
import {auditarMercadoElencosHistoria,fotografiaVinculosHistoria,fluxosElencosHistoria,detalharSaidasMercadoF8} from '../src/simulacao/auditoriaMercadoElencosHistoria.js';
import {diagnosticarElenco,normalizarPosicao} from '../src/simulacao/profundidadeElenco.js';
import {renovarJogadorTecnico,consultarPromocaoBaseHistoria,promoverBaseHistoria,consultarCompraScoutingHistoria,contratarJogadorTecnico} from '../src/treinador/mercadoTecnico.js';
import {janelaRecrutamentoHistoria} from '../src/treinador/janelaRecrutamentoHistoria.js';
const anos=Number(process.argv[2]||10),origem=process.argv[3]||'direta',seed=process.argv[4]||'A',saida=process.argv[5]||'auditoria/mercado-elencos.json';
const politica=process.argv[6]||'sem-acoes';
assert.ok(['sem-acoes','renovar-vencimentos','renovar-e-formar','gestao-completa'].includes(politica),'Política de auditoria inválida');
assert.ok(Number.isInteger(anos)&&anos>=1&&anos<=30);assert.ok(['direta','legado'].includes(origem));
const base=criarJogador({nome:'Auditoria Elencos '+seed,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'AUDIT-ELENCOS-'+seed});
const perfil={...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null};
const jogador=origem==='legado'?{...perfil,aposentado:true,temporadas:[{ano:perfil.ano-1,clube:'Corinthians',titulos:[]}],legado:{pontos:600}}:perfil;
let c=origem==='legado'?iniciarCarreiraTecnico(jogador):iniciarCarreiraTecnicoDireta(jogador,'equilibrado');
c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);c=prepararElencoTecnico(c);
mkdirSync(new URL('.',new URL('file://'+process.cwd()+'/'+saida)).pathname,{recursive:true});
const relatorio={origem,seed,anos,politica,concluido:false,fotografias:[],acoesGestao:[]};
let anterior=null;
const observar=new Set(['CSA','Confiança']);
function registrar(etapa,ano){
 const audit=auditarMercadoElencosHistoria(c,CLUBES),fluxos=anterior?fluxosElencosHistoria(anterior,c):null;
 const criticos=new Set([...observar,...audit.clubes.filter(x=>x.controlado||x.profissionais<11).map(x=>x.clube),...(relatorio.fotografias.at(-1)?.clubes||[]).filter(x=>x.controlado||x.profissionais<11).map(x=>x.clube)]);
 const rastreio=anterior?detalharSaidasMercadoF8(anterior,c,criticos):[];
 relatorio.fotografias.push({etapa,ano,clubeTreinador:c.tecnico.clube,tipoEquipe:c.tecnico.tipoEquipe??null,...audit,fluxos,rastreio});
 if(rastreio.length)console.log(JSON.stringify({rastreioMercadoF8:true,etapa,ano,clubeTreinador:c.tecnico.clube,saidas:rastreio}));
 writeFileSync(saida,JSON.stringify(relatorio,null,2));
 console.log(JSON.stringify({etapa,ano,resumo:audit.resumo,porControle:audit.porControle,mercado:audit.mercado,piores:audit.clubes.slice(0,5).map(x=>({clube:x.clube,controlado:x.controlado,profissionais:x.profissionais,carencia:x.carenciaPosicional,base:x.base,margem:x.margem})),fluxoMercado:fluxos?.mercado}));
 anterior=fotografiaVinculosHistoria(c);
}
// Apenas na auditoria opcional: representar decisões contratuais humanas por
// meio da mesma função de jogo, sem sobrescrever orçamento ou vínculo.
function renovarVencimentos(ano){
 if(politica==='sem-acoes'||!janelaRecrutamentoHistoria(c.tecnico)?.aberta)return;
 const g=c.tecnico.gestao;
 if(!g?.cadastroUnificado||g.clube!==c.tecnico.clube||g.ano!==c.tecnico.ano)return;
 const candidatos=g.elenco.filter(p=>p.contrato===1&&!p.emprestimo).sort((a,b)=>(b.qualidade??0)-(a.qualidade??0)||String(a.id).localeCompare(String(b.id)));
 for(const p of candidatos){
  const saldoAntes=c.tecnico.gestao.saldo;
  try{
   const novo=renovarJogadorTecnico(c,p.id,3);
   const atleta=novo.tecnico.gestao.elenco.find(x=>x.id===p.id);
   if(atleta?.contrato<=1||!atleta)throw Error('Renovação não comprovada');
   c=novo;relatorio.acoesGestao.push({ano,clube:g.clube,id:p.id,tipo:'renovacao',aceita:true,custo:saldoAntes-c.tecnico.gestao.saldo,contrato:atleta.contrato,salario:atleta.salario});
  }catch(e){relatorio.acoesGestao.push({ano,clube:g.clube,id:p.id,tipo:'renovacao',aceita:false,motivo:e.message});}
 }
}
// Política experimental apenas da auditoria: promover jovens existentes por
// consulta e confirmação reais, priorizando carências e respeitando o teto.
function promoverCarencias(ano){
 if(!['renovar-e-formar','gestao-completa'].includes(politica)||!janelaRecrutamentoHistoria(c.tecnico)?.aberta)return;
 const g=c.tecnico.gestao,a=c.mundo?.academiasV2?.[c.tecnico.clube];
 if(!g?.cadastroUnificado||!a)return;
 const candidatos=(a.candidatos||[]).filter(p=>p.idade>=18&&p.idade<=20&&Number.isFinite(p.ovr)).sort((a,b)=>b.ovr-a.ovr||String(a.id).localeCompare(String(b.id)));
 while(candidatos.length){
  const atual=c.tecnico.gestao;
  const mantidos=atual.elenco.filter(j=>!j.emprestimo&&Number.isInteger(j.contrato)&&j.contrato>1);
  if(mantidos.length>=22||atual.elenco.length>=30)break;
  const d=diagnosticarElenco(mantidos,{contarSecundarias:true});
  candidatos.sort((a,b)=>(d.faltantes[normalizarPosicao(b.posicao)]||0)-(d.faltantes[normalizarPosicao(a.posicao)]||0)||b.ovr-a.ovr||String(a.id).localeCompare(String(b.id)));
  const p=candidatos.shift();
  const q=consultarPromocaoBaseHistoria(c,p.id);
  if(q.status!=='negociavel'){relatorio.acoesGestao.push({ano,clube:g.clube,id:p.id,tipo:'promocao-base',aceita:false,motivo:q.motivo});continue;}
  try{
   const novo=promoverBaseHistoria(c,p.id,{cotacao:q});
   if(!novo.tecnico.gestao.elenco.some(j=>String(j.mundoId??j.id)===String(p.id)))throw Error('Promoção não comprovada');
   c=novo;relatorio.acoesGestao.push({ano,clube:g.clube,id:p.id,tipo:'promocao-base',aceita:true,custo:0,salario:q.salario,contrato:q.contrato});
  }catch(e){relatorio.acoesGestao.push({ano,clube:g.clube,id:p.id,tipo:'promocao-base',aceita:false,motivo:e.message});}
 }
}
// Somente auditoria: depois de renovações e promoções, consultar agentes
// livres existentes para carências reais. Não cria atletas nem aumenta teto.
function contratarLivres(ano){
 if(politica!=='gestao-completa'||!janelaRecrutamentoHistoria(c.tecnico)?.aberta)return;
 const g=c.tecnico.gestao;
 if(!g?.cadastroUnificado||g.clube!==c.tecnico.clube||g.ano!==c.tecnico.ano)return;
 const pool=(c.mundo?.jogadores||[]).filter(p=>!p.clubeNome&&!p.aposentado&&!p.voce&&!p.emprestimo&&p.contrato===0&&p.idade>=18&&p.idade<=35&&Number.isFinite(p.ovr)&&normalizarPosicao(p.posicao));
 let tentativas=0;
 while(pool.length&&tentativas<60){
  const atual=c.tecnico.gestao,permanentes=atual.elenco.filter(j=>!j.emprestimo&&j.contrato>1);
  if(permanentes.length>=22||atual.elenco.length>=30)break;
  const d=diagnosticarElenco(permanentes,{contarSecundarias:true});
  pool.sort((a,b)=>(d.faltantes[normalizarPosicao(b.posicao)]||0)-(d.faltantes[normalizarPosicao(a.posicao)]||0)||b.ovr-a.ovr||String(a.id).localeCompare(String(b.id)));
  const p=pool.shift(),pos=normalizarPosicao(p.posicao);
  if(!d.faltantes[pos])break;
  tentativas++;
  const q=consultarCompraScoutingHistoria(c,p.id);
  const salario=q.salarioExigido??q.salario;
  if(q.status!=='negociavel'||!q.agenteLivre||q.pedido!==0||!Number.isSafeInteger(salario)||salario>q.espacoSalarial){
   relatorio.acoesGestao.push({ano,clube:g.clube,id:p.id,tipo:'contratacao-livre',aceita:false,motivo:q.status==='negociavel'?'Condições de salário ou vínculo incompatíveis':q.motivo});continue;
  }
  try{
   const saldoAntes=atual.saldo,novo=contratarJogadorTecnico(c,p.id,{cotacao:q,valor:0,salario,anos:3,luvas:0});
   if(!novo.tecnico.gestao.elenco.some(j=>String(j.mundoId??j.id)===String(p.id)))throw Error('Contratação não comprovada');
   c=novo;relatorio.acoesGestao.push({ano,clube:g.clube,id:p.id,tipo:'contratacao-livre',aceita:true,custo:saldoAntes-c.tecnico.gestao.saldo,salario,contrato:3});
  }catch(e){relatorio.acoesGestao.push({ano,clube:g.clube,id:p.id,tipo:'contratacao-livre',aceita:false,motivo:e.message});}
 }
}
registrar('inicio',c.tecnico.ano);
for(let i=0;i<anos;i++){
 const ano=c.tecnico.ano;
 if(c.tecnico.fase==='resultado'){
  if(c.tecnico.demitido||c.tecnico.desempregado){
   const p=c.tecnico.propostas?.find(p=>p.tipo!=='selecao');
   if(!p){c=passarAnoDesempregado(c);assert.equal(c.tecnico.ano,ano+1);registrar('fechamento-desempregado',ano);c=JSON.parse(JSON.stringify(c));continue;}
   c=aceitarPropostaTecnico(c,p.nome);
  }
  c=proximaTemporadaTecnico(c);
 }
 c=prepararElencoTecnico(c);renovarVencimentos(ano);promoverCarencias(ano);contratarLivres(ano);registrar('pretemporada',ano);
 c=simularAnoCompletoTecnico(c);
 assert.equal(c.tecnico.fase,'resultado');assert.equal(c.tecnico.ano,ano+1);
 registrar('fechamento',ano);c=JSON.parse(JSON.stringify(c));
}
relatorio.concluido=true;writeFileSync(saida,JSON.stringify(relatorio,null,2));
