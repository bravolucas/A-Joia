// Desfechos de negociação são separados de candidaturas e do histórico de
// empregos. Não inferir resultados ausentes em saves anteriores.
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
export function registrosNegociacaoF11(t){
 if(!historia(t)||!Array.isArray(t.desfechosNegociacaoF11))return [];
 const unicos=new Map();
 for(const a of t.desfechosNegociacaoF11){
  if(!Number.isInteger(a?.ano)||a.ano>t.ano||typeof a.clube!=='string'||!a.clube||!['recusada','assinada'].includes(a.status))continue;
  unicos.set(a.ano+'|'+a.clube,a);
 }
 return [...unicos.values()];
}
export function negociacaoAtualF11(t,clube){
 return registrosNegociacaoF11(t).find(a=>a.ano===t.ano&&a.clube===clube)||null;
}
export function registrarDesfechoNegociacaoF11(t,proposta,{status,estrategia='direta',salario=null,clausula=false}={}){
 if(!historia(t)||!Number.isInteger(t.ano)||!proposta?.nome||!['recusada','assinada'].includes(status))return {};
 const registro={ano:t.ano,clube:proposta.nome,tipoEquipe:proposta.tipo==='selecao'?'selecao':'clube',status,estrategia,candidatura:(t.candidaturasTecnico||[]).some(a=>a.ano===t.ano&&a.clube===proposta.nome&&a.aceito),salario:status==='assinada'&&Number.isFinite(salario)?salario:null,clausula:status==='assinada'&&clausula===true};
 // Não limitar os registros da janela atual: uma recusa não pode voltar
 // a ser elegível pela mera quantidade de outras candidaturas.
 const anteriores=registrosNegociacaoF11(t).filter(a=>a.ano!==registro.ano||a.clube!==registro.clube);
 return {desfechosNegociacaoF11:[...anteriores.filter(a=>a.ano!==t.ano).slice(-200),...anteriores.filter(a=>a.ano===t.ano),registro]};
}

// Validação pura das condições personalizadas; não altera saves nem consome RNG.
export function validarCondicoesF11(t, proposta, condicoes={}) {
 if(!historia(t)||!proposta||proposta.tipo==='selecao'||!condicoes||typeof condicoes!=='object'||Array.isArray(condicoes))return {valida:false,motivo:'Negociação personalizada indisponível.'};
 const {duracao=1,multiplicadorSalario=1,clausula=false}=condicoes;
 if(!Number.isInteger(duracao)||duracao<1||duracao>5)return {valida:false,motivo:'Duração deve ser de 1 a 5 temporadas.'};
 if(!Number.isFinite(multiplicadorSalario)||multiplicadorSalario<0.8||multiplicadorSalario>1.5||!Number.isFinite(proposta.salario)||proposta.salario<=0)return {valida:false,motivo:'Condição salarial inválida.'};
 if(typeof clausula!=='boolean')return {valida:false,motivo:'Cláusula inválida.'};
 return {valida:true,duracao,multiplicadorSalario,clausula,salario:Math.round(proposta.salario*multiplicadorSalario*100)/100};
}

// Avaliação determinística: uma contraproposta não encerra a candidatura.
export function avaliarCondicoesF11(t, proposta, condicoes={}) {
 const pedido=validarCondicoesF11(t,proposta,condicoes);
 if(!pedido.valida)return {...pedido,status:'invalida'};
 const reputacao=Number.isFinite(t.reputacao)?Math.max(0,Math.min(100,t.reputacao)):50;
 const nivel=Number.isFinite(proposta.elenco)?Math.max(0,Math.min(100,proposta.elenco)):50;
 const poder=Math.max(0,Math.min(1,(reputacao-nivel+30)/60));
 const teto=Math.round((1+0.35*poder)*100)/100;
 const duracaoMaxima=2+Math.floor(3*poder);
 const contraproposta={duracao:Math.min(pedido.duracao,duracaoMaxima),multiplicadorSalario:Math.min(pedido.multiplicadorSalario,teto),clausula:pedido.clausula};
 const aceita=pedido.duracao<=duracaoMaxima&&pedido.multiplicadorSalario<=teto;
 return {valida:true,status:aceita?'aceita':'contraproposta',poder,teto,duracaoMaxima,condicoes:validarCondicoesF11(t,proposta,contraproposta)};
}

// Sessão de negociação: estado serializável, sem contratar ou remover vagas.
export function atualizarMesaF11(t, clube, acao, condicoes={}) {
 if(!historia(t)||!['propor','aceitar','recusar'].includes(acao))return {status:'invalida'};
 if(!Number.isInteger(t.ano)||t.copasEmJogo||t.finaisPendentes?.length||(t.fase!=='resultado'&&!t.desempregado))return {status:'indisponivel'};
 const proposta=(t.propostas||[]).find(p=>p.nome===clube);
 if(!proposta||negociacaoAtualF11(t,clube))return {status:'indisponivel'};
 const mesas=t.mesasF11||{};
 const chave=t.ano+'|'+clube, atual=mesas[chave];
 if(acao==='propor'){
  if(atual?.status==='recusada'||atual?.status==='pronta')return {status:'encerrada'};
  const avaliacao=avaliarCondicoesF11(t,proposta,condicoes);
  if(!avaliacao.valida)return avaliacao;
  const mesa={ano:t.ano,clube,status:avaliacao.status==='aceita'?'pronta':'contraproposta',condicoes:avaliacao.condicoes,rodadas:(atual?.rodadas||0)+1};
  return {status:mesa.status,mesa,patch:{mesasF11:{...mesas,[chave]:mesa}}};
 }
 if(!atual||atual.status!=='contraproposta')return {status:'indisponivel'};
 const mesa={...atual,status:acao==='aceitar'?'pronta':'recusada'};
 return {status:mesa.status,mesa,patch:{mesasF11:{...mesas,[chave]:mesa}}};
}

// Consulta de vigência sem inferir contratos para saves antigos.
export function vigenciaContratoF11(t){
 const c=t?.contratoF11;
 if(!historia(t)||!c||c.clube!==t.clube||t.desempregado||t.demitido||!Number.isInteger(t.ano)||!Number.isInteger(c.anoInicio)||!Number.isInteger(c.anoFimExclusivo)||c.anoFimExclusivo<=c.anoInicio||t.ano<c.anoInicio)return null;
 const restantes=Math.max(0,c.anoFimExclusivo-t.ano);
 return {status:restantes===0?'vencido':restantes===1?'ultimo-ano':'vigente',restantes,contrato:{...c}};
}
// Renovação explícita, somente na janela final; não altera mercado ou RNG.
export function prepararRenovacaoF11(t,proposta,condicoes={}){
 const vigencia=vigenciaContratoF11(t);
 if(!vigencia||vigencia.status==='vigente'||t.fase!=='resultado'||t.copasEmJogo||t.finaisPendentes?.length||proposta?.nome!==t.clube)return {status:'indisponivel'};
 const avaliacao=avaliarCondicoesF11(t,proposta,condicoes);
 if(!avaliacao.valida)return avaliacao;
 return {...avaliacao,anoInicio:Math.max(t.ano,vigencia.contrato.anoFimExclusivo)};
}

// Renovação confirmada pelo treinador, condicionada à confiança da diretoria.
export function confirmarRenovacaoF11(t,proposta,condicoes={}){
 const r=prepararRenovacaoF11(t,proposta,condicoes);
 if(r.status!=='aceita')return r;
 const parecer=parecerMetasF11(t);
 const limiteDiretoria=parecer?.parecer==='favoravel'?40:parecer?.parecer==='desfavoravel'?55:45;
 if(!Number.isFinite(t.diretoria)||t.diretoria<limiteDiretoria)return {status:'recusada',motivo:'A diretoria não aprovou a continuidade.',parecerMetas:parecer,limiteDiretoria};
 const termos=r.condicoes;
 const contrato={clube:t.clube,anoInicio:r.anoInicio,anoFimExclusivo:r.anoInicio+termos.duracao,duracao:termos.duracao,salario:termos.salario,clausula:termos.clausula};
 // Se ainda existe uma temporada contratada, preservar seu salário até a vigência nova.
 return {status:'confirmada',contrato,parecerMetas:parecer,limiteDiretoria,patch:{renovacaoF11:contrato}};
}
export function ativarRenovacaoF11(t){
 const r=t?.renovacaoF11;
 if(!historia(t)||!r)return {};
 if(t.clube!==r.clube||t.demitido||t.desempregado)return {renovacaoF11:null};
 if(t.ano<r.anoInicio)return {};
 if(t.ano>=r.anoFimExclusivo)return {renovacaoF11:null};
 const anteriores=Array.isArray(t.metasContratoF11)?t.metasContratoF11:[];
 const modelo=anteriores.find(m=>m.clube===r.clube&&m.ano===r.anoInicio-1);
 const metas=modelo?Array.from({length:Math.max(0,Math.min(5,r.anoFimExclusivo-t.ano))},(_,i)=>({tipo:modelo.tipo,clube:r.clube,ano:t.ano+i,status:'pendente'})):[];
 return {...arquivarMetasF11(t),metasContratoF11:metas,contratoF11:{...r},salario:r.salario,clausulaRebaixamento:r.clausula?{clube:r.clube,ano:r.anoInicio}:null,renovacaoF11:null};
}

// Estimativa de rescisão: não movimenta a carteira nem substitui a cláusula existente.
export function calcularRescisaoF11(t,motivo,{clausulaRebaixamento=false}={}){
 const v=vigenciaContratoF11(t);
 if(!v||!['pedido-demissao','demissao','fim-contrato'].includes(motivo))return null;
 const salario=v.contrato.salario;
 if(!Number.isFinite(salario)||salario<0)return null;
 const meses=motivo==='demissao'&&v.restantes>0&&!clausulaRebaixamento?Math.min(6,v.restantes*12):0;
 return {clube:v.contrato.clube,ano:t.ano,motivo,meses,indenizacao:Math.round(salario*meses*100)/100,clausulaExistente:clausulaRebaixamento===true};
}

// Patch idempotente: calcular antes de desvincular o treinador do clube.
export function liquidarRescisaoF11(t,motivo,opcoes={}){
 const r=calcularRescisaoF11(t,motivo,opcoes);
 if(!r)return {};
 const chave=JSON.stringify([r.clube,t.contratoF11.anoInicio,r.ano,motivo]);
 const historico=Array.isArray(t.rescisoesF11)?t.rescisoesF11:[];
 if(historico.some(x=>x.chave===chave))return {};
 const patch={rescisoesF11:[...historico,{...r,chave}],contratoF11:null,renovacaoF11:null,...arquivarMetasF11(t)};
 if(r.indenizacao>0){
 const carteira=t.carteiraTecnico||{saldo:0,pagamentos:[],compras:[]};
 const pagamentos=carteira.pagamentos||[];
 const id='rescisaoF11|'+chave;
 if(!pagamentos.some(x=>x.chave===id))patch.carteiraTecnico={...carteira,saldo:(carteira.saldo||0)+r.indenizacao,pagamentos:[...pagamentos,{chave:id,ano:r.ano,clube:r.clube,valor:r.indenizacao,meses:0,tipo:'indenizacao-contratual'}]};
 }
 return patch;
}

// Entrevista determinística: avaliação, não bloqueio de candidatura.
export function avaliarEntrevistaF11(t,vaga,respostas={}){
 if(!historia(t)||!vaga?.nome)return {status:'indisponivel'};
 const limite=(n)=>Math.max(0,Math.min(100,n));
 const numero=(n,d)=>Number.isFinite(n)?n:d;
 const reputacao=limite(numero(t.reputacao,50)),nivel=limite(numero(vaga.elenco,50));
 const ultimas=(Array.isArray(t.temporadas)?t.temporadas:[]).filter(a=>a&&!a.interrompida&&Number.isFinite(a.jogos)&&a.jogos>0&&Number.isFinite(a.vitorias)&&Number.isFinite(a.empates)&&a.vitorias>=0&&a.empates>=0&&a.vitorias+a.empates<=a.jogos).slice(-3);
 const jogos=ultimas.reduce((s,a)=>s+Math.max(0,numero(a.jogos,0)),0);
 const pontos=ultimas.reduce((s,a)=>s+Math.max(0,numero(a.vitorias,0)*3+numero(a.empates,0)),0);
 const desempenho=jogos?limite(100*pontos/(3*jogos)):50;
 const ambicao=['prudente','equilibrada','ambiciosa'].includes(respostas.ambicao)?respostas.ambicao:'equilibrada';
 const ajuste=ambicao==='ambiciosa'?(reputacao>=nivel?5:-5):ambicao==='prudente'?2:0;
 const elenco=['base','equilibrio','reforcos'].includes(respostas.elenco)?respostas.elenco:'equilibrio';
 const orcamento=['economia','equilibrio','investimento'].includes(respostas.orcamento)?respostas.orcamento:'equilibrio';
 // Preferências explícitas do projeto; sem dados, nenhuma penalidade inventada.
 const ajusteElenco=['base','equilibrio','reforcos'].includes(vaga.prioridadeElenco)?(elenco===vaga.prioridadeElenco?5:elenco==='equilibrio'?0:-3):0;
 const ajusteOrcamento=['economia','equilibrio','investimento'].includes(vaga.prioridadeOrcamento)?(orcamento===vaga.prioridadeOrcamento?5:orcamento==='equilibrio'?0:-3):0;
 const merito=meritoEsportivoF11(t)?.pontos??0;
 const nota=Math.round(limite(55+(reputacao-nivel)*0.65+(desempenho-50)*0.3+ajuste+ajusteElenco+ajusteOrcamento+merito));
 return {status:'avaliada',clube:vaga.nome,nota,reputacao,desempenho,merito,ambicao,elenco,orcamento,ajusteElenco,ajusteOrcamento,parecer:nota>=70?'favoravel':nota>=45?'em-analise':'desfavoravel'};
}

// Uma entrevista por vaga e edição; reabrir a tela não altera o parecer.
export function registrarEntrevistaF11(t,vaga,respostas={}){
 const avaliacao=avaliarEntrevistaF11(t,vaga,respostas);
 if(avaliacao.status!=='avaliada'||!Number.isInteger(t.ano))return {status:'indisponivel',patch:{}};
 const registros=Array.isArray(t.entrevistasF11)?t.entrevistasF11:[];
 const chave=JSON.stringify([t.ano,vaga.nome]);
 const anterior=registros.find(x=>x.chave===chave);
 if(anterior)return {status:'registrada',entrevista:anterior,patch:{}};
 const entrevista={...avaliacao,chave,ano:t.ano};
 const antigas=registros.filter(x=>x.ano!==t.ano).slice(-200);
 return {status:'registrada',entrevista,patch:{entrevistasF11:[...antigas,...registros.filter(x=>x.ano===t.ano),entrevista]}};
}

// Compara candidatos reais fornecidos pelo mercado, sem inventar concorrentes.
export function compararCandidatosF11(t,vaga,entrevista,candidatos=[]){
 if(!historia(t)||!vaga?.nome||entrevista?.clube!==vaga.nome||!Number.isFinite(entrevista.nota))return {status:'indisponivel'};
 const vistos=new Set();
 const ranking=[{id:'usuario',usuario:true,nota:entrevista.nota}];
 for(const candidato of Array.isArray(candidatos)?candidatos:[]){
  if(!candidato||candidato.id==null||String(candidato.id)==='usuario'||vistos.has(String(candidato.id))||!Number.isFinite(candidato.reputacao))continue;
  vistos.add(String(candidato.id));
  const a=avaliarEntrevistaF11({...t,reputacao:candidato.reputacao,temporadas:candidato.temporadas||[]},vaga,{});
  ranking.push({id:String(candidato.id),usuario:false,nota:a.nota});
 }
 ranking.sort((a,b)=>b.nota-a.nota||Number(a.usuario)-Number(b.usuario)||a.id.localeCompare(b.id));
 return {status:'avaliada',clube:vaga.nome,ranking,posicao:ranking.findIndex(x=>x.usuario)+1,total:ranking.length};
}

// Parecer consultivo: a contratação continua sujeita à disponibilidade real da vaga.
export function decidirEntrevistaF11(t,vaga,entrevista,candidatos=[]){
 const r=compararCandidatosF11(t,vaga,entrevista,candidatos);
 if(r.status!=='avaliada')return {status:'indisponivel'};
 const nota=entrevista.nota,distancia=r.ranking[0].nota-nota;
 const decisao=nota<45?'recusada':nota>=70&&r.posicao===1?'recomendada':distancia<=12?'em-analise':'recusada';
 return {...r,decisao,distancia,motivo:decisao==='recomendada'?'perfil-favoravel':decisao==='em-analise'?'avaliacao-comparativa':nota<45?'perfil-insuficiente':'concorrente-mais-adequado'};
}

export function perguntasEntrevistaF11(t,vaga){
 if(!historia(t)||!vaga?.nome)return [];
 const nivel=Number.isFinite(vaga.elenco)?vaga.elenco:50;
 return [{id:'ambicao',pergunta:nivel>=80?'Como pretende lidar com a pressão por títulos?':nivel>=60?'Qual é sua ambição para o projeto esportivo?':'Como pretende construir uma equipe competitiva?',opcoes:[{id:'prudente',texto:'Construir resultados sustentáveis'},{id:'equilibrada',texto:'Evoluir com metas competitivas'},{id:'ambiciosa',texto:'Buscar grandes resultados imediatamente'}]},{id:'elenco',pergunta:'Qual será sua prioridade na gestão do elenco?',opcoes:[{id:'base',texto:'Desenvolver jovens'},{id:'equilibrio',texto:'Equilibrar experiência e juventude'},{id:'reforcos',texto:'Buscar reforços pontuais'}]},{id:'orcamento',pergunta:'Como pretende administrar os recursos disponíveis?',opcoes:[{id:'economia',texto:'Priorizar sustentabilidade financeira'},{id:'equilibrio',texto:'Investir dentro do orçamento'},{id:'investimento',texto:'Solicitar investimentos adicionais'}]}];
}

// Perfil derivado somente de indicadores disponíveis, sem presumir crise financeira.
export function perfilDiretoriaF11(vaga,contexto={}){
 const nivel=Number.isFinite(vaga?.elenco)?vaga.elenco:null;
 const crise=contexto.criseFinanceira===true;
 const acesso=contexto.acesso===true,rebaixamento=contexto.rebaixamento===true;
 const prioridadeElenco=crise?'base':acesso||rebaixamento?'equilibrio':nivel===null?'equilibrio':nivel>=80?'reforcos':nivel<60?'base':'equilibrio';
 const prioridadeOrcamento=crise||rebaixamento?'economia':contexto.investimentoAutorizado===true?'investimento':'equilibrio';
 return {prioridadeElenco,prioridadeOrcamento,perfil:crise?'reestruturacao-financeira':rebaixamento?'reconstrucao':acesso?'consolidacao':nivel!==null&&nivel>=80?'competitivo':'desenvolvimento'};
}

// Metas verificáveis; indicadores ausentes ficam pendentes, nunca contam como fracasso.
export function criarMetasContratoF11(t,vaga,contexto={}){
 if(!historia(t)||!vaga?.nome||!Number.isInteger(t.ano))return [];
 const perfil=perfilDiretoriaF11(vaga,contexto);
 const meta=contexto.disputaAcesso===true?{tipo:'acesso'}:perfil.perfil==='competitivo'?{tipo:'titulo-liga'}:perfil.perfil==='consolidacao'?{tipo:'permanencia'}:{tipo:'objetivo-esportivo'};
 const contrato=t.contratoF11;
 const fim=contrato?.clube===vaga.nome&&Number.isInteger(contrato.anoFimExclusivo)?Math.min(t.ano+5,contrato.anoFimExclusivo):t.ano+1;
 return Array.from({length:Math.max(1,fim-t.ano)},(_,i)=>({...meta,clube:vaga.nome,ano:t.ano+i,status:'pendente'}));
}
export function avaliarMetasContratoF11(metas,temporada){
 return (Array.isArray(metas)?metas:[]).map(m=>{
 if(m.status!=='pendente'||m.clube!==temporada?.clube||m.ano!==temporada?.ano||temporada.interrompida)return m;
 const valor=m.tipo==='acesso'?movimentoConfirmadoF11(temporada.acesso):m.tipo==='titulo-liga'?temporada.campeao:m.tipo==='permanencia'?!movimentoConfirmadoF11(temporada.rebaixado):m.tipo==='objetivo-esportivo'?temporada.cumpriuObjetivo:undefined;
 return typeof valor==='boolean'?{...m,status:valor?'cumprida':'descumprida'}:m;
 });
}

// Parecer consultivo: não altera confiança ou demissão já calculadas pelo motor.
export function parecerMetasF11(t,clube=t?.clube){
 if(!historia(t)||!clube)return null;
 const metas=(Array.isArray(t.metasContratoF11)?t.metasContratoF11:[]).filter(m=>m.clube===clube);
 const cumpridas=metas.filter(m=>m.status==='cumprida').length,descumpridas=metas.filter(m=>m.status==='descumprida').length;
 const avaliadas=cumpridas+descumpridas;
 return {cumpridas,descumpridas,pendentes:metas.length-avaliadas,aproveitamento:avaliadas?cumpridas/avaliadas:null,parecer:!avaliadas?'sem-avaliacao':cumpridas>descumpridas?'favoravel':cumpridas<descumpridas?'desfavoravel':'neutro'};
}

export function arquivarMetasF11(t){
 if(!historia(t)||!Array.isArray(t.metasContratoF11)||!t.metasContratoF11.length)return {};
 return {historicoMetasF11:[...(Array.isArray(t.historicoMetasF11)?t.historicoMetasF11:[]),...t.metasContratoF11.map(m=>({...m,status:m.status==='pendente'?'encerrada-sem-avaliacao':m.status}))],metasContratoF11:[]};
}

// Revisar somente metas futuras, preservando resultados e objetivos da temporada em curso.
export function revisarMetasF11(t,temporada){
 if(!historia(t)||!temporada||temporada.interrompida||temporada.clube!==t.clube||!Number.isInteger(temporada.ano)||!Array.isArray(t.metasContratoF11))return {};
 const tipo=movimentoConfirmadoF11(temporada.rebaixado)?'acesso':movimentoConfirmadoF11(temporada.acesso)?'permanencia':null;
 if(!tipo)return {};
 return {metasContratoF11:t.metasContratoF11.map(m=>m.clube===temporada.clube&&m.ano>temporada.ano&&m.status==='pendente'&&['acesso','permanencia','titulo-liga','objetivo-esportivo'].includes(m.tipo)?{...m,tipo,revisadaEm:temporada.ano,motivoRevisao:movimentoConfirmadoF11(temporada.rebaixado)?'rebaixamento':'acesso'}:m)};
}

// Financial objectives require explicit comparable season totals in the same currency.
export function avaliarMetaFinanceiraF11(meta,balanco){
 if(meta?.tipo!=='limite-despesas'||meta.status!=='pendente'||meta.clube!==balanco?.clube||meta.ano!==balanco?.ano||balanco.encerrado!==true)return meta;
 if(!Number.isFinite(meta.limite)||meta.limite<0||!Number.isFinite(balanco.despesas)||balanco.despesas<0||!meta.moeda||meta.moeda!==balanco.moeda)return meta;
 return {...meta,status:balanco.despesas<=meta.limite?'cumprida':'descumprida',valorApurado:balanco.despesas};
}

export function criarMetaFinanceiraF11(t,orcamento){
 if(!historia(t)||!t.clube||orcamento?.clube!==t.clube||orcamento.ano!==t.ano||orcamento.aprovado!==true||!Number.isFinite(orcamento.limiteDespesas)||orcamento.limiteDespesas<0||typeof orcamento.moeda!=='string'||!orcamento.moeda.trim())return null;
 return {tipo:'limite-despesas',clube:t.clube,ano:t.ano,status:'pendente',limite:orcamento.limiteDespesas,moeda:orcamento.moeda};
}
export function registrarMetaFinanceiraF11(t,orcamento){
 const meta=criarMetaFinanceiraF11(t,orcamento);
 if(!meta)return {};
 const metas=Array.isArray(t.metasContratoF11)?t.metasContratoF11:[];
 if(metas.some(m=>m.tipo===meta.tipo&&m.clube===meta.clube&&m.ano===meta.ano))return {};
 return {metasContratoF11:[...metas,meta]};
}

export function avaliarIndicadorFinanceiroF11(meta,balanco){
 if(meta?.tipo==='limite-despesas')return avaliarMetaFinanceiraF11(meta,balanco);
 const campos={'limite-folha':'folhaSalarial','limite-transferencias':'despesasTransferencias','receita-vendas':'receitasTransferencias'};
 if(!Object.prototype.hasOwnProperty.call(campos,meta?.tipo)||meta.status!=='pendente'||meta.clube!==balanco?.clube||meta.ano!==balanco?.ano||balanco.encerrado!==true||!meta.moeda||meta.moeda!==balanco.moeda)return meta;
 const valor=balanco[campos[meta.tipo]];
 if(!Number.isFinite(valor)||valor<0||!Number.isFinite(meta.limite)||meta.limite<0)return meta;
 const cumprida=meta.tipo==='receita-vendas'?valor>=meta.limite:valor<=meta.limite;
 return {...meta,status:cumprida?'cumprida':'descumprida',valorApurado:valor};
}

export function registrarIndicadoresFinanceirosF11(t,orcamento){
 if(!historia(t)||!t.clube||orcamento?.clube!==t.clube||orcamento.ano!==t.ano||orcamento.aprovado!==true||typeof orcamento.moeda!=='string'||!orcamento.moeda.trim())return {};
 const metas=Array.isArray(t.metasContratoF11)?t.metasContratoF11:[];
 const campos=[['limite-despesas','limiteDespesas'],['limite-folha','limiteFolha'],['limite-transferencias','limiteTransferencias'],['receita-vendas','metaReceitaVendas']];
 const novas=campos.filter(([tipo,campo])=>Number.isFinite(orcamento[campo])&&orcamento[campo]>=0&&!metas.some(m=>m.tipo===tipo&&m.clube===t.clube&&m.ano===t.ano)).map(([tipo,campo])=>({tipo,clube:t.clube,ano:t.ano,status:'pendente',limite:orcamento[campo],moeda:orcamento.moeda}));
 return novas.length?{metasContratoF11:[...metas,...novas]}:{};
}

// Transfer fees only: exclude wages, signing bonuses and unrelated cash movements.
export function apurarTransferenciasF11(t){
 const g=t?.gestao;
 if(!historia(t)||!t.clube||g?.clube!==t.clube||g.ano!==t.ano||!Array.isArray(g.movimentos))return null;
 const registros=g.movimentos.filter(m=>m.ano===t.ano&&['compra','venda'].includes(m.tipo));
 if(registros.some(m=>m.moeda!=='EUR'||!Number.isFinite(m.valor)||m.valor<0))return null;
 return {clube:t.clube,ano:t.ano,moeda:'EUR',despesasTransferencias:registros.filter(m=>m.tipo==='compra').reduce((s,m)=>s+m.valor,0),receitasTransferencias:registros.filter(m=>m.tipo==='venda').reduce((s,m)=>s+m.valor,0)};
}

export function avaliarMetasTransferenciasF11(t,temporada){
 if(!historia(t)||temporada?.interrompida||temporada?.finalPendente||temporada?.clube!==t.clube||temporada?.ano!==t.ano||!Array.isArray(t.metasContratoF11))return {};
 const balanco=apurarTransferenciasF11(t);
 if(!balanco)return {};
 return {metasContratoF11:t.metasContratoF11.map(m=>['limite-transferencias','receita-vendas'].includes(m.tipo)?avaliarIndicadorFinanceiroF11(m,{...balanco,encerrado:true}):m)};
}

export function fecharMetasTemporadaF11(t,temporada){
 if(!historia(t)||!Array.isArray(t.metasContratoF11)||temporada?.interrompida)return {};
 const esportivas=avaliarMetasContratoF11(t.metasContratoF11,temporada);
 const estado={...t,metasContratoF11:esportivas};
 const financeiras=avaliarMetasTransferenciasF11(estado,temporada);
 const combinado={...estado,...financeiras};
 if(temporada?.clube===t.clube&&temporada.ano===t.ano){
  const apuracao=apurarPromocoesBaseF11(t);
  if(apuracao)combinado.metasContratoF11=combinado.metasContratoF11.map(m=>avaliarMetaPromocoesF11(m,{...apuracao,encerrado:true}));
 }
 return {metasContratoF11:combinado.metasContratoF11,...revisarMetasF11(combinado,temporada)};
}

// Only an active, matching contract may receive approved annual financial objectives.
export function vincularOrcamentoContratoF11(t,orcamento){
 const vigencia=vigenciaContratoF11(t);
 if(!historia(t)||!vigencia||!['vigente','ultimo-ano'].includes(vigencia.status)||t.contratoF11?.clube!==t.clube)return {};
 return registrarIndicadoresFinanceirosF11(t,orcamento);
}

// Count documented U21 minutes only with complete match coverage and known player identities.
export function apurarMinutosJovensF11(t,atletas,registro){
 if(!historia(t)||!t.clube||!Array.isArray(atletas)||!Number.isFinite(registro?.possiveis)||registro.possiveis<=0||registro.observados!==registro.possiveis||!(registro.minutos instanceof Map))return null;
 const porId=new Map();
 for(const p of atletas){if(p?.id==null||porId.has(String(p.id)))return null;porId.set(String(p.id),p);}
 let minutos=0;
 for(const [id,m] of registro.minutos){const p=porId.get(String(id));if(!p||!Number.isFinite(p.idade)||!Number.isInteger(m)||m<0||m>registro.possiveis)return null;if(p.idade<=21)minutos+=m;}
 return {clube:t.clube,ano:t.ano,minutosSub21:minutos,cobertura:1};
}

export function registrarMetaMinutosJovensF11(t,objetivo){
 const v=vigenciaContratoF11(t);
 if(!v||v.status==='vencido'||objetivo?.aprovado!==true||objetivo.clube!==t.clube||objetivo.ano!==t.ano||!Number.isInteger(objetivo.minutosSub21)||objetivo.minutosSub21<=0)return {};
 const metas=Array.isArray(t.metasContratoF11)?t.metasContratoF11:[];
 if(metas.some(m=>m.tipo==='minutos-sub21'&&m.clube===t.clube&&m.ano===t.ano))return {};
 return {metasContratoF11:[...metas,{tipo:'minutos-sub21',clube:t.clube,ano:t.ano,status:'pendente',limite:objetivo.minutosSub21}]};
}
export function avaliarMetaMinutosJovensF11(meta,apuracao){
 if(meta?.tipo!=='minutos-sub21'||meta.status!=='pendente'||meta.clube!==apuracao?.clube||meta.ano!==apuracao.ano||apuracao.cobertura!==1||apuracao.encerrado!==true||!Number.isInteger(meta.limite)||meta.limite<=0||!Number.isInteger(apuracao.minutosSub21)||apuracao.minutosSub21<0)return meta;
 return {...meta,valorApurado:apuracao.minutosSub21,status:apuracao.minutosSub21>=meta.limite?'cumprida':'descumprida'};
}

// Count unique manual academy promotions from the actual club management ledger.
export function apurarPromocoesBaseF11(t){
 const g=t?.gestao;
 if(!historia(t)||!t.clube||g?.clube!==t.clube||g.ano!==t.ano||!Array.isArray(g.movimentos))return null;
 const movimentos=g.movimentos.filter(m=>m.tipo==='promocao-base'&&m.ano===t.ano);
 if(movimentos.some(m=>(m.mundoId??m.jogador)==null))return null;
 return {clube:t.clube,ano:t.ano,promocoesBase:new Set(movimentos.map(m=>String(m.mundoId??m.jogador))).size};
}

export function registrarMetaPromocoesF11(t,objetivo){
 const v=vigenciaContratoF11(t);
 if(!v||v.status==='vencido'||objetivo?.aprovado!==true||objetivo.clube!==t.clube||objetivo.ano!==t.ano||!Number.isInteger(objetivo.promocoesBase)||objetivo.promocoesBase<=0)return {};
 const metas=Array.isArray(t.metasContratoF11)?t.metasContratoF11:[];
 if(metas.some(m=>m.tipo==='promocoes-base'&&m.clube===t.clube&&m.ano===t.ano))return {};
 return {metasContratoF11:[...metas,{tipo:'promocoes-base',clube:t.clube,ano:t.ano,status:'pendente',limite:objetivo.promocoesBase}]};
}
export function avaliarMetaPromocoesF11(meta,apuracao){
 if(meta?.tipo!=='promocoes-base'||meta.status!=='pendente'||!apuracao||meta.clube!==apuracao.clube||meta.ano!==apuracao.ano||apuracao.encerrado!==true||!Number.isInteger(meta.limite)||meta.limite<=0||!Number.isInteger(apuracao.promocoesBase)||apuracao.promocoesBase<0)return meta;
 return {...meta,valorApurado:apuracao.promocoesBase,status:apuracao.promocoesBase>=meta.limite?'cumprida':'descumprida'};
}

// Compare the same young players at two documented season boundaries.
export function apurarEvolucaoJovensF11(t,inicio,fim){
 if(!historia(t)||!t.clube||inicio?.clube!==t.clube||fim?.clube!==t.clube||inicio.ano!==t.ano||fim.ano!==t.ano||inicio.completo!==true||fim.completo!==true||!Array.isArray(inicio.atletas)||!Array.isArray(fim.atletas))return null;
 const indexar=lista=>{const mapa=new Map();for(const p of lista){if(p?.id==null||mapa.has(String(p.id))||!Number.isFinite(p.ovr)||p.ovr<0||p.ovr>100||!Number.isInteger(p.idade)||p.idade<0)return null;mapa.set(String(p.id),p);}return mapa;};
 const a=indexar(inicio.atletas),b=indexar(fim.atletas);if(!a||!b)return null;
 const elegiveis=[...a].filter(([id,p])=>p.idade<=21&&b.has(id));
 if(!elegiveis.length)return null;
 const ganhos=elegiveis.map(([id,p])=>b.get(id).ovr-p.ovr);
 return {clube:t.clube,ano:t.ano,atletasAvaliados:ganhos.length,atletasEvoluidos:ganhos.filter(n=>n>0).length,ganhoMedio:ganhos.reduce((s,n)=>s+n,0)/ganhos.length};
}

// Persist a compact opening roster snapshot; never overwrite it on reload.
export function registrarInicioFormacaoF11(t,jogadores){
 const v=vigenciaContratoF11(t);
 if(!v||v.status==='vencido'||!Array.isArray(jogadores)||t.tipoEquipe==='selecao')return {};
 if(t.inicioFormacaoF11?.clube===t.clube&&t.inicioFormacaoF11.ano===t.ano)return {};
 const elenco=jogadores.filter(p=>p.clubeNome===t.clube&&!p.aposentado);
 if(!elenco.length||elenco.some(p=>p.id==null||!Number.isInteger(p.idade)||!Number.isFinite(p.ovr)||p.ovr<0||p.ovr>100)||new Set(elenco.map(p=>String(p.id))).size!==elenco.length)return {};
 return {inicioFormacaoF11:{clube:t.clube,ano:t.ano,completo:true,atletas:elenco.map(p=>({id:p.id,idade:p.idade,ovr:p.ovr,...(Number.isFinite(p.potencial)?{potencial:p.potencial}:{})}))}};
}

// Conservative design target, not a guaranteed prediction of player growth.
export function sugerirMetaEvolucaoF11(t){
 const v=vigenciaContratoF11(t),s=t?.inicioFormacaoF11;
 if(!v||v.status==='vencido'||s?.clube!==t.clube||s.ano!==t.ano||s.completo!==true||!Array.isArray(s.atletas))return null;
 const jovens=s.atletas.filter(p=>p.idade<=21);
 if(!jovens.length||jovens.some(p=>!Number.isFinite(p.ovr)||!Number.isFinite(p.potencial)||p.potencial<p.ovr||p.potencial>100))return null;
 const ganhos=jovens.map(p=>Math.min(3,(p.potencial-p.ovr)*.12));
 const ganhoMedio=Math.floor(ganhos.reduce((a,b)=>a+b,0)/jovens.length*10)/10;
 if(ganhoMedio<=0)return null;
 return {clube:t.clube,ano:t.ano,ganhoMedio,atletasReferencia:jovens.length,aprovado:false};
}

export function registrarMetaEvolucaoF11(t,objetivo){
 const sugestao=sugerirMetaEvolucaoF11(t);
 if(!sugestao||objetivo?.aprovado!==true||objetivo.clube!==t.clube||objetivo.ano!==t.ano||!Number.isFinite(objetivo.ganhoMedio)||objetivo.ganhoMedio<=0||objetivo.ganhoMedio>sugestao.ganhoMedio)return {};
 const metas=Array.isArray(t.metasContratoF11)?t.metasContratoF11:[];
 if(metas.some(m=>m.tipo==='evolucao-sub21'&&m.clube===t.clube&&m.ano===t.ano))return {};
 return {metasContratoF11:[...metas,{tipo:'evolucao-sub21',clube:t.clube,ano:t.ano,status:'pendente',limite:objetivo.ganhoMedio,atletasReferencia:sugestao.atletasReferencia}]};
}
export function avaliarMetaEvolucaoF11(meta,apuracao){
 if(meta?.tipo!=='evolucao-sub21'||meta.status!=='pendente'||!apuracao||apuracao.encerrado!==true||meta.clube!==apuracao.clube||meta.ano!==apuracao.ano||!Number.isInteger(meta.atletasReferencia)||meta.atletasReferencia<=0||apuracao.atletasAvaliados!==meta.atletasReferencia||!Number.isFinite(meta.limite)||!Number.isFinite(apuracao.ganhoMedio))return meta;
 return {...meta,valorApurado:apuracao.ganhoMedio,status:apuracao.ganhoMedio+1e-9>=meta.limite?'cumprida':'descumprida'};
}

// Board priorities are explicit policy inputs, not inferred club identities.
export function prioridadesFormacaoF11(t,contexto={}){
 if(!historia(t))return null;
 const perfil=['formador','competitivo','reconstrucao'].includes(contexto.filosofia)?contexto.filosofia:'equilibrado';
 const pesos={formador:{promocoes:3,minutos:3,evolucao:3,financas:2,titulos:1},competitivo:{promocoes:1,minutos:1,evolucao:2,financas:2,titulos:3},reconstrucao:{promocoes:3,minutos:2,evolucao:3,financas:3,titulos:1},equilibrado:{promocoes:2,minutos:2,evolucao:2,financas:2,titulos:2}};
 return {perfil,...pesos[perfil],...(contexto.criseFinanceira===true?{financas:3}:{})};
}

export function proporMetasFormacaoDiretoriaF11(t,contexto={}){
 const prioridades=prioridadesFormacaoF11(t,contexto),sugestao=sugerirMetaEvolucaoF11(t);
 if(!prioridades||!sugestao)return [];
 const fator=prioridades.evolucao===3?1:prioridades.evolucao===2?.75:.5;
 const ganhoMedio=Math.floor(sugestao.ganhoMedio*fator*10)/10;
 return ganhoMedio>0?[{...sugestao,tipo:'evolucao-sub21',ganhoMedio,perfilDiretoria:prioridades.perfil,aprovado:false}]:[];
}

export function negociarMetaFormacaoF11(t,acao,valor){
 const mesa=t?.propostasFormacaoF11;
 if(!historia(t)||t.fase!=='pretemporada'||mesa?.clube!==t.clube||mesa.ano!==t.ano||!Array.isArray(mesa.propostas))return {};
 const p=mesa.propostas.find(x=>x.tipo==='evolucao-sub21');
 if(!p||p.status==='aceita'||p.status==='recusada')return {};
 let patch={},proposta;
 if(acao==='recusar'){
  if(p.status==='contraproposta')return {};
  const confianca=Number.isFinite(t.diretoria)?Math.max(0,Math.min(100,t.diretoria)):null;
  const impacto=confianca===null?0:Math.min(confianca,p.perfilDiretoria==='formador'?3:1);
  if(confianca!==null)patch={diretoria:confianca-impacto};
  proposta={...p,status:'recusada',impactoDiretoria:-impacto};
 }
 else if(acao==='contrapropor'){
  if(p.status==='contraproposta'||p.ganhoOriginal!=null)return {};
  if(!Number.isFinite(valor)||valor<=0||valor>=p.ganhoMedio||valor<Math.ceil(p.ganhoMedio*.75*10)/10)return {};
  proposta={...p,ganhoOriginal:p.ganhoOriginal??p.ganhoMedio,valorContraproposta:valor,status:'contraproposta'};
 }else if(acao==='aceitar'){
  if(p.status==='contraproposta')return {};
  patch=registrarMetaEvolucaoF11(t,{...p,aprovado:true});if(!patch.metasContratoF11)return {};
  proposta={...p,aprovado:true,status:'aceita'};
 }else return {};
 return {...patch,propostasFormacaoF11:{...mesa,propostas:mesa.propostas.map(x=>x===p?proposta:x)}};
}

export function responderContrapropostaFormacaoF11(t){
 const mesa=t?.propostasFormacaoF11;
 if(!historia(t)||t.fase!=='pretemporada'||mesa?.clube!==t.clube||mesa.ano!==t.ano||!Array.isArray(mesa.propostas))return {};
 const p=mesa.propostas.find(x=>x.tipo==='evolucao-sub21'&&x.status==='contraproposta');
 if(!p||!Number.isFinite(p.ganhoOriginal)||p.ganhoOriginal<=0||!Number.isFinite(p.valorContraproposta)||p.valorContraproposta<=0||p.valorContraproposta>=p.ganhoOriginal)return {};
 const normal=v=>Number.isFinite(v)?Math.max(0,Math.min(100,v)):50;
 const poder=(normal(t.reputacao)*.4+normal(t.diretoria)*.6)/100;
 const limite=.05+.20*poder;
 const aceita=1-p.valorContraproposta/p.ganhoOriginal<=limite+1e-9;
 const resposta={...p,ganhoMedio:aceita?p.valorContraproposta:p.ganhoOriginal,status:'respondida',parecerDiretoria:aceita?'favoravel':'desfavoravel'};
 return {propostasFormacaoF11:{...mesa,propostas:mesa.propostas.map(x=>x===p?resposta:x)}};
}

// Apply only once per completed club-season; pending objectives are neutral.
export function impactoMetasDiretoriaF11(t,temporada){
 if(!historia(t)||!temporada||temporada.interrompida||temporada.finalPendente||temporada.clube!==t.clube||!Number.isInteger(temporada.ano)||temporada.ano!==t.ano||!Number.isFinite(t.diretoria))return {};
 const chave=JSON.stringify([temporada.clube,temporada.ano]);
 const historico=Array.isArray(t.impactosMetasF11)?t.impactosMetasF11:[];
 if(historico.some(r=>r?.chave===chave))return {};
 const tipos=new Set(['evolucao-sub21','minutos-sub21','promocoes-base','limite-despesas','limite-folha','limite-transferencias','receita-vendas']);
 const metas=(Array.isArray(t.metasContratoF11)?t.metasContratoF11:[]).filter(m=>m&&m.clube===temporada.clube&&m.ano===temporada.ano&&tipos.has(m.tipo)&&['cumprida','descumprida'].includes(m.status));
 if(!metas.length)return {};
 const cumpridas=metas.filter(m=>m.status==='cumprida').length;
 const pontos=Math.round(5*(2*cumpridas/metas.length-1));
 const antes=Math.max(0,Math.min(100,t.diretoria)),depois=Math.max(0,Math.min(100,antes+pontos));
 return {diretoria:depois,impactosMetasF11:[...historico,{chave,clube:temporada.clube,ano:temporada.ano,cumpridas,avaliadas:metas.length,impacto:depois-antes}]};
}

// Advisory only: existing sporting dismissal rules retain authority.
export function parecerContinuidadeF11(t){
 const v=vigenciaContratoF11(t);
 if(!v||!['vigente','ultimo-ano'].includes(v.status)||!Number.isFinite(t.diretoria))return null;
 const metas=parecerMetasF11(t),confianca=Math.max(0,Math.min(100,t.diretoria));
 let parecer='manter';
 if(confianca<25&&metas.parecer==='desfavoravel')parecer='reavaliar-continuidade';
 else if(confianca<40)parecer='advertencia';
 else if(confianca>=80&&metas.parecer==='favoravel')parecer=v.status==='ultimo-ano'?'recomendar-renovacao':'considerar-renovacao-antecipada';
 else if(v.status==='ultimo-ano')parecer='avaliar-renovacao';
 return {clube:t.clube,ano:t.ano,confianca,parecer,metas,automatico:false};
}

export function sugerirOfertaRenovacaoF11(t){
 const v=vigenciaContratoF11(t),p=parecerContinuidadeF11(t);
 if(!v||!((v.status==='ultimo-ano'&&p?.parecer==='recomendar-renovacao')||(v.status==='vigente'&&v.restantes===2&&p?.parecer==='considerar-renovacao-antecipada'&&p.confianca>=90))||t.renovacaoF11||!Number.isFinite(t.salario)||t.salario<=0)return null;
 const aumento=Math.min(.15,.05+Math.max(0,p.confianca-80)*.005);
 return {clube:t.clube,ano:t.ano,anoInicio:v.contrato.anoFimExclusivo,duracao:p.confianca>=90?3:2,salario:Math.round(t.salario*(1+aumento)),status:'proposta',aprovada:false,antecipada:v.status==='vigente'};
}

export function decidirOfertaRenovacaoF11(t,acao){
 const o=t?.ofertaRenovacaoF11,v=vigenciaContratoF11(t);
 if(!v||!(v.status==='ultimo-ano'||(v.status==='vigente'&&v.restantes===2&&o?.antecipada===true))||t.fase!=='resultado'||t.renovacaoF11||o?.status!=='proposta'||o.clube!==t.clube||o.ano!==t.ano||o.anoInicio!==v.contrato.anoFimExclusivo)return {};
 if(acao==='recusar')return {ofertaRenovacaoF11:{...o,status:'recusada'}};
 if(acao!=='aceitar'||!Number.isInteger(o.duracao)||o.duracao<1||o.duracao>5||!Number.isFinite(o.salario)||o.salario<=0||!Number.isFinite(t.diretoria)||t.diretoria<40)return {};
 const contrato={clube:o.clube,anoInicio:o.anoInicio,anoFimExclusivo:o.anoInicio+o.duracao,duracao:o.duracao,salario:o.salario,clausula:v.contrato.clausula===true};
 return {renovacaoF11:contrato,ofertaRenovacaoF11:{...o,status:'aceita',aprovada:true}};
}

export function contraproporRenovacaoF11(t,termos={}){
 const o=t?.ofertaRenovacaoF11,v=vigenciaContratoF11(t);
 if(!v||!(v.status==='ultimo-ano'||(v.status==='vigente'&&v.restantes===2&&o?.antecipada===true))||t.fase!=='resultado'||t.renovacaoF11||o?.status!=='proposta'||o.clube!==t.clube||o.ano!==t.ano||o.anoInicio!==v.contrato.anoFimExclusivo||o.negociada||!Number.isFinite(o.salario)||o.salario<=0||!Number.isFinite(t.diretoria))return {};
 const {salario,duracao}=termos;
 if(!Number.isFinite(salario)||salario<=0||salario>o.salario*1.25||!Number.isInteger(duracao)||duracao<1||duracao>5)return {};
 const poder=Math.max(0,Math.min(100,t.diretoria))/100;
 const aceita=salario<=o.salario*(1+.15*poder)&&duracao<=Math.min(5,o.duracao+(poder>=.9?1:0));
 return {ofertaRenovacaoF11:{...o,negociada:true,termosOriginais:{salario:o.salario,duracao:o.duracao},contraproposta:{salario,duracao},parecerDiretoria:aceita?'favoravel':'desfavoravel',...(aceita?{salario:Math.round(salario),duracao}:{})}};
}

// Optional performance bonuses require explicit approval and a valid active contract.
export function registrarBonusContratoF11(t,bonus){
 const v=vigenciaContratoF11(t);
 if(!v||v.status==='vencido'||bonus?.aprovado!==true||bonus.clube!==t.clube||!['titulo-liga','acesso'].includes(bonus.tipo)||!Number.isFinite(v.contrato.salario)||v.contrato.salario<=0||!Number.isFinite(bonus.valor)||bonus.valor<=0||bonus.valor>v.contrato.salario*3)return {};
 const existentes=Array.isArray(v.contrato.bonusF11)?v.contrato.bonusF11:[];
 if(existentes.some(b=>b.tipo===bonus.tipo))return {};
 return {contratoF11:{...v.contrato,bonusF11:[...existentes,{tipo:bonus.tipo,valor:Math.round(bonus.valor*100)/100,moeda:'EUR'}]}};
}

export function apurarBonusContratoF11(t,temporada){
 const v=vigenciaContratoF11(t);
 if(!v||v.status==='vencido'||temporada?.interrompida||temporada?.clube!==t.clube||temporada?.ano!==t.ano)return [];
 const pagos=Array.isArray(t.bonusPagosF11)?t.bonusPagosF11:[];
 const vistos=new Set(pagos.filter(Boolean).map(b=>b.chave));
 const apurados=[];
 for(const b of (Array.isArray(v.contrato.bonusF11)?v.contrato.bonusF11:[])){
  if(!b)continue;
  const chave=JSON.stringify([t.clube,v.contrato.anoInicio,t.ano,b.tipo]);
  const cumprido=b.tipo==='titulo-liga'?temporada.campeao===true:b.tipo==='acesso'?movimentoConfirmadoF11(temporada.acesso):false;
  if(!cumprido||vistos.has(chave)||b.moeda!=='EUR'||!Number.isFinite(b.valor)||b.valor<=0)continue;
  vistos.add(chave);apurados.push({chave,clube:t.clube,ano:t.ano,tipo:b.tipo,valor:b.valor,moeda:'EUR'});
 }
 return apurados;
}

export function liquidarBonusContratoF11(t,temporada){
 const carteira=t?.carteiraTecnico||{saldo:0,pagamentos:[],compras:[]};
 const pagamentos=Array.isArray(carteira.pagamentos)?carteira.pagamentos:[];
 const novos=apurarBonusContratoF11(t,temporada).filter(b=>!pagamentos.some(p=>p.chave==='bonusF11|'+b.chave));
 if(!novos.length)return {};
 const saldo=carteira.saldo??0;
 if(!Number.isFinite(saldo))return {};
 return {bonusPagosF11:[...(Array.isArray(t.bonusPagosF11)?t.bonusPagosF11:[]),...novos],carteiraTecnico:{...carteira,saldo:Math.round((saldo+novos.reduce((s,b)=>s+b.valor,0))*100)/100,pagamentos:[...pagamentos,...novos.map(b=>({...b,chave:'bonusF11|'+b.chave,objetivo:b.tipo,tipo:'bonus-contratual',meses:0}))]}};
}

export function movimentoConfirmadoF11(v){return v===true||Boolean(v&&typeof v==='object'&&typeof v.de==='string'&&v.de.length&&typeof v.para==='string'&&v.para.length&&v.de!==v.para);}

// Mérito esportivo separado da reputação; pesos provisórios, sem inferir títulos continentais.
export function meritoEsportivoF11(t){
 if(!historia(t))return null;
 const segundas=new Set(['serieB','portugal2','espanha2','inglaterra2','italia2','franca2','alemanha2']);
 const vistos=new Set(),eventos=[];
 const temporadas=(Array.isArray(t.temporadas)?t.temporadas:[]).filter(a=>a&&!a.interrompida&&Number.isInteger(a.ano)&&a.clube&&Number.isInteger(t.ano)&&a.ano>=t.ano-5&&a.ano<t.ano);
 for(const a of temporadas){
  const chave=JSON.stringify([a.ano,a.clube]);if(vistos.has(chave))continue;vistos.add(chave);
  const peso=1-(t.ano-a.ano-1)*.15;
  const titulo=a.campeao===true?(segundas.has(a.liga)?3:5):0;
  const acesso=movimentoConfirmadoF11(a.acesso)?3:0,rebaixamento=movimentoConfirmadoF11(a.rebaixado)?-4:0;
  eventos.push({ano:a.ano,clube:a.clube,pontos:(Math.max(titulo,acesso)+rebaixamento)*peso});
 }
 return {pontos:Math.max(-10,Math.min(10,eventos.reduce((s,e)=>s+e.pontos,0))),eventos};
}
