import {estadoConvivenciaHistoria} from './convivenciaHistoria.js';
import {registrarAtividadeGestaoF11} from './atividadesProfissionaisF11.js';
import {configurarBolasParadasHistoria} from './rotinasBolasParadasHistoria.js';
import {afinidadeRecrutamentoInstitucional} from './perfilInstitucional.js';
import {podeAlterarFolhaHistoria} from './tetoSalarialHistoria.js';
import {definirFocoIndividualF5} from './focoIndividualF5.js';
import {mercadoFinanceiroHistoria,inicializarOrcamentoMercadoHistoria,contextoFinanceiroOfertasHistoria,conciliarOfertasFinanceirasHistoria} from './financasOfertasHistoria.js';
import {responderImprensaHistoria} from './imprensaHistoria.js';
import {configurarDelegacaoHistoria,configurarDelegacaoEscalacaoHistoria,configurarDelegacaoScoutingHistoria,configurarDelegacaoTrocasHistoria} from './delegacaoHistoria.js';
import {rotaIntermediariaHistoria,dataOperacaoMercadoHistoria} from './rotasMercadoIntermediarioHistoria.js';
import {pedidosSaidaHistoria} from './convivenciaHistoria.js';
import {verificarEntradaMemoriaHistoria,verificarSaidaDisponibilidadeHistoria,inscricaoCopaAposTransferenciaHistoria} from './inscricoesMercadoHistoria.js';
import {sincronizarProjecoesMercadoHistoria} from './sincronizarMercadoHistoria.js';
import {janelaRecrutamentoHistoria,custoDispensaHistoria,janelaIntermediariaAtivaHistoria} from './janelaRecrutamentoHistoria.js';
import {avaliarEmprestimoHistoria,dividirSalarioEmprestimo,folhasSalariaisHistoria,opcaoCompraVigenteHistoria} from './emprestimoHistoria.js';
import {avaliarContratoScoutingHistoria} from './contratoScoutingHistoria.js';
import {condicoesVendaF8} from './condicoesVendaF8.js';
import {termosContrapropostaF8} from './contrapropostaF8.js';
import {cotarObraAcademiaHistoria} from './investimentoAcademiaHistoria.js';
import {atualizarAcademiasV2,promoverJovemBaseV2} from './baseFormacaoV2.js';
import {confirmarCessaoAcademiaUsuarioHistoria} from './mercadoAcademiasHistoria.js';
import {conectarElencoMundo,aplicarNegociacaoMundo,destinoDaVenda,jogadorDaGestao,converterGestaoEconomia,migrarEconomiaMundo,precoPedidoMundo,opcoesLivresHistoria,metadadosGestao} from '../simulacao/elencoUnificado.js';
import {VERSAO_ECONOMIA,valorMercadoEuro,salarioMensalEuro,verbaTransferenciasEuro} from '../simulacao/economia.js';
import {carreiraTecnicoEncerrada} from './longevidadeTecnico.js';
import {cotarComissaoNominalHistoria} from './comissaoNominalHistoria.js';
import {definirContatoComissaoPessoalF7,consultarComissaoPessoalF7} from './comissaoPessoalF7.js';
import {configurarMandatoDiretorF7} from './mandatoDiretorF7.js';
import { comissaoAtivaGestao, propostaComissaoTecnico } from './comissaoTecnico.js';
/* Base de gestão do treinador. Valores em € mil; salários por mês.
   O gerador é próprio, para não consumir a aleatoriedade da simulação existente. */
import { CLUBES, LIGAS } from '../dados/data.js';
import {sorteioTransferencia,escolherEstavel} from '../simulacao/transferenciasMundo.js';
import {diagnosticarElenco} from '../simulacao/profundidadeElenco.js';
import {nacionalidadeNovoAtletaLiga} from '../simulacao/nacionalidadesLiga.js';
import {gerarNomeRegional} from '../simulacao/nomesRegionais.js';
const limitar=(n,min,max)=>Math.max(min,Math.min(max,n));
const mediaElenco=g=>g.elenco.reduce((n,j)=>n+j.qualidade,0)/Math.max(1,g.elenco.length);
const NOMES=['André','Bruno','Caio','Daniel','Eduardo','Felipe','Gabriel','Henrique','Igor','João','Lucas','Matheus'];
const SOBRENOMES=['Almeida','Barbosa','Costa','Dias','Esteves','Ferreira','Gomes','Lima','Mendes','Oliveira','Pereira','Silva'];
export const SETORES_ELENCO = [{id:'GOL',nome:'Goleiros',quantidade:3},{id:'DEF',nome:'Defesa',quantidade:8},{id:'MEI',nome:'Meio-campo',quantidade:8},{id:'ATA',nome:'Ataque',quantidade:5}];
function gerador(semente){
 let n=2166136261;for(const c of String(semente))n=Math.imul(n^c.charCodeAt(0),16777619);
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
}
const ligaDoClube=(clube,liga)=>liga||CLUBES.find(c=>c.nome===clube)?.liga;
/** Recalcula salário e valor (€ mil) de um atleta da gestão na liga do clube. */
const comFinancas=(j,liga)=>({...j,salario:salarioMensalEuro({...j,liga}),valor:valorMercadoEuro({...j,liga})});
function jogador(rng,id,setor,forca,liga){
 const idade=18+Math.floor(rng()*17);
 const qualidade=limitar(Math.round(forca-7+rng()*14),30,95);
 return comFinancas({id,nome:`${NOMES[Math.floor(rng()*NOMES.length)]} ${SOBRENOMES[Math.floor(rng()*SOBRENOMES.length)]}`,setor,idade,qualidade,
  potencial:limitar(qualidade+Math.max(0,28-idade)+Math.floor(rng()*5),qualidade,99),
  contrato:1+Math.floor(rng()*4),origem:'elenco'},liga);
}
/** Aplica cada virada uma única vez. O ano processado acompanha o save. */
export function atualizarGestaoAnual(gestao, anoAlvo,{historiaV2=false}={}){
 const g=structuredClone(gestao);
 if(!Number.isInteger(anoAlvo)||!Number.isInteger(g.ano)||anoAlvo<=g.ano)return g;
 if(anoAlvo-g.ano>(historiaV2&&g.cadastroUnificado?50:40))throw new Error('Intervalo de gestão inválido.');
 for(let ano=g.ano+1;ano<=anoAlvo;ano++){
  const equipe=comissaoAtivaGestao(g);
  const treino=equipe.some(p=>p.id==='preparador')?1:0;
  const observacao=equipe.some(p=>p.id==='olheiro')?2:0;
  if(g.cadastroUnificado)g.bonusBase=observacao;
  if(!g.cadastroUnificado){
  const expirados=g.elenco.filter(j=>j.contrato<=1);
  const base=g.elenco.reduce((n,j)=>n+j.qualidade,0)/Math.max(1,g.elenco.length);
  // A estrutura do clube sustenta a base mesmo após saídas de contrato.
  const referenciaBase=Math.max(base,g.forcaMercado ?? base);
  g.elenco=g.elenco.filter(j=>j.contrato>1).map(j=>{
   const idade=j.idade+1;
   const qualidade=limitar(j.qualidade+(idade<24?1:idade>32?-1:0)+(idade<30?treino:0),30,j.potencial);
   const novo={...j,idade,qualidade,contrato:j.contrato-1};
   return {...novo,valor:valorMercadoEuro({...novo,liga:ligaDoClube(g.clube,g.liga)})};
  });
  for(const j of expirados)g.movimentos.push({tipo:'fim-contrato',jogador:j.id,nome:j.nome,valor:0,ano});
  const rng=gerador(`${g.clube}|${ano}|reposicao-v1`);
  for(const setor of SETORES_ELENCO){
   const faltam=Math.max(0,setor.quantidade-g.elenco.filter(j=>j.setor===setor.id).length);
   for(let i=0;i<faltam;i++){
    let jovem=jogador(rng,`${g.clube}:base:${ano}:${setor.id}:${i}`,setor.id,Math.max(30,referenciaBase-7));
    jovem.idade=18+Math.floor(rng()*3);jovem.contrato=3;jovem.origem='base';
    jovem.qualidade=Math.min(95,jovem.qualidade+observacao);
    jovem.potencial=Math.min(99,jovem.qualidade+10);
    jovem=comFinancas(jovem,ligaDoClube(g.clube,g.liga));g.elenco.push(jovem);
    g.movimentos.push({tipo:'base',jogador:jovem.id,nome:jovem.nome,valor:0,ano});
   }
  }
  }
  if(!(g.financasAno>=ano-1)){
  const aporte=Math.round(g.orcamentoInicial*.7);
  const saldo=g.saldo+Math.min(aporte,Math.max(0,g.orcamentoInicial*2-g.saldo));
  g.movimentos.push({tipo:'verba',valor:saldo-g.saldo,ano});g.saldo=saldo;
  g.tetoSalarial=Math.max(g.tetoSalarial,Math.ceil(g.elenco.reduce((n,j)=>n+j.salario,0)*1.25));
  }
  for(const p of equipe)g.movimentos.push({tipo:'fim-comissao',cargo:p.id,valor:0,ano});
  if(g.comissao)g.comissao=g.comissao.filter(p=>p.ano>=ano);
  g.ano=ano;
 }
 return g;
}
export function criarGestaoTecnico(t){
 if(!t?.clube)throw new Error('Escolha um clube antes de administrar o elenco.');
 if(t.gestao?.versao===1&&t.gestao.clube===t.clube){
  // Saves da economia antiga (R$ mil) são convertidos para euros uma única vez.
  const liga=ligaDoClube(t.clube,t.liga);
  let salva=t.gestao;
  if(salva.economia!==VERSAO_ECONOMIA){
   const elenco=salva.cadastroUnificado?salva.elenco:salva.elenco.map(j=>comFinancas(j,liga));
   salva={...converterGestaoEconomia(salva,salva.elenco.map(j=>({...j,liga})),liga),elenco};
  }
  const g=t.fase==='pretemporada'?atualizarGestaoAnual({...salva,liga},t.ano,{historiaV2:t.modalidade==='historia'&&t.motorTecnicoVersao===2}):structuredClone({...salva,liga});
  g.forcaMercado ??= Number(t.elenco)||50;g.forcaReferencia ??= g.forcaMercado;return g;
 }
 const forca=limitar(Number(t.elenco)||CLUBES.find(c=>c.nome===t.clube)?.forca||50,30,95);
 const liga=ligaDoClube(t.clube,t.liga);
 const rng=gerador(`${t.clube}|${t.ano}|gestao-v1`);const elenco=[];
 for(const setor of SETORES_ELENCO)for(let i=0;i<setor.quantidade;i++)elenco.push(jogador(rng,`${t.clube}:${setor.id}:${i}`,setor.id,forca,liga));
 const folha=elenco.reduce((n,j)=>n+j.salario,0),verba=verbaTransferenciasEuro(elenco);
 return {versao:1,economia:VERSAO_ECONOMIA,clube:t.clube,liga,ano:t.ano,forcaReferencia:forca,forcaMercado:forca,orcamentoInicial:verba,saldo:verba,tetoSalarial:Math.ceil(folha*1.25),elenco,movimentos:[]};
}
export function resumoGestaoTecnico(g){
 const setores=SETORES_ELENCO.map(s=>{const jogadores=g.elenco.filter(j=>j.setor===s.id);return {...s,jogadores:jogadores.length,media:jogadores.length?Math.round(jogadores.reduce((n,j)=>n+j.qualidade,0)/jogadores.length):0};});
 const folhaJogadores=g.folhaJogadoresHistoria??g.elenco.reduce((n,j)=>n+j.salario,0);
 const folhaComissao=comissaoAtivaGestao(g).reduce((n,p)=>n+p.salario,0);
 const folha=folhaJogadores+folhaComissao;
 return {folhaJogadores,folhaComissao,setores,jogadores:g.elenco.length,folha,tetoSalarial:g.tetoSalarial,espacoSalarial:g.tetoSalarial-folha,saldo:g.saldo,...(g.tetoSalarialVersao===2?{metaSalarial:g.metaSalarial,folhaBaseOrcamento:g.folhaBaseOrcamento,margemContingencia:g.margemContingencia,excessoMetaSalarial:Math.max(0,folha-g.metaSalarial)}:{})};
}
export function gerarMercadoTecnico(t){
 const g=criarGestaoTecnico(t);if(g.cadastroUnificado)return g.mercado||[];const rng=gerador(`${g.clube}|${g.ano}|mercado-v1`);
 return SETORES_ELENCO.flatMap(s=>Array.from({length:3},(_,i)=>({...jogador(rng,`mercado:${g.clube}:${g.ano}:${s.id}:${i}`,s.id,g.forcaMercado,g.liga),origem:'mercado'}))).filter(j=>!g.movimentos.some(m=>m.ano===g.ano&&m.jogador===j.id&&(m.tipo==='compra'||m.tipo==='venda')));
}
/** Elencos reais do cadastro; a consulta não cria atletas nem altera o save. */
export function elencoClubeTecnico(c,clube){
 const g=c.tecnico?.gestao;
 if(clube===g?.clube)return g.elenco;
 return (c.mundo?.jogadores||[]).filter(p=>!p.aposentado&&(p.clubeNome||'')===clube).map(p=>({...jogadorDaGestao(p),id:p.id,clubeVendedor:p.clubeNome||null,...precoPedidoMundo(c.mundo,p,g?.forcaMercado,opcoesLivresHistoria(c.tecnico,g)),origem:'mercado'}));
}
function alvoContratacao(c,g,id){
 if(!g.cadastroUnificado)return gerarMercadoTecnico(c.tecnico).find(j=>j.id===id);
 const p=c.mundo?.jogadores.find(p=>!p.aposentado&&p.clubeNome!==g.clube&&String(p.id)===String(id));
 if(!p||(c.tecnico.modalidade==='historia'&&c.tecnico.motorTecnicoVersao===2&&p.voce)||p.emprestimo||g.movimentos.some(m=>m.ano===g.ano&&['compra','venda','emprestimo-entrada','dispensa'].includes(m.tipo)&&String(m.mundoId??m.jogador)===String(p.id)))return null;
 return {...jogadorDaGestao(p),id:p.id,clubeVendedor:p.clubeNome||null,...precoPedidoMundo(c.mundo,p,g.forcaMercado,opcoesLivresHistoria(c.tecnico,g)),origem:'mercado'};
}
function validarJanela(t){
 if(!t?.clube||t.demitido||t.desempregado)throw new Error('Você precisa estar empregado para administrar o elenco.');
 if(t.fase!=='pretemporada'||t.andamento?.jogos||t.andamento?.rodadas||t.copasEmJogo||t.temporadaPausada)throw new Error('Negociações disponíveis apenas antes do início da temporada.');
 if(carreiraTecnicoEncerrada(t))throw new Error('A carreira de treinador já foi encerrada.');
 if(t.modalidade==='historia'&&t.motorTecnicoVersao===2&&!janelaRecrutamentoHistoria(t)?.aberta)throw new Error('Janela de recrutamento fechada.');
}
// Piloto intermediário: atletas livres desde o início da edição.
function livreIntermediarioHistoria(c,id){
 const t=c.tecnico,p=c.mundo?.jogadores?.find(j=>String(j.id)===String(id));
 return p&&!p.aposentado&&!p.voce&&!p.clubeNome&&!p.emprestimo&&p.contrato===0&&
  !(p.movimentos||[]).some(m=>m.ano===t.ano||m.temporada===(c.mundo.temporada||0)+1)&&
  !t.temporadaPausada?.mundo?.memoria?.[String(id)]?p:null;
}
// Piloto de vinculados: ligas com relógio fiscal compatível, sem memória externa a migrar,
// sem transferência anterior nesta edição e com projeção canônica verificável.
function vinculadoIntermediarioHistoria(c,id){
 const t=c.tecnico,p=c.mundo?.jogadores?.find(j=>String(j.id)===String(id)),m=t.temporadaPausada?.mundo;
 if(!p||p.aposentado||p.voce||!p.clubeNome||p.clubeNome===t.clube||p.emprestimo||!Number.isInteger(p.contrato)||p.contrato<1||!m?.mercadoCanonicoHistoria)return null;
 if((p.movimentos||[]).some(x=>x.ano===t.ano||x.temporada===(c.mundo.temporada||0)+1)||!verificarEntradaMemoriaHistoria(t,p).ok)return null;
 if(!rotaIntermediariaHistoria(t,p,{clubeNome:t.clube,liga:t.liga}).ok)return null;
 // Nunca inventar a presença de um clube num calendário externo. Se a
 // origem é externa, exigir o atleta na projeção que será sincronizada.
 if(m.equipes?.some(e=>e.nome===p.clubeNome)&&!m.elencos?.[p.clubeNome]?.some(x=>String(x.id)===String(id)))return null;
 return p;
}
// Liberdade posicional apenas no História v2 com cadastro completo: saves parciais mantêm proteção legada.
export const liberdadePosicionalMercadoHistoria=c=>mercadoFinanceiroHistoria(c?.tecnico)&&c.mundo?.elencosCompletos===true;
/** Consulta de compra no História. Não altera o cadastro, caixa ou RNG. */
export function consultarCompraScoutingHistoria(c,id){
 const t=c?.tecnico,g=t?.gestao;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!g?.cadastroUnificado||g.clube!==t.clube||g.ano!==t.ano)
  return {status:'indisponivel',motivo:'Gestão do clube ainda não está disponível.'};
 const janela=janelaIntermediariaAtivaHistoria(t);
 if(!janela){try{validarJanela(t);}catch(e){return {status:'janela',motivo:e.message};}}
 const livre=janela?livreIntermediarioHistoria(c,id):null;
 const vinculado=janela&&!livre?vinculadoIntermediarioHistoria(c,id):null;
 if(janela&&!livre&&!vinculado)return {status:'janela',motivo:'Nesta janela são elegíveis atletas livres desde o início da edição ou vinculados de ligas com calendário fiscal compatível, projeção verificável, sem pendências físicas ou disciplinares não conciliadas e sem transferência anterior.'};
 const alvo=alvoContratacao(c,g,id);
 if(!alvo||g.elenco.some(j=>String(j.mundoId??j.id)===String(id)))return {status:'indisponivel',motivo:'Atleta indisponível nesta janela.'};
 const origem=alvo.clubeVendedor||null;
 const base={id:String(id),clube:t.clube,ano:t.ano,origem,agenteLivre:alvo.agenteLivre===true,pedido:alvo.valor,salario:alvo.salario,anos:3,
  saldo:g.saldo,espacoSalarial:resumoGestaoTecnico(g).espacoSalarial,...(janela?{janelaIntermediaria:janela.diaFiscal}:{})};
 const bloquear=(status,motivo)=>({...base,status,motivo});
 if(!Number.isFinite(base.pedido)||!Number.isFinite(base.salario)||!Number.isFinite(base.saldo)||!Number.isFinite(base.espacoSalarial))return bloquear('indisponivel','Dados financeiros incompletos.');
 if(alvo.negociavel===false)return bloquear(base.agenteLivre?'contrato':'vendedor',base.agenteLivre?'O atleta sem clube não possui contrato zero confirmado.':'O clube vendedor não aceita negociar este titular.');
 let carenciaVenda=0;
 if(origem){
  const elenco=c.mundo.jogadores.filter(p=>!p.aposentado&&p.clubeNome===origem);
  const antes=diagnosticarElenco(elenco,{contarSecundarias:true}),depois=diagnosticarElenco(elenco.filter(p=>String(p.id)!==String(id)),{contarSecundarias:true});
  carenciaVenda=Math.max(0,depois.totalFaltante-antes.totalFaltante);
 }
 const forcaComprador=t.forcasMundo?.[t.clube]??g.forcaMercado;
 const forcaOrigem=origem?(t.forcasMundo?.[origem]??CLUBES.find(x=>x.nome===origem)?.forca):null;
 // Critérios provisórios de design: diferença esportiva, titularidade e reputação do treinador.
 const queda=Number.isFinite(forcaOrigem)&&Number.isFinite(forcaComprador)?forcaOrigem-forcaComprador:0;
 const reputacao=Number.isFinite(t.reputacao)?t.reputacao:50;
 const interesse=queda>=18&&alvo.titular&&reputacao<80?'baixo':queda>=10?'moderado':'favoravel';
 // Interesse baixo exige salário maior, não bloqueia a apresentação da proposta.
 const condicoes=condicoesVendaF8({pedido:base.pedido,salario:base.salario,livre:base.agenteLivre,titular:alvo.titular,contrato:alvo.contrato,queda,interesse,carencia:carenciaVenda,resistencia:alvo.resistenciaVenda});
 if(!condicoes)return bloquear('indisponivel','Condições de negociação inválidas.');
 if(g.elenco.length>=30)return bloquear('inscricao','Limite de 30 jogadores atingido.');
 if(base.espacoSalarial<base.salario)return bloquear('salario','O salário ultrapassa o teto mensal.');
 const {piso}=condicoes;
 // Mesmo abaixo do piso, o usuário pode apresentar oferta se tiver algum orçamento.
 if(!base.agenteLivre&&base.saldo<1)return bloquear('orcamento','O orçamento não comporta uma proposta de transferência.');
 if(janela&&vinculado){const projetado={...c,mundo:{...c.mundo,jogadores:c.mundo.jogadores.map(p=>String(p.id)===String(id)?{...p,clubeNome:t.clube,liga:t.liga,salario:base.salario}:p)}};const r=sincronizarProjecoesMercadoHistoria(c,projetado,{diaFiscal:janela.diaFiscal});if(!r.ok)return bloquear('janela',r.motivo);}
 return {...base,...condicoes,afinidadeInstitucional:afinidadeRecrutamentoInstitucional(t.clube,alvo.idade),status:'negociavel',interesse,motivo:base.agenteLivre?'Agente livre: taxa de transferência zero. Negocie prazo, salário e eventuais luvas.':condicoes.resistencia==='alta'?'Clube resistente à venda. Envie uma proposta superior; o vendedor e o jogador podem recusar.':'Negociação disponível; você pode oferecer acima do valor de referência.'};
}
function validarOfertaScoutingHistoria(c,id,opcoes){
 const q=consultarCompraScoutingHistoria(c,id);
 if(q.status!=='negociavel')throw new Error(q.motivo);
 const anterior=opcoes?.cotacao;
 if(!anterior||['id','clube','ano','origem','agenteLivre','pedido','salario','piso','interesse','resistencia','ofertaAberta','salarioExigido','janelaIntermediaria'].some(k=>anterior[k]!==q[k]))
  throw new Error('A cotação mudou. Consulte novamente antes de enviar a proposta.');
 const resultado=avaliarContratoScoutingHistoria(q,opcoes);
 if(resultado.status!=='aceita')throw new Error(resultado.motivo);
 return resultado;
}

export function contratarJogadorTecnico(c,id,opcoesScouting=null){
 const anterior=c;c=prepararGestaoTecnico(c);
 const t=c?.tecnico,janela=opcoesScouting?janelaIntermediariaAtivaHistoria(t):null;
 if(!janela)validarJanela(t);const g=criarGestaoTecnico(t);
 if(g.elenco.some(j=>j.id===id))throw new Error('Esse jogador já está no elenco.');
 const alvo=alvoContratacao(c,g,id);if(!alvo)throw new Error('Jogador indisponível no mercado.');
 if(alvo.negociavel===false)throw new Error(alvo.agenteLivre?'O atleta sem clube não possui contrato zero confirmado.':`O ${alvo.clubeVendedor} não negocia um titular com um clube de menor porte.`);
 if(g.elenco.length>=30)throw new Error('O elenco já tem 30 jogadores.');
 // A rota rápida também respeita as condições de agentes livres do História.
 const historia=t.modalidade==='historia'&&t.motorTecnicoVersao===2;
 const termos=opcoesScouting?validarOfertaScoutingHistoria(c,id,opcoesScouting):historia?validarOfertaScoutingHistoria(c,id,{cotacao:consultarCompraScoutingHistoria(c,id),valor:alvo.agenteLivre?0:alvo.valor,salario:alvo.salario,anos:3,luvas:0}):{valor:alvo.valor,salario:alvo.salario,anos:3,luvas:0,custoInicial:alvo.valor};
 const {valor,salario,anos,luvas,custoInicial}=termos;
 if(g.saldo<custoInicial)throw new Error('Orçamento insuficiente para esta contratação.');
 if(resumoGestaoTecnico(g).folha+salario>g.tetoSalarial)throw new Error('A contratação ultrapassa o teto salarial.');
 const gestao={...g,saldo:g.saldo-custoInicial,elenco:[...g.elenco,{...alvo,contrato:anos,salario}],movimentos:[...g.movimentos,{tipo:'compra',jogador:id,mundoId:alvo.mundoId,nome:alvo.nome,valor,moeda:'EUR',ano:g.ano,...(opcoesScouting||historia?{salario,contrato:anos,luvas,custoInicial,custoTotal:termos.custoTotal,...(alvo.agenteLivre?{agenteLivre:true}:{})}:{})}]};
 const novo=aplicarNegociacaoMundo(c,gestao,{tipo:'compra',alvo,valor,...(opcoesScouting||historia?{termosCompra:{anos,salario,luvas}}:{})});
 if(!janela)return novo;
 const r=sincronizarProjecoesMercadoHistoria(anterior,novo,{diaFiscal:janela.diaFiscal});if(!r.ok)throw new Error(r.motivo);
 return {...r.estado,mundo:{...r.estado.mundo,jogadores:r.estado.mundo.jogadores.map(p=>String(p.id)===String(id)?{...p,chegadaIntermediariaHistoria:{ano:t.ano,clube:t.clube,diaFiscal:janela.diaFiscal,...(alvo.clubeVendedor?{origem:alvo.clubeVendedor}:{})}}:p)}};
}
// Venda direta intermediária: proposta determinística de clube elegível.
// Não dispensa terceiros, não traduz relógios nem transfere pendências ativas.
export function consultarVendaIntermediariaHistoria(c,id){
 const t=c?.tecnico,g=t?.gestao,janela=janelaIntermediariaAtivaHistoria(t);
 const falha=(status,motivo)=>({status,motivo});
 if(!janela||!g?.cadastroUnificado)return falha('janela','Venda disponível somente na janela intermediária História.');
 const alvo=g.elenco.find(j=>String(j.mundoId??j.id)===String(id)),p=c.mundo?.jogadores?.find(x=>String(x.id)===String(id));
 if(!alvo||!p||p.clubeNome!==t.clube||p.aposentado||p.voce||p.emprestimo||alvo.emprestimo||!Number.isInteger(p.contrato)||p.contrato<1)return falha('indisponivel','Atleta indisponível para venda.');
 if((p.movimentos||[]).some(x=>x.ano===t.ano||x.temporada===(c.mundo.temporada||0)+1)||g.movimentos.some(x=>x.ano===g.ano&&String(x.mundoId??x.jogador)===String(id)&&['compra','venda','emprestimo-entrada','emprestimo-saida','dispensa','renovacao'].includes(x.tipo)))return falha('movimento','Atleta já negociado nesta edição.');
 if(t.temporadaPausada.mundo.memoria?.[String(id)])return falha('memoria','Memória externa exige conciliação antes da saída.');
 const data=dataOperacaoMercadoHistoria(t);
 const disponivel=verificarSaidaDisponibilidadeHistoria(t,String(id),data);if(!disponivel.ok)return falha('memoria',disponivel.motivo);
 const ativos=c.mundo.jogadores.filter(x=>!x.aposentado&&x.clubeNome===t.clube);
 const d=diagnosticarElenco(ativos,{contarSecundarias:true}),resto=diagnosticarElenco(ativos.filter(x=>String(x.id)!==String(id)),{contarSecundarias:true});
 if(!liberdadePosicionalMercadoHistoria(c)&&resto.totalFaltante>d.totalFaltante)return falha('elenco','A venda compromete a cobertura mínima.');
 const valor=Math.max(1,Math.round(alvo.valor*.8)),salario=alvo.salario;
 if(!Number.isFinite(valor)||!Number.isFinite(salario)||salario<1)return falha('financeiro','Dados financeiros indisponíveis.');
 const porClube=new Map();
 for(const x of c.mundo.jogadores)if(!x.aposentado&&x.clubeNome){if(!porClube.has(x.clubeNome))porClube.set(x.clubeNome,[]);porClube.get(x.clubeNome).push(x);}
 const candidatos=[],ctx=contextoFinanceiroOfertasHistoria(c);
 const pendentes=(g.ofertas?.ano===g.ano?g.ofertas.itens:[]).filter(o=>String(o.mundoId)!==String(id));
 for(const cl of CLUBES){
  const ligaDestino=t.ligasMundo?.[cl.nome]||cl.liga;
  if(cl.nome===t.clube||!rotaIntermediariaHistoria(t,p,{clubeNome:cl.nome,liga:ligaDestino}).ok)continue;
  const elenco=porClube.get(cl.nome)||[];
  // Exigir caixa e teto conhecidos; não usar verba fictícia nem dispensas.
  if(!elenco.length||!ctx.comporta({clube:cl.nome,tipo:'definitiva',valor},alvo,pendentes))continue;
  if((t.copasEmJogo?.campeonatos||[]).some(cp=>cp.fase!=='fim'&&cp.etapa!=='fim'&&Object.hasOwn(cp.forcas||{},cl.nome)&&!inscricaoCopaAposTransferenciaHistoria(cp,p,t.clube).liberado))continue;
  const forca=t.forcasMundo?.[cl.nome]??cl.forca;
  if(Number.isFinite(forca)&&Math.abs(forca-p.ovr)>22)continue;
  const projetado={...c,mundo:{...c.mundo,jogadores:c.mundo.jogadores.map(x=>String(x.id)===String(id)?{...x,clubeNome:cl.nome,liga:ligaDestino}:x)}};
  const sincronizado=sincronizarProjecoesMercadoHistoria(c,projetado,{diaFiscal:janela.diaFiscal});
  if(!sincronizado.ok)continue;
  const necessidade=diagnosticarElenco(elenco,{contarSecundarias:true}).faltantes[p.posicao]||0;
  candidatos.push({nome:cl.nome,liga:ligaDestino,prioridade:necessidade*100+Math.max(0,26-elenco.length)*2-Math.abs((forca??60)-p.ovr)*3});
 }
 candidatos.sort((a,b)=>b.prioridade-a.prioridade||a.nome.localeCompare(b.nome));
 const escolhido=candidatos[0],destino=escolhido?.nome;
 if(!destino)return falha('destino','Nenhum clube elegível apresentou proposta viável.');
 return {status:'negociavel',motivo:'Venda definitiva, sem dispensas de terceiros.'+(resto.totalFaltante>d.totalFaltante?' Atenção: a saída pode exigir improvisação ou base.':''),id:String(id),clube:t.clube,ano:t.ano,diaFiscal:janela.diaFiscal,destino,liga:escolhido.liga,valor,salario,contrato:3};
}
export function venderIntermediariaHistoria(c,id,{cotacao}={}){
 const q=consultarVendaIntermediariaHistoria(c,id);
 if(q.status!=='negociavel')throw Error(q.motivo);
 if(!cotacao||cotacao.status!=='negociavel'||['id','clube','ano','diaFiscal','destino','liga','valor','salario','contrato'].some(k=>cotacao[k]!==q[k]))throw Error('A proposta mudou. Consulte novamente.');
 const t=c.tecnico,g=t.gestao,alvo=g.elenco.find(x=>String(x.mundoId??x.id)===q.id);
 const gestao={...g,saldo:g.saldo+q.valor,elenco:g.elenco.filter(x=>x!==alvo),listaTransferencia:(g.listaTransferencia||[]).filter(x=>String(x)!==q.id),...(g.ofertas?{ofertas:{...g.ofertas,itens:g.ofertas.itens.map(o=>String(o.mundoId)===q.id&&o.status==='pendente'?{...o,status:'encerrada'}:o)}}:{}),movimentos:[...g.movimentos,{tipo:'venda',jogador:alvo.id,mundoId:alvo.mundoId,nome:alvo.nome,valor:q.valor,moeda:'EUR',ano:q.ano,destino:q.destino,diaFiscal:q.diaFiscal}]};
 const novo=aplicarNegociacaoMundo(c,gestao,{tipo:'venda',alvo,destino:{nome:q.destino,liga:q.liga,dispensarIds:[]},valor:q.valor});
 const r=sincronizarProjecoesMercadoHistoria(c,novo,{diaFiscal:q.diaFiscal});if(!r.ok)throw Error(r.motivo);
 return {...r.estado,mundo:{...r.estado.mundo,jogadores:r.estado.mundo.jogadores.map(p=>String(p.id)===q.id?{...p,chegadaIntermediariaHistoria:{ano:q.ano,clube:q.destino,origem:q.clube,diaFiscal:q.diaFiscal}}:p)}};
}

export function venderJogadorTecnico(c,id){
 c=prepararGestaoTecnico(c);
 const t=c?.tecnico;validarJanela(t);const g=criarGestaoTecnico(t);const alvo=g.elenco.find(j=>j.id===id);
 if(!alvo)throw new Error('Jogador não encontrado no elenco.');
 if(alvo.emprestimo)throw new Error('Atleta emprestado: ele volta ao clube dono ao fim da temporada.');
 const minimo={GOL:2,DEF:4,MEI:4,ATA:2};
 if(!liberdadePosicionalMercadoHistoria(c)&&g.elenco.filter(j=>j.setor===alvo.setor).length<=minimo[alvo.setor])throw new Error('A venda deixaria o setor sem jogadores suficientes.');
 const valor=Math.round(alvo.valor*.8);
 const destino=g.cadastroUnificado?destinoDaVenda(c,alvo):null;
 const gestao={...g,saldo:g.saldo+valor,elenco:g.elenco.filter(j=>j.id!==id),movimentos:[...g.movimentos,{tipo:'venda',jogador:id,mundoId:alvo.mundoId,nome:alvo.nome,valor,moeda:'EUR',ano:g.ano,...(destino?{destino:destino.nome}:{})}]};
 return aplicarNegociacaoMundo(c,gestao,{tipo:'venda',alvo,destino});
}

/** Consulta de rescisão sem mutação. Valores em € mil. */
export function consultarDispensaHistoria(c,id){
 const t=c?.tecnico,g=t?.gestao,janel=janelaRecrutamentoHistoria(t);
 if(!janel?.gestaoPronta)return {status:'indisponivel',motivo:'Gestão do clube indisponível.'};
 if(!janel.aberta)return {status:'janela',motivo:janel.motivo};
 const j=g.elenco.find(p=>String(p.mundoId??p.id)===String(id));
 const p=c.mundo?.jogadores?.find(p=>String(p.id)===String(id)&&!p.aposentado&&p.clubeNome===t.clube);
 if(!j||!p||j.emprestimo||p.emprestimo||p.voce)return {status:'indisponivel',motivo:'Atleta indisponível para rescisão.'};
 const custo=custoDispensaHistoria(j);
 if(custo===null)return {status:'indisponivel',motivo:'Dados contratuais incompletos.'};
 const base={id:String(id),clube:t.clube,ano:t.ano,custo,salario:j.salario,contrato:j.contrato,saldo:g.saldo};
 const bloquear=(status,motivo)=>({...base,status,motivo});
 if(g.movimentos.some(m=>m.ano===g.ano&&['compra','venda','emprestimo-entrada','dispensa','renovacao'].includes(m.tipo)&&String(m.mundoId??m.jogador)===String(id)))return bloquear('movimento','O atleta já foi negociado nesta janela.');
 const atuais=g.elenco.map(a=>({...a,ovr:a.qualidade??a.ovr}));
 const antes=diagnosticarElenco(atuais,{contarSecundarias:true}),depois=diagnosticarElenco(atuais.filter(a=>String(a.mundoId??a.id)!==String(id)),{contarSecundarias:true});
 if(!liberdadePosicionalMercadoHistoria(c)&&depois.totalFaltante>antes.totalFaltante)return bloquear('elenco','A saída compromete a cobertura mínima do elenco.');
 if(!Number.isFinite(g.saldo)||custo>g.saldo)return bloquear('orcamento','Orçamento insuficiente para a indenização contratual.');
 return {...base,status:'negociavel',motivo:'Rescisão mediante indenização integral do salário restante.'+(depois.totalFaltante>antes.totalFaltante?' Atenção: o elenco poderá precisar de improvisação ou da base.':'')};
}
export function dispensarJogadorHistoria(c,id,opcoes={}){
 c=prepararGestaoTecnico(c);
 const t=c.tecnico,g=t.gestao,q=consultarDispensaHistoria(c,id),anterior=opcoes.cotacao;
 if(q.status!=='negociavel')throw new Error(q.motivo);
 if(!anterior||['id','clube','ano','custo','salario','contrato'].some(k=>q[k]!==anterior[k]))throw new Error('A cotação mudou. Consulte novamente.');
 const alvo=g.elenco.find(j=>String(j.mundoId??j.id)===String(id));
 const gestao={...g,saldo:g.saldo-q.custo,elenco:g.elenco.filter(j=>j!==alvo),
  listaTransferencia:(g.listaTransferencia||[]).filter(x=>String(x)!==String(id)),
  ...(g.ofertas?{ofertas:{...g.ofertas,itens:g.ofertas.itens.map(o=>String(o.mundoId)===String(id)&&o.status==='pendente'?{...o,status:'encerrada'}:o)}}:{}),
  movimentos:[...g.movimentos,{tipo:'dispensa',jogador:alvo.id,mundoId:alvo.mundoId,nome:alvo.nome,valor:q.custo,indenizacao:q.custo,moeda:'EUR',ano:g.ano}]};
 return aplicarNegociacaoMundo(c,gestao,{tipo:'dispensa',alvo,valor:q.custo});
}

/** Proposta exibida na confirmação; valores em € mil. */
// Renovação negociada (ideia vinda do LigaFoot). Sem opções, mantém a regra antiga
// (+10% de salário e luvas de dois salários). Com opções:
// - papel combinado: como titular o atleta aceita menos (−5%), como reserva pede mais (+8%);
// - idade: veterano (31+) aceita menos por contrato longo (3+ anos); jovem (até 23) pede mais por 4+ anos;
// - troca de salário por luvas: −10/−20/−30% no salário, pagos na assinatura (90% do total que deixaria de pagar);
// - salário oferecido: o atleta aceita a partir do mínimo; o nível mostra o quanto a oferta agrada.
export const PAPEIS_RENOVACAO_TECNICO=Object.freeze({titular:.95,rotacao:1,reserva:1.08});
export const LUVAS_RENOVACAO_TECNICO=Object.freeze([0,10,20,30]);
export function propostaRenovacaoTecnico(j,anos=3,opcoes=null){
 if(!Number.isInteger(anos)||anos<1||anos>5)throw new Error('Escolha um contrato de 1 a 5 anos.');
 const salario=Math.ceil(j.salario*1.1);
 if(!opcoes)return {salario,luvas:salario*2,contrato:anos};
 const {papel=null,luvasPct=0,salario:oferta=null}=opcoes;
 if(papel!==null&&!Object.hasOwn(PAPEIS_RENOVACAO_TECNICO,papel))throw new Error('Papel combinado inválido.');
 if(!LUVAS_RENOVACAO_TECNICO.includes(luvasPct))throw new Error('Troca por luvas inválida.');
 const idade=Number.isFinite(j.idade)?j.idade:26;
 const fatorIdade=idade>=31&&anos>=3?.97:idade<=23&&anos>=4?1.03:1;
 const pedido=Math.ceil(salario*(papel?PAPEIS_RENOVACAO_TECNICO[papel]:1)*fatorIdade);
 const minimo=Math.ceil(pedido*(1-luvasPct/100));
 const proposto=Number.isFinite(oferta)&&oferta>0?Math.round(oferta):minimo;
 const troca=Math.round((pedido-minimo)*12*anos*.9);
 const razao=proposto/minimo;
 const nivel=razao<.9?'baixissimo':razao<1?'baixo':razao<1.05?'medio':razao<1.15?'medio-alto':'alto';
 return {salario:proposto,luvas:salario*2+troca,luvasTroca:troca,contrato:anos,papel,pedido,minimo,aceita:proposto>=minimo,nivel};
}
export function renovarJogadorTecnico(c,id,anos=3,{intermediaria=false}={}){
 // A tela pode mandar a negociação completa ({anos,papel,luvasPct,salario}) no lugar dos anos.
 const opcoes=anos&&typeof anos==='object'?{papel:anos.papel??null,luvasPct:anos.luvasPct??0,salario:anos.salario??null}:null;
 if(opcoes)anos=anos.anos??3;
 const anterior=c;c=prepararGestaoTecnico(c);
 const t=c?.tecnico,j=intermediaria?janelaIntermediariaAtivaHistoria(t):null;
 if(intermediaria&&!j)throw new Error('Janela intermediária de renovação indisponível.');
 if(!j)validarJanela(t);const g=criarGestaoTecnico(t);
 const alvo=g.elenco.find(j=>j.id===id);
 if(!alvo)throw new Error('Jogador não encontrado no elenco.');
 if(t.modalidade==='historia'&&t.motorTecnicoVersao===2&&alvo.emprestimo)throw new Error('Somente o clube proprietário pode renovar o contrato do atleta emprestado.');
 if(alvo.contrato>2)throw new Error('A renovação fica disponível nos últimos dois anos de contrato.');
 if(g.movimentos.some(m=>m.tipo==='renovacao'&&m.jogador===id&&m.ano===g.ano))throw new Error('Esse contrato já foi renovado nesta janela.');
 const proposta=propostaRenovacaoTecnico(alvo,anos,opcoes);
 if(opcoes&&!proposta.aceita)throw new Error(`${alvo.nome} recusou: pede pelo menos ${proposta.minimo} mil por mês.`);
 if(g.saldo<proposta.luvas)throw new Error('Orçamento insuficiente para pagar as luvas.');
 const folhaAtual=resumoGestaoTecnico(g).folha,folhaProjetada=folhaAtual-alvo.salario+proposta.salario;
 if(mercadoFinanceiroHistoria(t)?!podeAlterarFolhaHistoria(folhaAtual,folhaProjetada,g.tetoSalarial):folhaProjetada>g.tetoSalarial)throw new Error('A renovação ultrapassa o teto salarial.');
 const gestao={...g,saldo:g.saldo-proposta.luvas,
  elenco:g.elenco.map(j=>j.id===id?{...j,salario:proposta.salario,contrato:proposta.contrato}:j),
  movimentos:[...g.movimentos,{tipo:'renovacao',jogador:id,nome:alvo.nome,valor:proposta.luvas,moeda:'EUR',salario:proposta.salario,contrato:proposta.contrato,ano:g.ano,...(proposta.papel?{papel:proposta.papel}:{})}]};
 let novo=aplicarNegociacaoMundo(c,gestao,{tipo:'renovacao',alvo});
 // Papel combinado entra na convivência (cobrança de minutos) quando o modo História está ativo.
 if(proposta.papel)novo=combinarPapelRenovacaoHistoria(novo,alvo,proposta.papel);
 if(!j)return novo;
 const r=sincronizarProjecoesMercadoHistoria(anterior,novo,{diaFiscal:j.diaFiscal});if(!r.ok)throw new Error(r.motivo);return r.estado;
}

function combinarPapelRenovacaoHistoria(c,alvo,papel){
 const t=c.tecnico,s=estadoConvivenciaHistoria(t);
 if(!s)return c;
 const chave=String(alvo.mundoId??alvo.id);
 const existe=s.acordos.find(a=>a.id===chave);
 const acordos=existe?s.acordos.map(a=>a.id===chave?{...a,papel,jogos:[],conversa:false,renovacao:{ano:s.ano}}:a):[...s.acordos,{id:chave,papel,jogos:[],conversa:false,renovacao:{ano:s.ano}}].slice(0,30);
 return {...c,tecnico:{...t,convivenciaHistoria:{...s,acordos}}};
}
export function contratarComissaoTecnico(c,id){
 c=prepararGestaoTecnico(c);
 const t=c?.tecnico;validarJanela(t);const g=criarGestaoTecnico(t);
 const ativos=comissaoAtivaGestao(g),proposta=propostaComissaoTecnico(g,id);
 if(ativos.some(p=>p.id===id))throw new Error('Este cargo já está contratado nesta temporada.');
 if(g.saldo<proposta.custo)throw new Error('Orçamento insuficiente para o contrato da comissão.');
 if(resumoGestaoTecnico(g).folha+proposta.salario>g.tetoSalarial)throw new Error('A contratação ultrapassa o teto salarial.');
 const gestao={...g,saldo:g.saldo-proposta.custo,
  comissao:[...ativos,{id,ano:g.ano,salario:proposta.salario,custo:proposta.custo}],
  movimentos:[...g.movimentos,{tipo:'comissao',cargo:id,nome:proposta.nome,valor:proposta.custo,moeda:'EUR',ano:g.ano}]};
 return aplicarNegociacaoMundo(c,gestao);
}

/** Materializa saves antigos sem recriar a gestão a cada acesso. */
export function prepararGestaoTecnico(c){
 const t=c?.tecnico;
 if(!t?.clube||t.tipoEquipe==='selecao'||t.demitido||t.desempregado||t.fase!=='pretemporada')return c;
 if(c.mundo?.jogadores&&c.mundo.economia!==VERSAO_ECONOMIA)c={...c,mundo:migrarEconomiaMundo(c.mundo)};
 const salva=c.mundo?.gestoesClubes?.[t.clube];
 const referencia=salva&&t.gestao?.clube!==t.clube?{...t,gestao:{...salva,elenco:c.mundo.jogadores.filter(p=>!p.aposentado&&p.clubeNome===t.clube).map(p=>jogadorDaGestao(p))}}:t;
 const gestao=criarGestaoTecnico(referencia);
 const fin=t.motorTecnicoVersao===2?c.mundo?.financasClubesV2?.[t.clube]:null;
 if(fin){gestao.saldo=Math.max(0,c.mundo.caixaClubes?.[t.clube]??fin.saldo);gestao.orcamentoInicial=fin.saldo;gestao.tetoSalarial=fin.tetoSalarial;gestao.financasAno=fin.ultimoAno;}
 if(mercadoFinanceiroHistoria(t)&&Number.isFinite(c.mundo?.caixaClubes?.[t.clube]))gestao.saldo=Math.max(0,c.mundo.caixaClubes[t.clube]);
 else if(!fin&&c.mundo&&!salva&&(!t.gestao?.cadastroUnificado||t.gestao.clube!==t.clube))gestao.saldo+=c.mundo.receitasMercado?.[t.clube]||0;
 const virada=t.gestao?.versao===1&&t.gestao.clube===t.clube&&gestao.ano>t.gestao.ano;
 const delta=virada?mediaElenco(gestao)-mediaElenco(t.gestao):0;
 gestao.ajusteNumerico=t.gestao?.clube===t.clube?(t.gestao.ajusteNumerico||0)+delta:0;
 if(salva&&t.gestao?.clube!==t.clube)gestao.forcaReferencia=Number(t.elenco)||gestao.forcaReferencia;
 const novo={...c,tecnico:{...t,gestao,elenco:limitar((Number(t.elenco)||50)+delta,10,95)}};
 if(!c.mundo?.jogadores)return novo;
 const legado=!!t.gestao&&!t.gestao.cadastroUnificado&&t.gestao.clube===t.clube;
 let unido=conectarElencoMundo(novo,gestao,{legado});
 const g=unido.tecnico.gestao;
 if(g.baseIntegradaAno!==g.ano&&t.motorTecnicoVersao===2&&!legado){
  const clube={nome:g.clube,liga:t.liga||g.liga,forca:g.forcaMercado,forcaInstitucional:CLUBES.find(c=>c.nome===g.clube)?.forca??g.forcaMercado};
  const base=atualizarAcademiasV2({jogadores:unido.mundo.jogadores,clubes:[clube],academias:unido.mundo.academiasV2,ano:g.ano,historia:t.modalidade==='historia',promocaoAutomatica:t.modalidade!=='historia'});
  unido=conectarElencoMundo({...unido,mundo:{...unido.mundo,jogadores:base.jogadores,academiasV2:base.academias}},{...g,baseIntegradaAno:g.ano});
 }else if(g.baseIntegradaAno!==g.ano){
  const rng=gerador(`${g.clube}|${g.ano}|base-unificada`),novos=[];
  // Só promove atletas para cobrir carências reais por posição (22 vagas
  // mínimas), nunca para deixar todo elenco artificialmente em 24 ou 30.
  if(!legado){
   const faltantes=diagnosticarElenco(unido.mundo.jogadores,
     {clubeNome:g.clube,contarSecundarias:true}).faltantes;
   const liga=t.liga||CLUBES.find(cl=>cl.nome===g.clube)?.liga;
   for(const [posicao,quantidade] of Object.entries(faltantes)){
    const setor=posicao==='GOL'?'GOL':['LD','LE','ZAG'].includes(posicao)?'DEF':
     ['VOL','MC','MEI'].includes(posicao)?'MEI':'ATA';
    for(let i=0;i<quantidade;i++){
     const jovem=jogador(rng,`base:${g.clube}:${g.ano}:${posicao}:${i}`,setor,Math.max(30,g.forcaMercado-7),liga);
     const nac=nacionalidadeNovoAtletaLiga(liga,rng);
     jovem.qualidade=Math.min(95,jovem.qualidade+(g.bonusBase||0));
     const potencialJovem=Math.min(99,jovem.qualidade+10);
     const financas={qualidade:jovem.qualidade,idade:18,potencial:potencialJovem,contrato:3,liga};
     jovem.salario=salarioMensalEuro(financas);
     novos.push({...jovem,nome:gerarNomeRegional(nac,rng),idade:18,economia:VERSAO_ECONOMIA,
      potencial:potencialJovem,valor:valorMercadoEuro(financas),
      ovr:jovem.qualidade,posicao,nac,clubeNome:g.clube,clubeOrigem:g.clube,
      liga,picoIdade:28,contrato:3,origem:'base',aposentado:false,
      jogos:0,gols:0,assist:0,carreira:{jogos:0,gols:0,assist:0,temporadas:0}});
    }
   }
  }
  const elenco=[...g.elenco,...novos.map(p=>jogadorDaGestao(p))],atual={...g,elenco,baseIntegradaAno:g.ano,...(!fin&&!legado&&!salva&&(!t.gestao?.cadastroUnificado||t.gestao.clube!==t.clube)?{tetoSalarial:Math.ceil(elenco.reduce((n,j)=>n+j.salario,0)*1.25)}:{})};
  unido=conectarElencoMundo({...unido,mundo:{...unido.mundo,jogadores:[...unido.mundo.jogadores,...novos]}},atual);
 }
 return sincronizarOfertasTecnico(inicializarOrcamentoMercadoHistoria(unido));
}
/* ===================== OFERTAS E EMPRÉSTIMOS =====================
   Inspirado no Football Manager: na janela da pré-temporada, clubes que podem
   pagar e precisam do perfil fazem propostas pelos seus atletas. Colocar um
   jogador na lista de transferências atrai mais ofertas, mas com valores menores.
   Decisões estáveis por janela: recarregar o jogo não sorteia de novo. */
const MINIMO_SETOR={GOL:2,DEF:4,MEI:4,ATA:2};
const idAtleta=j=>String(j.mundoId??j.id);
const ligaAtual=(t,nome,padrao)=>t.ligasMundo?.[nome]||padrao;

/** Propostas da IA pelos atletas do elenco nesta janela (sem status). */
export function gerarOfertasTecnico(c,{apenas=null}={}){
 const t=c.tecnico,g=t?.gestao;
 if(!g?.cadastroUnificado||!c.mundo?.jogadores||t.tipoEquipe==='selecao')return [];
 const listados=new Set((g.listaTransferencia||[]).map(String)),pedidos=new Set(pedidosSaidaHistoria(t).map(p=>p.id));
 const media=g.elenco.reduce((n,j)=>n+j.qualidade,0)/Math.max(1,g.elenco.length);
 const ocupacao=new Map();for(const p of c.mundo.jogadores)if(!p.aposentado&&p.clubeNome)ocupacao.set(p.clubeNome,(ocupacao.get(p.clubeNome)||0)+1);
 const forcaClube=Number(t.elenco)||g.forcaMercado||60;
 const caixa=cl=>c.mundo.caixaClubes?.[cl.nome]??Math.round(valorMercadoEuro({ovr:cl.forca,idade:26,liga:cl.liga,contrato:3})*25*.2);
 const ofertas=[],ctx=mercadoFinanceiroHistoria(t)?contextoFinanceiroOfertasHistoria(c):null;
 const existentes=g.ofertas?.ano===g.ano?g.ofertas.itens:[];
 const pendentes=existentes.filter(o=>o.status==='pendente');
 for(const j of g.elenco){
  if(j.emprestimo||apenas!==null&&idAtleta(j)!==String(apenas))continue;
  const id=idAtleta(j),listado=listados.has(id),pedido=pedidos.has(id);
  const destaque=Math.max(0,Math.min(.25,(j.qualidade-media)*.03));
  const promessa=j.idade<=23&&(j.potencial??j.qualidade)-j.qualidade>=6?.08:0;
  if(sorteioTransferencia(g.ano,g.clube,id,'interesse')>=(listado?.9:pedido?.8:.1+destaque+promessa))continue;
  const jovemSemEspaco=j.idade<=22&&j.qualidade<media-2;
  const emprestimo=!pedido&&jovemSemEspaco&&(!(t.modalidade==='historia'&&t.motorTecnicoVersao===2)||j.contrato>=2)&&sorteioTransferencia(g.ano,g.clube,id,'tipo')<.6;
  const candidatos=CLUBES.map(cl=>({...cl,liga:ligaAtual(t,cl.nome,cl.liga)})).filter(cl=>cl.nome!==g.clube&&!LIGAS[cl.liga]?.naoJogavel&&(ocupacao.get(cl.nome)||0)<30&&(emprestimo
   ?cl.forca<=forcaClube-3&&cl.forca>=j.qualidade-6
   :cl.forca>=j.qualidade-10&&cl.forca<=j.qualidade+8&&(ctx?(ctx.disponivel(cl.nome,[...pendentes,...ofertas])?.caixa??0):caixa(cl))*.6>=j.valor*.7));
  for(let n=0;n<(listado||pedido?2:1)&&candidatos.length;n++){
   const cl=escolherEstavel(candidatos,g.ano,id,'clube',n);candidatos.splice(candidatos.indexOf(cl),1);
   const s=sorteioTransferencia(g.ano,id,cl.nome,'valor');
   // Sondagens espontâneas pagam ágio para convencer; atletas listados atraem ofertas abaixo do valor.
   const verba=ctx?(ctx.disponivel(cl.nome,[...pendentes,...ofertas])?.caixa??0):caixa(cl);
   const valor=emprestimo?0:Math.min(Math.floor(verba*.6),Math.round(j.valor*(listado?.7+.3*s:pedido?.8+.25*s:.95+.35*s)));
   const proposta={id:`${g.ano}|${id}|${cl.nome}`,mundoId:id,nome:j.nome,setor:j.setor,idade:j.idade,qualidade:j.qualidade,
    clube:cl.nome,liga:cl.liga,tipo:emprestimo?'emprestimo':'definitiva',valor,valorMercado:j.valor,
    ...(emprestimo?{salarioPago:sorteioTransferencia(g.ano,id,cl.nome,'salario')<.5?100:50}:{}),...(pedido?{motivo:'pedido-saida'}:{}),status:'pendente'};
   if(ctx&&(existentes.some(o=>o.id===proposta.id)||!emprestimo&&valor<=0||!ctx.comporta(proposta,j,[...pendentes,...ofertas]))){n--;continue;}
   ofertas.push(proposta);
  }
 }
 return ofertas.sort((a,b)=>Number(b.motivo==='pedido-saida')-Number(a.motivo==='pedido-saida')||b.valor-a.valor||a.nome.localeCompare(b.nome,'pt-BR')).slice(0,12);
}
/** Mantém decisões já tomadas e acrescenta novas ofertas da mesma janela. */
export function sincronizarOfertasTecnico(c,{apenas=null}={}){
 const reconciliado=conciliarOfertasFinanceirasHistoria(c);
 if(reconciliado!==c&&reconciliado.tecnico?.gestao)c=comGestao(reconciliado,reconciliado.tecnico.gestao);
 const t=c?.tecnico,g=t?.gestao;
 if(!g?.cadastroUnificado||t.fase!=='pretemporada')return c;
 // As propostas espontâneas chegam uma vez por janela; depois, só listar um atleta atrai novas.
 if(g.ofertas?.ano===g.ano&&!apenas)return c;
 const atuais=g.ofertas?.ano===g.ano?g.ofertas.itens:[];
 const novas=gerarOfertasTecnico(c,{apenas}).filter(o=>!atuais.some(a=>a.id===o.id)&&(!apenas||String(o.mundoId)===String(apenas)));
 if(!novas.length&&g.ofertas?.ano===g.ano)return c;
 return comGestao(c,{...g,ofertas:{ano:g.ano,itens:[...atuais,...novas]}});
}
/** Ofertas que ainda podem ser respondidas: atleta no elenco e proposta em aberto. */
export function ofertasPendentesTecnico(g){
 if(!g?.ofertas||g.ofertas.ano!==g.ano)return [];
 const ids=new Set(g.elenco.map(idAtleta));
 return g.ofertas.itens.filter(o=>o.status==='pendente'&&ids.has(String(o.mundoId)));
}
/** Atualiza a gestão do técnico e a cópia guardada no mundo. */
const comGestao=(c,g)=>({...c,tecnico:{...c.tecnico,gestao:g},...(c.mundo?.gestoesClubes?.[g.clube]?{mundo:{...c.mundo,gestoesClubes:{...c.mundo.gestoesClubes,[g.clube]:metadadosGestao(g)}}}:{})});
const comOferta=(g,id,mudar)=>({...g,ofertas:{...g.ofertas,itens:g.ofertas.itens.map(o=>o.id===id?mudar(o):o)}});

/** Coloca ou tira o atleta da lista de transferências (atrai ofertas nesta janela). */
export function alternarListaTecnico(c,id){
 c=prepararGestaoTecnico(c);const t=c.tecnico;validarJanela(t);const g=criarGestaoTecnico(t);
 const j=g.elenco.find(x=>idAtleta(x)===String(id)||x.id===id);if(!j)throw new Error('Jogador não encontrado no elenco.');
 if(j.emprestimo)throw new Error('Atleta emprestado não pode ser listado.');
 const lista=new Set((g.listaTransferencia||[]).map(String)),chaveJ=idAtleta(j);
 if(lista.has(chaveJ))lista.delete(chaveJ);else lista.add(chaveJ);
 return lista.has(chaveJ)?sincronizarOfertasTecnico(comGestao(c,{...g,listaTransferencia:[...lista]}),{apenas:chaveJ}):comGestao(c,{...g,listaTransferencia:[...lista]});
}

/** Aceitar, recusar ou contrapropor (pedido de +15% ou +30%) uma oferta. */
export function responderOfertaTecnico(c,idOferta,acao,pedido=1.15){
 c=prepararGestaoTecnico(c);const t=c.tecnico;validarJanela(t);let g=criarGestaoTecnico(t);
 const o=ofertasPendentesTecnico(g).find(x=>x.id===idOferta);
 if(!o){if(mercadoFinanceiroHistoria(t)&&g.ofertas?.itens.some(x=>x.id===idOferta&&x.status==='retirada'&&x.motivoRetirada))return {...c,respostaOferta:'retirada'};throw new Error('Esta oferta não está mais disponível.');}
 if(acao==='recusar'){g=comOferta(g,o.id,x=>({...x,status:'recusada'}));return aplicarNegociacaoMundo(c,g);}
 if(acao==='contraproposta'){
  if(o.tipo!=='definitiva')throw new Error('Empréstimos não aceitam contraproposta de valor.');
  if(o.contraproposta)throw new Error('O clube já respondeu à sua contraproposta.');
  const historia=mercadoFinanceiroHistoria(t),listado=(g.listaTransferencia||[]).map(String).includes(String(o.mundoId));
  const termos=termosContrapropostaF8(o,pedido,{historia,listado});
  if(!termos)throw new Error('Informe um valor inteiro superior à proposta original, em milhares de euros.');
  const novoValor=termos.valor,ctx=historia?contextoFinanceiroOfertasHistoria(c):null;
  const viavel=!ctx||ctx.comporta({...o,valor:novoValor},ctx.atletas.get(String(o.mundoId)),g.ofertas.itens,o.id);
  const aceita=viavel&&sorteioTransferencia(g.ano,o.id,'contraproposta',termos.chave)<termos.chance;
  g=comOferta(g,o.id,x=>({...x,...(aceita?{valor:novoValor,contraproposta:'aceita'}:{status:'retirada',contraproposta:'recusada'}),...(historia?{valorOriginal:x.valor,valorContraproposta:novoValor}:{})}));
  return {...aplicarNegociacaoMundo(c,g),respostaOferta:aceita?'aceita':'recusada'};
 }
 if(acao!=='aceitar')throw new Error('Resposta inválida.');
 const j=g.elenco.find(x=>idAtleta(x)===String(o.mundoId));
 if(!j)throw new Error('Jogador não encontrado no elenco.');
 if(!liberdadePosicionalMercadoHistoria(c)&&g.elenco.filter(x=>x.setor===j.setor).length<=MINIMO_SETOR[j.setor])throw new Error('A saída deixaria o setor sem jogadores suficientes.');
 if(t.modalidade==='historia'&&t.motorTecnicoVersao===2){
  const antes=diagnosticarElenco(g.elenco,{contarSecundarias:true}),depois=diagnosticarElenco(g.elenco.filter(x=>x!==j),{contarSecundarias:true});
  if(!liberdadePosicionalMercadoHistoria(c)&&depois.totalFaltante>antes.totalFaltante)throw new Error('A saída compromete a cobertura mínima por posição.');
  const ctx=contextoFinanceiroOfertasHistoria(c);
  if(!ctx.comporta(o,j,g.ofertas.itens,o.id)){g=comOferta(g,o.id,x=>({...x,status:'retirada',motivoRetirada:'capacidade-financeira-ou-inscricao'}));return {...aplicarNegociacaoMundo(c,g),respostaOferta:'retirada'};}
  const destinoAtual=c.mundo.jogadores.filter(p=>!p.aposentado&&p.clubeNome===o.clube);
  if(destinoAtual.length>=30)throw new Error('O clube interessado atingiu o limite de elenco.');
  const teto=c.mundo.financasClubesV2?.[o.clube]?.tetoSalarial;
  if(Number.isFinite(teto)&&(folhasSalariaisHistoria(c.mundo.jogadores,p=>p.salario??salarioMensalEuro(p)).get(o.clube)||0)+(o.tipo==='emprestimo'&&j.contrato>=2?dividirSalarioEmprestimo(j.salario,o.salarioPago===50?50:100).cessionario:j.salario)>teto)throw new Error('O clube interessado não possui margem salarial.');
 }
 const base=CLUBES.find(cl=>cl.nome===o.clube);if(!base)throw new Error('Clube da proposta não encontrado.');
 const destino={...base,liga:ligaAtual(t,base.nome,base.liga),dispensarIds:[]};
 const definitiva=o.tipo==='definitiva';
 const novoEmprestimo=!definitiva&&t.modalidade==='historia'&&t.motorTecnicoVersao===2&&Number.isInteger(j.contrato)&&j.contrato>=2;
 const percentual=novoEmprestimo&&o.salarioPago===50?50:100;
 g=comOferta(g,o.id,x=>({...x,status:'aceita'}));
 g={...g,ofertas:{...g.ofertas,itens:g.ofertas.itens.map(x=>x.status==='pendente'&&String(x.mundoId)===String(o.mundoId)?{...x,status:'encerrada'}:x)},
  listaTransferencia:(g.listaTransferencia||[]).filter(x=>String(x)!==String(o.mundoId)),
  saldo:g.saldo+(definitiva?o.valor:0),elenco:g.elenco.filter(x=>x!==j),
  movimentos:[...g.movimentos,{tipo:definitiva?'venda':'emprestimo-saida',jogador:j.id,mundoId:j.mundoId,nome:j.nome,valor:definitiva?o.valor:0,moeda:'EUR',ano:g.ano,destino:o.clube}]};
 return aplicarNegociacaoMundo(c,g,{tipo:definitiva?'venda':'emprestimo-saida',alvo:j,destino,valor:definitiva?o.valor:0,...(novoEmprestimo?{emprestimoHistoria:true,percentualEmprestimo:percentual}:{})});
}

/** Pede por empréstimo um jovem fora do time titular de outro clube (sem taxa; o salário entra na folha). */
/** Consulta sem alterar o mundo. A negociação efetiva usa a operação canônica. */
export function consultarEmprestimoScoutingHistoria(c,id){
 const t=c?.tecnico,g=t?.gestao;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!g?.cadastroUnificado||g.clube!==t.clube||g.ano!==t.ano)
  return {status:'indisponivel',motivo:'Gestão do clube ainda não está disponível.'};
 try{validarJanela(t);}catch(e){return {status:'janela',motivo:e.message};}
 const alvo=alvoContratacao(c,g,id);
 if(!alvo||!alvo.clubeVendedor||!alvo.emprestavel)return {status:'indisponivel',motivo:'O clube só empresta jovens fora do time titular.'};
 const p=c.mundo.jogadores.find(j=>String(j.id)===String(id));
 const base={id:String(id),clube:t.clube,ano:t.ano,origem:alvo.clubeVendedor,salario:alvo.salario,contrato:p?.contrato,valorOpcao:Math.max(1,Math.ceil(alvo.valor*1.15)),ateTemporada:(c.mundo.temporada||0)+1,espacoSalarial:resumoGestaoTecnico(g).espacoSalarial};
 const bloquear=(status,motivo)=>({...base,status,motivo});
 if(!Number.isInteger(p?.contrato)||p.contrato<2)return bloquear('contrato','O vínculo com o proprietário precisa durar além do empréstimo.');
 const elenco=c.mundo.jogadores.filter(j=>!j.aposentado&&j.clubeNome===base.origem);
 const antes=diagnosticarElenco(elenco,{contarSecundarias:true}),depois=diagnosticarElenco(elenco.filter(j=>String(j.id)!==String(id)),{contarSecundarias:true});
 if(!liberdadePosicionalMercadoHistoria(c)&&depois.totalFaltante>antes.totalFaltante)return bloquear('vendedor','O clube precisa manter cobertura suficiente nesta posição.');
 if(g.elenco.length>=30)return bloquear('inscricao','Limite de 30 jogadores atingido.');
 if(!Number.isSafeInteger(base.salario)||base.salario<1||!Number.isFinite(base.espacoSalarial)||base.espacoSalarial<Math.ceil(base.salario/2))return bloquear('salario','Mesmo 50% do salário ultrapassa o teto salarial.');
 return {...base,status:'negociavel',motivo:'Cessão até o fim da temporada, sem taxa. Escolha 50% ou 100% do salário.'};
}
export function painelEmprestimosHistoria(c){
 const t=c?.tecnico;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube||t.demitido||t.desempregado)return null;
 const registros=(c.mundo?.jogadores||[]).filter(p=>!p.aposentado&&p.emprestimo&&(p.clubeNome===t.clube||p.emprestimo.dono===t.clube));
 return registros.map(p=>({id:String(p.id),nome:p.nome,posicao:p.posicao,direcao:p.clubeNome===t.clube?'entrada':'saida',clube:p.clubeNome===t.clube?p.emprestimo.dono:p.clubeNome,contrato:p.contrato,percentual:p.emprestimo.historiaV1===true?p.emprestimo.percentual??100:100,valorOpcao:p.emprestimo.opcaoCompra?.valor??null,ateTemporada:p.emprestimo.ateTemporada,temporadasRestantes:Number.isInteger(p.emprestimo.ateTemporada)?Math.max(0,p.emprestimo.ateTemporada-(c.mundo.temporada||0)):null}));
}

export function pedirEmprestimoTecnico(c,id,opcoesScouting=null){
 c=prepararGestaoTecnico(c);const t=c.tecnico;validarJanela(t);const g=criarGestaoTecnico(t);
 if(!g.cadastroUnificado)throw new Error('Empréstimos exigem o cadastro unificado do mundo.');
 const alvo=alvoContratacao(c,g,id);if(!alvo)throw new Error('Jogador indisponível no mercado.');
 if(!alvo.emprestavel)throw new Error('O clube só empresta jovens que não são titulares.');
 const atual=opcoesScouting?consultarEmprestimoScoutingHistoria(c,id):null;
 const termos=opcoesScouting?avaliarEmprestimoHistoria(atual,opcoesScouting.cotacao,opcoesScouting.percentual??100):null;
 const opcao=opcoesScouting?.opcaoCompra===true;
 if(opcao&&(!Number.isSafeInteger(atual?.valorOpcao)||atual.valorOpcao<1||atual.valorOpcao!==opcoesScouting.cotacao?.valorOpcao))throw new Error('O valor da opção mudou. Consulte novamente.');
 if(termos&&!termos.aceita)throw new Error(termos.motivo);
 if(g.elenco.length>=30)throw new Error('O elenco já tem 30 jogadores.');
 if(resumoGestaoTecnico(g).folha+(termos?.cessionario??alvo.salario)>g.tetoSalarial)throw new Error('O empréstimo ultrapassa o teto salarial.');
 const gestao={...g,elenco:[...g.elenco,{...alvo,emprestimo:{dono:alvo.clubeVendedor}}],
  movimentos:[...g.movimentos,{tipo:'emprestimo-entrada',jogador:id,mundoId:alvo.mundoId,nome:alvo.nome,valor:0,moeda:'EUR',ano:g.ano,origem:alvo.clubeVendedor}]};
 return aplicarNegociacaoMundo(c,gestao,{tipo:'emprestimo-entrada',alvo,...(opcoesScouting?{emprestimoHistoria:true,percentualEmprestimo:termos.percentual,...(opcao?{opcaoCompra:{valor:atual.valorOpcao}}:{})}:{})});
}

export function opcoesCompraHistoria(c){
 const t=c?.tecnico;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube||t.demitido||t.desempregado)return [];
 const temporada=c.mundo?.temporada||0;
 return (c.mundo?.jogadores||[]).flatMap(p=>{const o=opcaoCompraVigenteHistoria(p,temporada,t.clube);return o?[{id:String(p.id),nome:p.nome,posicao:p.posicao,origem:o.vendedor,valor:o.valor,temporada}]:[];});
}
export function consultarOpcaoCompraHistoria(c,id){
 const t=c?.tecnico,g=t?.gestao;
 if(!janelaRecrutamentoHistoria(t)?.gestaoPronta)return {status:'indisponivel',motivo:'Gestão indisponível.'};
 try{validarJanela(t);}catch(e){return {status:'janela',motivo:e.message};}
 const p=c.mundo?.jogadores?.find(p=>String(p.id)===String(id)),o=opcaoCompraVigenteHistoria(p,c.mundo?.temporada||0,t.clube);
 if(!o||p.voce||g.elenco.some(j=>String(j.mundoId??j.id)===String(id)))return {status:'indisponivel',motivo:'Opção expirada ou indisponível.'};
 const alvo=jogadorDaGestao(p);
 const base={id:String(id),clube:t.clube,ano:t.ano,origem:o.vendedor,temporada:o.temporada,pedido:o.valor,piso:o.valor,salario:alvo.salario,saldo:g.saldo,espacoSalarial:resumoGestaoTecnico(g).espacoSalarial};
 const bloquear=(status,motivo)=>({...base,status,motivo});
 if(g.elenco.length>=30)return bloquear('inscricao','Limite de 30 jogadores atingido.');
 if(!Number.isFinite(base.saldo)||base.saldo<o.valor)return bloquear('orcamento','Orçamento insuficiente para exercer a opção.');
 if(!Number.isSafeInteger(base.salario)||base.salario<1||base.espacoSalarial<base.salario)return bloquear('salario','O contrato ultrapassa o teto salarial.');
 return {...base,status:'negociavel',motivo:'Valor fixo acordado na cessão. Contrato definitivo de três anos, salário de referência, sem luvas.'};
}
export function exercerOpcaoCompraHistoria(c,id,opcoes={}){
 c=prepararGestaoTecnico(c);const t=c.tecnico,g=t.gestao,q=consultarOpcaoCompraHistoria(c,id),anterior=opcoes.cotacao;
 if(q.status!=='negociavel')throw new Error(q.motivo);
 if(!anterior||['id','clube','ano','origem','temporada','pedido','salario'].some(k=>q[k]!==anterior[k]))throw new Error('A cotação mudou. Consulte novamente.');
 const p=c.mundo.jogadores.find(j=>String(j.id)===q.id),alvo={...jogadorDaGestao(p),clubeVendedor:q.origem};
 const gestao={...g,saldo:g.saldo-q.pedido,elenco:[...g.elenco,{...alvo,contrato:3,salario:q.salario}],movimentos:[...g.movimentos,{tipo:'compra',jogador:alvo.id,mundoId:p.id,nome:p.nome,valor:q.pedido,moeda:'EUR',ano:g.ano,opcaoCompra:true}]};
 return aplicarNegociacaoMundo(c,gestao,{tipo:'compra',alvo,valor:q.pedido,termosCompra:{anos:3,salario:q.salario,luvas:0}});
}

// Ações da academia só na pré-temporada História V2. Cotações não alteram
// o save, e confirmação sempre revalida a situação real.
function contextoAcademiaHistoria(c){
 const t=c?.tecnico,g=t?.gestao,a=c?.mundo?.academiasV2?.[t?.clube];
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!janelaRecrutamentoHistoria(t)?.aberta||!g?.cadastroUnificado||g.clube!==t.clube||g.ano!==t.ano||a?.ultimoAno!==t.ano)return null;
 return {t,g,a};
}
export function consultarPromocaoBaseHistoria(c,id){
 const ctx=contextoAcademiaHistoria(c);
 if(!ctx)return {status:'janela',motivo:'Promoções voluntárias disponíveis na pré-temporada.'};
 const {t,g,a}=ctx,p=a.candidatos.find(j=>String(j.id)===String(id));
 if(!p||p.clubeNome!==t.clube||p.aposentado||p.voce||p.emprestimo||p.idade<16||p.idade>20||c.mundo.jogadores.some(j=>String(j.id)===String(id)))return {status:'indisponivel',motivo:'Jovem indisponível para promoção.'};
 const atleta=promoverJovemBaseV2(p,t.ano,{nome:t.clube,liga:t.liga});
 const salario=atleta.salario;
 const q={id:String(id),clube:t.clube,ano:t.ano,ovr:p.ovr,salario,contrato:3};
 if(g.elenco.length>=30)return {...q,status:'elenco',motivo:'Limite de 30 profissionais atingido.'};
 if(!Number.isFinite(salario)||salario<1||resumoGestaoTecnico(g).espacoSalarial<salario)return {...q,status:'salario',motivo:'Margem salarial insuficiente.'};
 return {...q,status:'negociavel',motivo:'Promoção definitiva, sem taxa, contrato de 3 anos.'};
}
export function consultarInvestimentoBaseHistoria(c){
 const ctx=contextoAcademiaHistoria(c);
 if(!ctx)return {status:'janela',motivo:'Investimentos disponíveis na pré-temporada.'};
 const {t,g,a}=ctx,estrutura=a.estrutura;
 if(!Number.isInteger(estrutura)||estrutura<30||estrutura>=95||a.projetoEstrutura||a.ultimoInvestimento?.ano===t.ano)return {status:'indisponivel',motivo:'Já existe um projeto ou a estrutura atingiu o limite.'};
 const {alvo,custo}=cotarObraAcademiaHistoria(estrutura);
 const q={clube:t.clube,ano:t.ano,estrutura,alvo,custo,anoConclusao:t.ano+1};
 if(!Number.isFinite(g.saldo)||g.saldo<custo)return {...q,status:'orcamento',motivo:'Orçamento insuficiente para a obra.'};
 return {...q,status:'negociavel',motivo:'Melhoria de infraestrutura concluída na próxima edição; sem garantia de talentos excepcionais.'};
}
function validarCotacaoAcademia(q,anterior,chaves){
 if(q.status!=='negociavel')throw Error(q.motivo);
 if(!anterior||anterior.status!=='negociavel'||chaves.some(k=>q[k]!==anterior[k]))throw Error('A cotação da academia mudou. Consulte novamente.');
}
export function promoverBaseHistoria(c,id,opcoes={}){
 const q=consultarPromocaoBaseHistoria(c,id);validarCotacaoAcademia(q,opcoes.cotacao,['id','clube','ano','ovr','salario','contrato']);
 const {t,g,a}=contextoAcademiaHistoria(c),p=a.candidatos.find(j=>String(j.id)===q.id);
 const atleta=promoverJovemBaseV2(p,t.ano,{nome:t.clube,liga:t.liga});
 const academia={...a,candidatos:a.candidatos.filter(j=>String(j.id)!==q.id),promocoes:[...(a.promocoes||[]),{id:p.id,nome:p.nome,posicao:p.posicao,ano:t.ano,ovr:p.ovr,potencial:p.potencial,manual:true}].slice(-60)};
 const mundo={...c.mundo,jogadores:[...c.mundo.jogadores,atleta],academiasV2:{...c.mundo.academiasV2,[t.clube]:academia}};
 const gestao={...g,movimentos:[...g.movimentos,{tipo:'promocao-base',jogador:p.id,mundoId:p.id,nome:p.nome,valor:0,ano:t.ano,moeda:'EUR'}]};
 return conectarElencoMundo({...c,mundo},gestao);
}
export function investirBaseHistoria(c,opcoes={}){
 const q=consultarInvestimentoBaseHistoria(c);validarCotacaoAcademia(q,opcoes.cotacao,['clube','ano','estrutura','alvo','custo','anoConclusao']);
 const {t,g,a}=contextoAcademiaHistoria(c),saldo=g.saldo-q.custo;
 const academia={...a,projetoEstrutura:{alvo:q.alvo,custo:q.custo,anoConclusao:q.anoConclusao},ultimoInvestimento:{ano:q.ano,custo:q.custo}};
 const gestao={...g,saldo,movimentos:[...g.movimentos,{tipo:'investimento-base',ano:t.ano,nome:'Infraestrutura de formação',valor:q.custo,moeda:'EUR'}]};
 const mundo={...c.mundo,academiasV2:{...c.mundo.academiasV2,[t.clube]:academia},gestoesClubes:{...c.mundo.gestoesClubes,[t.clube]:metadadosGestao(gestao)},...(c.mundo.caixaClubes?{caixaClubes:{...c.mundo.caixaClubes,[t.clube]:saldo}}:{})};
 return {...c,mundo,tecnico:{...t,gestao}};
}

export function consultarComissaoNominalHistoria(c,id){
 const t=c?.tecnico,g=t?.gestao;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!janelaRecrutamentoHistoria(t)?.aberta||!g?.cadastroUnificado||g.clube!==t.clube||g.ano!==t.ano)return {status:'janela',motivo:'Contratação nominal disponível na pré-temporada História.'};
 const q=cotarComissaoNominalHistoria(c,id);
 if(!q)return {status:'indisponivel',motivo:'Profissional indisponível ou já contratado.'};
 if(q.cargoOcupado)return {...q,status:'cargo',motivo:'Cargo já ocupado nesta temporada.'};
 if(!Number.isFinite(g.saldo)||g.saldo<q.custo)return {...q,status:'orcamento',motivo:'Orçamento insuficiente.'};
 if(resumoGestaoTecnico(g).espacoSalarial<q.salario)return {...q,status:'salario',motivo:'Teto salarial insuficiente.'};
 return {...q,status:'negociavel',motivo:'Contrato de uma temporada, pago antecipadamente.'};
}
export function contratarComissaoNominalHistoria(c,id,opcoes={}){
 const q=consultarComissaoNominalHistoria(c,id);
 validarCotacaoAcademia(q,opcoes.cotacao,['id','atletaId','cargo','clube','ano','salario','custo','contrato']);
 const g=c.tecnico.gestao;
 const gestao={...g,saldo:g.saldo-q.custo,comissao:[...comissaoAtivaGestao(g),{id:q.cargo,profissionalId:q.id,atletaId:q.atletaId,nome:q.nome,ano:q.ano,salario:q.salario,custo:q.custo,...(q.perfilOlheiroF7?{perfilOlheiroF7:q.perfilOlheiroF7}:{})}],movimentos:[...g.movimentos,{tipo:'comissao',cargo:q.cargo,profissionalId:q.id,atletaId:q.atletaId,nome:q.nome,valor:q.custo,moeda:'EUR',ano:q.ano}]};
 return aplicarNegociacaoMundo(c,gestao);
}

/** Quem da lista de confiança pode ir para o clube atual agora, na ordem da lista, com o caixa e o teto já descontados. */
export function planejarComissaoConfiancaF7(c){
 let atual=c;const itens=[],fora=[];
 for(const p of consultarComissaoPessoalF7(c)){
  if(p.status==='equipe')continue;
  if(!p.disponivel){fora.push({id:p.id,nome:p.nome,motivo:p.status==='vinculado'?'Contratado por '+p.clube+'.':'Fora do mercado.'});continue;}
  const q=consultarComissaoNominalHistoria(atual,p.id);
  if(q.status!=='negociavel'){fora.push({id:p.id,nome:p.nome,motivo:q.motivo});continue;}
  atual=contratarComissaoNominalHistoria(atual,p.id,{cotacao:q});itens.push(q);
 }
 return {itens,fora,salario:itens.reduce((s,q)=>s+q.salario,0),custo:itens.reduce((s,q)=>s+q.custo,0),c:atual};
}

export function negociarElencoTecnico(c,tipo,id,anos=3){
 try {
  if(tipo==='bolas-paradas-f46'){
   const novo=configurarBolasParadasHistoria(c,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:'Rotinas de bolas paradas registradas.',erro:false}}};
  }
  if(tipo==='mandato-diretor-f7'){
   const novo=configurarMandatoDiretorF7(c,id,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:id==='manual'?'Planejamento delegado revogado.':'Mandato de planejamento autorizado.',erro:false}}};
  }
  if(tipo==='comissao-pessoal-f7'){
   const novo=definirContatoComissaoPessoalF7(c,id,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:anos.manter?'Profissional incluído na lista de confiança.':'Profissional retirado da lista de confiança.',erro:false}}};
  }
  if(tipo==='convidar-comissao-pessoal-f7'){
   if(!consultarComissaoPessoalF7(c).some(p=>p.id===String(id)&&p.disponivel))throw Error('Profissional de confiança não está livre para novo contrato.');
   const novo=contratarComissaoNominalHistoria(c,id,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:'Novo contrato do profissional de confiança confirmado.',erro:false}}};
  }
  if(tipo==='trazer-comissao-pessoal-f7'){
   const plano=planejarComissaoConfiancaF7(c);
   if(!plano.itens.length)throw Error('Ninguém da sua lista de confiança pode ser contratado agora.');
   if(anos?.clube!==c.tecnico.clube||anos.ano!==c.tecnico.ano||anos.custo!==plano.custo||String(anos.ids)!==String(plano.itens.map(q=>q.id)))throw Error('A proposta mudou. Consulte novamente.');
   return {...plano.c,tecnico:{...plano.c.tecnico,avisoGestao:{texto:plano.itens.length+(plano.itens.length>1?' profissionais acompanham':' profissional acompanha')+' você nesta temporada.',erro:false}}};
  }
  if(tipo==='foco-individual-f5'){
   const novo=definirFocoIndividualF5(c,id,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:anos===null?'Foco individual removido.':'Foco individual definido.',erro:false}}};
  }
  if(tipo==='entrevista-historia'){
   const novo=responderImprensaHistoria(c,id,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:'Resposta registrada na imprensa.',erro:false}}};
  }
  if(tipo==='delegacao-trocas-historia'){
   const novo=configurarDelegacaoTrocasHistoria(c,id,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:id==='manual'?'Substituições sob seu comando.':'Substituições prudentes delegadas ao auxiliar.',erro:false}}};
  }
  if(tipo==='delegacao-scouting-historia'){
   const novo=configurarDelegacaoScoutingHistoria(c,id,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:id==='manual'?'Scouting sob seu comando.':'Mandato de observação autorizado.',erro:false}}};
  }
  if(tipo==='delegacao-escalacao-historia'){
   const novo=configurarDelegacaoEscalacaoHistoria(c,id,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:id==='manual'?'Critério padrão de escalação retomado.':'Rotação prudente delegada ao auxiliar.',erro:false}}};
  }
  if(tipo==='delegacao-treino-historia'){
   const novo=configurarDelegacaoHistoria(c,id,anos);
   return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:id==='manual'?'Treino sob seu comando.':'Treino delegado ao preparador.',erro:false}}};
  }
  const extras={'emprestimo-academia-historia':()=>confirmarCessaoAcademiaUsuarioHistoria(c,id,anos&&typeof anos==='object'?anos:{}),'comissao-nominal-historia':()=>contratarComissaoNominalHistoria(c,id,anos),'promocao-base-historia':()=>promoverBaseHistoria(c,id,anos),'investimento-base-historia':()=>investirBaseHistoria(c,anos),'venda-intermediaria':()=>venderIntermediariaHistoria(c,id,anos&&typeof anos==='object'?anos:{}),'renovacao-intermediaria':()=>renovarJogadorTecnico(c,id,anos,{intermediaria:true}),'opcao-compra-historia':()=>exercerOpcaoCompraHistoria(c,id,anos&&typeof anos==='object'?anos:{}),'dispensa-historia':()=>dispensarJogadorHistoria(c,id,anos&&typeof anos==='object'?anos:{}),lista:()=>alternarListaTecnico(c,id),emprestimo:()=>pedirEmprestimoTecnico(c,id),'emprestimo-scouting':()=>pedirEmprestimoTecnico(c,id,anos&&typeof anos==='object'?anos:{}),
   'oferta-aceitar':()=>responderOfertaTecnico(c,id,'aceitar'),'oferta-recusar':()=>responderOfertaTecnico(c,id,'recusar'),
   'oferta-contra':()=>responderOfertaTecnico(c,id,'contraproposta',anos)};
  if(!['compra','compra-scouting','venda','renovacao','comissao',...Object.keys(extras)].includes(tipo))throw new Error('Operação inválida.');
  const {respostaOferta,...novo}=extras[tipo]?extras[tipo]():tipo==='compra'?contratarJogadorTecnico(c,id):tipo==='compra-scouting'?contratarJogadorTecnico(c,id,anos&&typeof anos==='object'?anos:{}):tipo==='venda'?venderJogadorTecnico(c,id):tipo==='comissao'?contratarComissaoTecnico(c,id):renovarJogadorTecnico(c,id,anos);
  if(respostaOferta==='retirada')return {...novo,tecnico:{...novo.tecnico,avisoGestao:{texto:'A proposta foi retirada porque a capacidade financeira ou de inscrição mudou. Nenhum atleta ou valor foi movimentado.',erro:true}}};
  const listado=tipo==='lista'&&(novo.tecnico.gestao.listaTransferencia||[]).map(String).includes(String(id));
  const textos={'emprestimo-academia-historia':'Jovem da academia contratado por empréstimo até o fim da temporada.','comissao-nominal-historia':'Profissional contratado para a comissão técnica.','promocao-base-historia':'Jovem promovido ao elenco profissional.','investimento-base-historia':'Investimento contratado; conclusão na próxima edição.','venda-intermediaria':'Venda intermediária concluída.','renovacao-intermediaria':'Contrato renovado na janela intermediária.','opcao-compra-historia':'Opção exercida; contratação definitiva concluída.','dispensa-historia':'Rescisão concluída; atleta liberado no mercado.',compra:'Contratação concluída.','compra-scouting':'Contratação concluída pela central de recrutamento.',venda:'Venda concluída.',comissao:'Comissão contratada.',renovacao:'Contrato renovado.',
   lista:listado?'Jogador colocado na lista de transferências. Veja as ofertas recebidas.':'Jogador retirado da lista de transferências.',
   emprestimo:'Empréstimo acertado até o fim da temporada.','emprestimo-scouting':'Empréstimo confirmado até o fim da temporada.','oferta-aceitar':'Negócio fechado.','oferta-recusar':'Oferta recusada.',
   'oferta-contra':respostaOferta==='aceita'?'O clube aceitou sua contraproposta. Confirme para fechar o negócio.':'O clube recusou a contraproposta e retirou a oferta.'};
  const delta=mediaElenco(novo.tecnico.gestao)-mediaElenco(criarGestaoTecnico(c.tecnico));
  novo.tecnico.gestao.ajusteNumerico=(c.tecnico.gestao?.ajusteNumerico||0)+delta;
  return registrarAtividadeGestaoF11(c,{...novo,tecnico:{...novo.tecnico,elenco:limitar((Number(c.tecnico.elenco)||50)+delta,10,95),avisoGestao:{texto:textos[tipo],erro:false}}},tipo);
 } catch(erro){return {...c,tecnico:{...c.tecnico,avisoGestao:{texto:erro.message,erro:true}}};}
}
