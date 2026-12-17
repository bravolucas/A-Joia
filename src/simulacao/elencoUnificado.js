import {afinidadeRecrutamentoInstitucional} from '../treinador/perfilInstitucional.js';
import {mercadoFinanceiroHistoria,contextoFinanceiroOfertasHistoria} from '../treinador/financasOfertasHistoria.js';
import {folhasSalariaisHistoria} from '../treinador/emprestimoHistoria.js';
import {CLUBES} from '../dados/data.js';
import {contratoInicialTecnicoV2} from '../treinador/contratosIA_V2.js';
import {avaliarClubeNoMundo,setorJogador} from './forcaEquipe.js';
import {diagnosticarElenco,normalizarPosicao} from './profundidadeElenco.js';
import {VERSAO_ECONOMIA,valorMercadoEuro,salarioMensalEuro,verbaTransferenciasEuro} from './economia.js';
import {registroCentral,podarCentral} from './transferenciasMundo.js';
export const opcoesLivresHistoria=(t,g)=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2?{ligaLivreHistoria:t.liga||g?.liga||CLUBES.find(c=>c.nome===t.clube)?.liga}:{};
const chave=id=>String(id);
const idMundo=j=>j.mundoId??j.id;
export const metadadosGestao=g=>{const {elenco,mercado,folhaJogadoresHistoria,...meta}=g;return meta;};
const ativos=(mundo,clube)=>mundo.jogadores.filter(p=>!p.aposentado&&p.clubeNome===clube);
// Valores em € mil. O valor de mercado é sempre recalculado (idade, nível, liga e
// contrato mudam); o salário fica salvo a partir da economia em euros (renovações).
const financeiro=p=>{
 const contrato=Number.isInteger(p.contrato)?p.contrato:2+(String(p.id).length%3);
 const salario=p.economia===VERSAO_ECONOMIA&&Number.isFinite(p.salario)?p.salario:salarioMensalEuro(p);
 return {contrato,salario,valor:valorMercadoEuro({...p,contrato}),economia:VERSAO_ECONOMIA};
};
/** Verba estimada de um clube da IA sem gestão salva: 20% do valor do próprio elenco. */
export const verbaEstimadaClube=elenco=>verbaTransferenciasEuro(elenco.map(p=>({valor:financeiro(p).valor})));
/**
 * Converte uma gestão salva na economia antiga (R$ mil) para euros, uma única vez.
 * Preserva a proporção entre saldo e verba anual; teto e comissão acompanham a nova folha.
 * `elenco`: atletas atuais do clube (cadastro do mundo ou elenco da gestão).
 */
export function converterGestaoEconomia(g,elenco,liga){
 if(!g||g.economia===VERSAO_ECONOMIA)return g;
 const fin=(elenco||[]).map(p=>financeiro({...p,ovr:p.ovr??p.qualidade,liga:p.liga??liga,economia:undefined}));
 const verba=verbaTransferenciasEuro(fin),folha=fin.reduce((n,j)=>n+j.salario,0);
 const antigo=Number(g.orcamentoInicial)>0?Number(g.orcamentoInicial):0;
 const proporcao=antigo?Math.max(0,Math.min(3,(Number(g.saldo)||0)/antigo)):1,fator=antigo?verba/antigo:1;
 return {...g,saldo:Math.round(verba*proporcao),orcamentoInicial:verba,
  tetoSalarial:Math.max(Math.ceil(folha*1.25),Math.ceil((Number(g.tetoSalarial)||0)*fator)),
  ...(g.comissao?{comissao:g.comissao.map(p=>({...p,salario:Math.max(2,Math.ceil((p.salario||0)*fator)),custo:Math.max(24,Math.ceil((p.custo||0)*fator))}))}:{}),
  economia:VERSAO_ECONOMIA};
}
/** Converte uma única vez os valores do mundo salvos na economia antiga (R$ mil) para euros. */
export function migrarEconomiaMundo(mundo){
 if(!mundo?.jogadores||mundo.economia===VERSAO_ECONOMIA)return mundo;
 const porClube=new Map();
 for(const p of mundo.jogadores)if(!p.aposentado&&p.clubeNome){if(!porClube.has(p.clubeNome))porClube.set(p.clubeNome,[]);porClube.get(p.clubeNome).push(p);}
 const fator=nome=>{const cl=CLUBES.find(x=>x.nome===nome);const antigo=Math.round(((cl?.forca??50)-25)**2*8);return antigo>0?verbaEstimadaClube(porClube.get(nome)||[])/antigo:1;};
 const receitasMercado=Object.fromEntries(Object.entries(mundo.receitasMercado||{}).map(([nome,v])=>[nome,Math.round(v*fator(nome))]));
 const gestoesClubes=Object.fromEntries(Object.entries(mundo.gestoesClubes||{}).map(([nome,g])=>
  [nome,converterGestaoEconomia(g,porClube.get(nome)||[],CLUBES.find(x=>x.nome===nome)?.liga)]));
 return {...mundo,receitasMercado,gestoesClubes,economia:VERSAO_ECONOMIA};
}
export function jogadorDaGestao(p,anterior){return {...p,id:anterior?.id??p.idLegadoGestao??p.id,mundoId:p.id,setor:setorJogador(p),qualidade:p.ovr,...financeiro(p),origem:p.origem||'elenco'};}
/**
 * Preço pedido pelo clube vendedor (€ mil): titulares, contratos longos e jovens
 * promessas custam mais; um titular de clube bem mais forte não é negociável.
 * Jovens fora do time titular podem ser cedidos por empréstimo.
 */
export function precoPedidoMundo(mundo,p,compradorForca,{ligaLivreHistoria=null}={}){
 const fin=financeiro(p);
 if(!p.clubeNome){
  if(ligaLivreHistoria)return {valor:0,valorMercado:fin.valor,salario:salarioMensalEuro({...p,liga:ligaLivreHistoria}),negociavel:p.contrato===0,titular:false,emprestavel:false,agenteLivre:true};
  return {valor:fin.salario*2,valorMercado:fin.valor,negociavel:true,titular:false,emprestavel:false};
 }
 const notas=mundo.jogadores.filter(x=>!x.aposentado&&x.clubeNome===p.clubeNome).map(x=>x.ovr??0).sort((a,b)=>b-a);
 const titular=notas.length<=11||(p.ovr??0)>=notas[10];
 let fator=1;if(titular)fator*=1.25;if(fin.contrato>=3)fator*=1.1;if(p.idade<=23&&(p.potencial??p.ovr)-p.ovr>=6)fator*=1.15;
 const forcaVendedor=CLUBES.find(cl=>cl.nome===p.clubeNome)?.forca??60;
 return {valor:Math.round(fin.valor*fator),valorMercado:fin.valor,titular,
  negociavel:!!ligaLivreHistoria||!(titular&&forcaVendedor>=(compradorForca??0)+8),
  ...(ligaLivreHistoria?{resistenciaVenda:titular&&forcaVendedor>=(compradorForca??0)+8?'alta':titular?'moderada':'normal'}:{}),
  emprestavel:!titular&&p.idade<=23&&!p.emprestimo};
}
export function notaSugestaoMercadoHistoria(p,g){
 const distancia=Math.abs(p.ovr-g.forcaMercado);
 const adequacao=afinidadeRecrutamentoInstitucional(g.clube,p.idade).adequacao;
 return distancia+(adequacao==='baixa'?2:adequacao==='media'?1:0);
}
export function mercadoDoMundo(mundo,g,opcoes={}){
 const usados=new Set(g.movimentos.filter(m=>m.ano===g.ano&&['compra','venda','emprestimo-entrada','dispensa'].includes(m.tipo)).map(m=>chave(m.mundoId??m.jogador)));
 return ['GOL','DEF','MEI','ATA'].flatMap(setor=>mundo.jogadores.filter(p=>!p.aposentado&&p.clubeNome!==g.clube&&setorJogador(p)===setor&&!usados.has(chave(p.id))&&!p.emprestimo).sort((a,b)=>(opcoes.ligaLivreHistoria?notaSugestaoMercadoHistoria(a,g)-notaSugestaoMercadoHistoria(b,g):Math.abs(a.ovr-g.forcaMercado)-Math.abs(b.ovr-g.forcaMercado))||chave(a.id).localeCompare(chave(b.id))).slice(0,3).map(p=>({...jogadorDaGestao(p),id:p.id,clubeVendedor:p.clubeNome||null,...precoPedidoMundo(mundo,p,g.forcaMercado,opcoes),origem:'mercado'})));
}
/** Migração explícita: o elenco administrado prevalece; atletas do cadastro antigo
 * permanecem disponíveis, com suas identidades e histórias, sem inventar vendas. */
export function conectarElencoMundo(c,g,{legado=false}={}){
 if(!c.mundo?.jogadores)return {...c,tecnico:{...c.tecnico,gestao:g}};
 let mundo={...migrarEconomiaMundo(c.mundo),cadastroElencos:1};
 // O elenco do treinador joga a liga atual do clube: o valor de mercado usa essa liga.
 const ligaClube=c.tecnico?.liga;
 mundo.jogadores=mundo.jogadores.map(({qualidade,mundoId,...p})=>{let q=ligaClube&&!p.aposentado&&p.clubeNome===g.clube?{...p,liga:ligaClube}:p;if(c.tecnico?.motorTecnicoVersao===2&&!Number.isInteger(q.contrato))q={...q,contrato:contratoInicialTecnicoV2(q)};return {...q,...financeiro(q)};});
 if(!g.cadastroUnificado&&legado){
  const importados=g.elenco.map(j=>({...j,idLegadoGestao:j.id,id:j.mundoId??`gestao:${g.clube}:${g.ano}:${j.id}`,ovr:j.qualidade,posicao:j.posicao||({GOL:'GOL',DEF:'ZAG',MEI:'MC',ATA:'ATA'}[j.setor]),nac:j.nac||'BRA',clubeNome:g.clube,clubeOrigem:g.clube,liga:c.tecnico.liga||CLUBES.find(p=>p.nome===g.clube)?.liga,picoIdade:28,aposentado:false,carreira:{jogos:0,gols:0,assist:0,temporadas:0},...j.carreira&&{carreira:j.carreira}}));
  for(const p of importados)delete p.qualidade;
  const ids=new Set(importados.map(p=>chave(p.id)));
  mundo.jogadores=mundo.jogadores.filter(p=>!ids.has(chave(p.id))).map(p=>p.clubeNome===g.clube&&!p.aposentado?{...p,clubeNome:null,contrato:0,migracaoCadastro:{ano:g.ano,clube:g.clube}}:p).concat(importados);
  g={...g,elenco:g.elenco.map((j,i)=>({...j,mundoId:importados[i].id}))};
 }
 const anteriores=new Map(g.elenco.filter(j=>j.mundoId!==undefined).map(j=>[chave(j.mundoId),j]));
 g={...g,cadastroUnificado:1,elenco:ativos(mundo,g.clube).map(p=>jogadorDaGestao(p,anteriores.get(chave(p.id))))};
 if(c.tecnico?.modalidade==='historia'&&c.tecnico.motorTecnicoVersao===2)g.folhaJogadoresHistoria=folhasSalariaisHistoria(mundo.jogadores,p=>financeiro(p).salario).get(g.clube)||0;
 g.mercado=mercadoDoMundo(mundo,g,opcoesLivresHistoria(c.tecnico,g));
 mundo.gestoesClubes={...mundo.gestoesClubes,[g.clube]:metadadosGestao(g)};
 const forcasMundo={...c.tecnico.forcasMundo};
 if(!Object.keys(forcasMundo).length)for(const cl of CLUBES)forcasMundo[cl.nome]=avaliarClubeNoMundo({...c,mundo},cl).forca;
 const clube=CLUBES.find(cl=>cl.nome===g.clube)||{nome:g.clube,forca:g.forcaMercado};forcasMundo[g.clube]=avaliarClubeNoMundo({...c,mundo},clube).forca;
 return {...c,mundo,tecnico:{...c.tecnico,gestao:g,forcasMundo}};
}
/**
 * A IA aceita compras quando há orçamento e espaço, ou quando consegue
 * liberar excedentes sem prejudicar a cobertura mínima por posição.
 * Não elimina jogadores do cadastro: excedentes viram agentes livres.
 */
export function destinoDaVenda(c,j){
 const g=c.tecnico.gestao,porClube=new Map(),preco=Math.round(j.valor*.8);
 const qualidade=Number.isFinite(j.qualidade)?j.qualidade:j.ovr;
 const ctx=mercadoFinanceiroHistoria(c.tecnico)?contextoFinanceiroOfertasHistoria(c):null;
 const pendentes=(g.ofertas?.ano===g.ano?g.ofertas.itens:[]).filter(o=>String(o.mundoId)!==chave(idMundo(j)));
 for(const p of c.mundo.jogadores){
  if(p.aposentado||!p.clubeNome)continue;
  if(!porClube.has(p.clubeNome))porClube.set(p.clubeNome,[]);
  porClube.get(p.clubeNome).push(p);
 }
 const posicao=normalizarPosicao(j.posicao);
 const candidatos=CLUBES.flatMap(cl=>{
  if(cl.nome===g.clube)return [];
  const perfil=c.tecnico.universo?.clubes?.[cl.nome]||c.universo?.clubes?.[cl.nome];
  if((perfil?.financas??50)<=15)return [];
  const salva=c.mundo.gestoesClubes?.[cl.nome];
  // Gestão guardada na economia antiga (R$) não é comparável: usar a verba estimada.
  const saldo=(salva?.economia===VERSAO_ECONOMIA||c.mundo.economia===VERSAO_ECONOMIA)&&Number.isFinite(salva?.saldo)?salva.saldo:
   Number.isFinite(c.mundo.caixaClubes?.[cl.nome])?Math.max(0,c.mundo.caixaClubes[cl.nome]):
   Math.max(0,verbaEstimadaClube(porClube.get(cl.nome)||[])+(c.mundo.economia===VERSAO_ECONOMIA?(c.mundo.receitasMercado?.[cl.nome]||0):0));
  if(ctx?!ctx.comporta({clube:cl.nome,tipo:'definitiva',valor:preco},j,pendentes):saldo<preco)return [];
  const elenco=porClube.get(cl.nome)||[];
  if(ctx&&elenco.length>=30)return [];
  const necessidades=diagnosticarElenco(elenco,{contarSecundarias:true});
  const dispensarIds=[],reserva=[...elenco];
  const chegada={...j,posicao:j.posicao,aposentado:false,clubeNome:cl.nome};
  // Saves antigos podem ter clubes acima do limite: abrem quantas vagas
  // forem necessárias, sem perder cobertura e sem remover identidades.
  while(reserva.length>=30){
   const excedente=reserva
    .filter(p=>(p.ovr??0)<=qualidade+5)
    .sort((a,b)=>(a.ovr??0)-(b.ovr??0)||String(a.id).localeCompare(String(b.id)))
    .find(p=>diagnosticarElenco([...reserva.filter(outro=>outro!==p),chegada],
      {contarSecundarias:true}).totalFaltante<=necessidades.totalFaltante);
   if(!excedente)return [];
   dispensarIds.push(excedente.id);
   reserva.splice(reserva.indexOf(excedente),1);
  }
  const carencia=posicao?(necessidades.faltantes[posicao]||0):0;
  const afinidade=Math.abs(cl.forca-qualidade);
  const adequacao=ctx?afinidadeRecrutamentoInstitucional(cl.nome,j.idade).adequacao:null;
  const bonusInstitucional=adequacao==='alta'?4:adequacao==='media'?2:0;
  const permanentes=ctx?elenco.filter(p=>!p.emprestimo&&(!Number.isInteger(p.contrato)||p.contrato>1)):elenco;
  const carenciaFutura=ctx&&posicao?Math.max(0,(diagnosticarElenco(permanentes,{contarSecundarias:true}).faltantes[posicao]||0)-carencia):0;
  const prioridade=carencia*100+Math.min(3,carenciaFutura)*12+Math.max(0,26-elenco.length)*2-afinidade*3-dispensarIds.length*9+bonusInstitucional;
  return [{cl,prioridade,dispensarIds}];
 }).sort((a,b)=>b.prioridade-a.prioridade||a.cl.nome.localeCompare(b.cl.nome));
 const escolhido=candidatos[0];
 if(!escolhido)throw new Error('Nenhum clube apresentou proposta viável nesta janela.');
 return {...escolhido.cl,liga:c.tecnico.ligasMundo?.[escolhido.cl.nome]||escolhido.cl.liga,
  dispensarIds:escolhido.dispensarIds};
}
/** Uma negociação altera o mesmo atleta, sem recriá-lo nem perder estatísticas. */
export function aplicarNegociacaoMundo(c,g,{tipo,alvo,destino,valor,termosCompra,emprestimoHistoria=false,percentualEmprestimo=100,opcaoCompra=null}={}){
 if(!g.cadastroUnificado)return {...c,tecnico:{...c.tecnico,gestao:g}};
 const clube=g.clube,ano=g.ano,id=alvo&&idMundo(alvo),venda=tipo==='venda';
 // Empréstimos: o atleta joga a próxima temporada fora e volta ao clube dono depois dela.
 const emprestimo=tipo==='emprestimo-saida'||tipo==='emprestimo-entrada',saida=venda||tipo==='emprestimo-saida';
 const temporadaEmprestimo=(c.mundo.temporada||0)+1;
 const valorNegocio=Number.isFinite(valor)?valor:venda?Math.round((alvo?.valor||0)*.8):tipo==='compra'?(alvo?.valor||0):0;
 const elenco=new Map(g.elenco.map(j=>[chave(idMundo(j)),j]));
 let encontrado=!alvo;
 const jogadores=c.mundo.jogadores.map(p=>{
  const j=elenco.get(chave(p.id));let novo=j?{...p,ovr:j.qualidade,idade:j.idade,contrato:j.contrato,salario:j.salario,valor:j.valor,economia:VERSAO_ECONOMIA,clubeNome:clube,liga:c.tecnico.liga||p.liga}:p;
  if(saida&&destino?.dispensarIds?.some(x=>chave(x)===chave(p.id))&&p.clubeNome===destino.nome){
   novo={...novo,clubeNome:null,contrato:0,
    movimentos:[...(p.movimentos||[]),{ano,tipo:'dispensa',de:destino.nome,para:null,valor:0,moeda:'EUR'}]};
  }
  if(tipo==='dispensa'&&alvo&&chave(p.id)===chave(id)){
   encontrado=true;return {...p,clubeNome:null,contrato:0,salario:0,valor:valorMercadoEuro({...p,contrato:0}),movimentos:[...(p.movimentos||[]),{ano,tipo:'dispensa',de:clube,para:null,valor:0,indenizacao:valorNegocio,moeda:'EUR'}]};
  }
  if(alvo&&chave(p.id)===chave(id)){
   encontrado=true;const para=saida?destino.nome:clube;
   const movimento={ano,tipo:emprestimo?'emprestimo':tipo==='compra'&&!p.clubeNome&&termosCompra&&valorNegocio===0?'livre':tipo,de:p.clubeNome||null,para,valor:emprestimo?0:valorNegocio,moeda:'EUR',...(tipo==='compra'&&termosCompra?{contrato:termosCompra.anos,salario:termosCompra.salario,luvas:termosCompra.luvas}:{})};
   const dono=tipo==='emprestimo-saida'?clube:tipo==='emprestimo-entrada'?p.clubeNome:null;
   novo={...novo,clubeNome:para,liga:saida?destino.liga:(c.tecnico.liga||CLUBES.find(cl=>cl.nome===clube)?.liga),contrato:emprestimo||tipo==='renovacao'?novo.contrato:tipo==='compra'?(termosCompra?.anos??3):venda?3:novo.contrato,movimentos:[...(p.movimentos||[]),movimento]};
   if(dono)novo.emprestimo={dono,ateTemporada:temporadaEmprestimo,...(emprestimoHistoria?{historiaV1:true,percentual:percentualEmprestimo,...(opcaoCompra?{opcaoCompra}:{})}:{})};else if(tipo==='compra'||venda){delete novo.emprestimo;delete novo.opcaoCompraHistoria;}
  }
  // Liga e contrato podem ter mudado nesta negociação: o valor acompanha.
  return novo===p?p:{...novo,valor:valorMercadoEuro({...novo,contrato:novo.contrato})};
 });
 if(!encontrado)throw new Error('O jogador não está mais disponível no cadastro do mundo.');
 const mundo={...c.mundo,jogadores,gestoesClubes:{...c.mundo.gestoesClubes},receitasMercado:{...c.mundo.receitasMercado},
  ...(c.mundo.caixaClubes?{caixaClubes:{...c.mundo.caixaClubes}}:{})};
 if(alvo&&['compra','venda','emprestimo-saida','emprestimo-entrada'].includes(tipo)){
  const original=c.mundo.jogadores.find(p=>chave(p.id)===chave(id)),outro=venda?destino.nome:original.clubeNome;
  const quantia=venda?-valorNegocio:valorNegocio;
  if(outro&&!emprestimo){if(c.tecnico.motorTecnicoVersao===2&&Number.isFinite(mundo.caixaClubes?.[outro])){const saldo=mundo.caixaClubes[outro]+quantia;if(saldo<0)throw new Error('Caixa insuficiente do comprador.');mundo.caixaClubes[outro]=saldo;if(mundo.gestoesClubes[outro])mundo.gestoesClubes[outro]={...mundo.gestoesClubes[outro],saldo};}else{if(mundo.gestoesClubes[outro])mundo.gestoesClubes[outro]={...mundo.gestoesClubes[outro],saldo:mundo.gestoesClubes[outro].saldo+quantia};else mundo.receitasMercado[outro]=(mundo.receitasMercado[outro]||0)+quantia;
   // O caixa da IA usado pelo mercado do mundo também acompanha o negócio.
   if(mundo.caixaClubes&&Number.isFinite(mundo.caixaClubes[outro]))mundo.caixaClubes[outro]+=quantia;}}
  // Negócios do treinador aparecem na central de transferências do mundo.
  const atleta=jogadores.find(p=>chave(p.id)===chave(id));
  if(atleta)mundo.transferencias=podarCentral([...(c.mundo.transferencias||[]),registroCentral({ano,temporada:(c.mundo.temporada||0)+1,p:atleta,
   de:saida?clube:original.clubeNome||null,para:saida?destino.nome:clube,valor:emprestimo?0:valorNegocio,tipo:emprestimo?'emprestimo':!venda&&!original.clubeNome?'livre':'transferencia'})],(c.mundo.temporada||0)+1);
 }
 if(tipo==='dispensa'&&alvo){const atleta=jogadores.find(p=>chave(p.id)===chave(id));const temporada=(c.mundo.temporada||0)+1;
  mundo.transferencias=podarCentral([...(c.mundo.transferencias||[]),{...registroCentral({ano,temporada,p:atleta,de:clube,para:null,valor:0,tipo:'dispensa'}),indenizacao:valorNegocio}],temporada);
 }
 g={...g,mercado:mercadoDoMundo(mundo,g,opcoesLivresHistoria(c.tecnico,g))};
 mundo.gestoesClubes[g.clube]=metadadosGestao(g);
 if(c.tecnico.motorTecnicoVersao===2&&mundo.caixaClubes)mundo.caixaClubes[g.clube]=g.saldo;
 const forcasMundo={...c.tecnico.forcasMundo};
 for(const nome of new Set([clube,destino?.nome,alvo?.clubeVendedor].filter(Boolean))){const cl=CLUBES.find(p=>p.nome===nome);if(cl)forcasMundo[nome]=avaliarClubeNoMundo({...c,mundo},cl).forca;}
 return atualizarProjecaoGestao({...c,mundo,tecnico:{...c.tecnico,gestao:g,forcasMundo}});
}
export function atualizarProjecaoGestao(c){
 const t=c.tecnico;let g=t?.gestao;if(!g?.cadastroUnificado||!c.mundo?.jogadores)return c;
 // Uma gestão de um emprego anterior não pode sobrescrever o novo clube.
 if(g.clube!==t.clube)return c;
 let mundo=migrarEconomiaMundo(c.mundo);
 g=converterGestaoEconomia(g,ativos(mundo,g.clube),t.liga);
 const antigos=new Map(g.elenco.map(j=>[chave(idMundo(j)),j]));
 const gestao={...g,elenco:ativos(mundo,g.clube).map(p=>jogadorDaGestao(p,antigos.get(chave(p.id))))};
 if(t.modalidade==='historia'&&t.motorTecnicoVersao===2){
  const folhas=folhasSalariaisHistoria(mundo.jogadores,p=>financeiro(p).salario);
  gestao.folhaJogadoresHistoria=folhas.get(g.clube)||0;
  if(mundo.financasClubesV2){
   const financas={...mundo.financasClubesV2};
   for(const [nome,fin] of Object.entries(financas)){
    const comissao=(nome===g.clube?gestao:mundo.gestoesClubes?.[nome])?.comissao||[];
    const folhaMensal=(folhas.get(nome)||0)+comissao.filter(p=>p.ano===t.ano).reduce((n,p)=>n+(p.salario||0),0);
    if(fin.folhaMensal!==folhaMensal)financas[nome]={...fin,folhaMensal};
   }
   mundo={...mundo,financasClubesV2:financas};
  }
 }
 gestao.mercado=mercadoDoMundo(mundo,gestao,opcoesLivresHistoria(t,gestao));
 return {...c,mundo,tecnico:{...t,gestao}};
}
