// Histórico profissional derivado de registros existentes, sem duplicar
// temporadas ou simular partidas adicionais. Só História V2.
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function painelProfissionalHistoria(t){
 if(!historia(t))return null;
 const livre=!!(t.demitido||t.desempregado),pendente=!!(t.copasEmJogo||t.finaisPendentes?.length);
 const status=t.aposentado?'encerrado':livre?'sem-clube':!t.clube?'inicio':pendente&&t.fase==='resultado'?'avaliacao':'empregado';
 const eventos=new Map();
 const inserir=(chave,e)=>{if(Number.isInteger(e.ano)&&!eventos.has(chave))eventos.set(chave,e);};
 for(const a of t.temporadas||[]){
  if(!a?.clube||!Number.isInteger(a.ano))continue;
  if(a.pediuDemissao)inserir('saida|'+a.ano+'|'+a.clube,{ano:a.ano,clube:a.clube,tipo:'pedido-demissao',motivo:'Saída voluntária durante a campanha.'});
  else if(a.demitido&&!a.avaliacaoDiretoria?.pendente)inserir('saida|'+a.ano+'|'+a.clube,{ano:a.ano,clube:a.clube,tipo:'demissao',motivo:a.avaliacaoDiretoria?.motivo||'Vínculo encerrado pelo clube.'});
 }
 for(const a of [...(t.saidasVoluntarias||[]),...(t.ultimaSaida?[t.ultimaSaida]:[])]){
  if(a?.motivo==='pedido-demissao'&&a.clube)inserir('saida|'+a.ano+'|'+a.clube,{ano:a.ano,clube:a.clube,tipo:'pedido-demissao',motivo:a.clausulaRebaixamento?'Saída com cláusula de rebaixamento.':'Saída voluntária.'});
 }
 for(const a of t.anoSabatico||[])inserir('sabatico|'+a.ano,{ano:a.ano,tipo:'sabatico',motivo:a.nome||'Ano sem clube.'});
 for(const a of t.contratacoesHistoria||[])if(a.clube)inserir('contrato|'+a.ano+'|'+a.clube,{ano:a.ano,clube:a.clube,tipo:'contratacao',motivo:a.retorno?'Retorno ao mercado após desemprego.':'Novo contrato profissional.'});
 const diretoria=clamp(Number.isFinite(t.diretoria)?t.diretoria:60,0,100),torcida=clamp(Number.isFinite(t.torcida)?t.torcida:55,0,100);
 const pressao=status==='empregado'?Math.round((100-diretoria)*.58+(100-torcida)*.42):null;
 const ult=t.temporadas?.at(-1),avaliacao=ult?.avaliacaoDiretoria;
 return {status,clube:livre?null:t.clube||null,ultimoClube:livre?(t.clubeReferencia||t.clube||ult?.clube||null):null,anosSemClube:livre?Math.max(0,t.anosDesempregado||0):0,pressao,avaliacaoPendente:pendente||!!avaliacao?.pendente,eventos:[...eventos.values()].sort((a,b)=>b.ano-a.ano).slice(0,60)};
}
export function registrarContratacaoHistoria(t,proposta){
 if(!historia(t)||!proposta?.nome||!Number.isInteger(t.ano))return {};
 const registro={ano:t.ano,clube:proposta.nome,retorno:!!(t.demitido||t.desempregado),tipoEquipe:proposta.tipo==='selecao'?'selecao':'clube'};
 const anteriores=t.contratacoesHistoria||[];
 if(anteriores.some(a=>a.ano===registro.ano&&a.clube===registro.clube))return {};
 return {contratacoesHistoria:[...anteriores,registro].slice(-60)};
}
// Histórico e gestão do antigo clube permanecem disponíveis ao fechamento
// financeiro; apenas os campos de vínculo ativo são limpos.
export function desvincularAnoSemClubeHistoria(t){
 if(!historia(t))return {};
 return {clubeReferencia:t.clubeReferencia||t.clube||t.temporadas?.at(-1)?.clube||null,tipoEquipe:null,liga:null,selecao:null,contratoCurto:null,promessaContrato:null,clausulaRebaixamento:null,participantesLiga:null,conviteSelecao:null};
}
