// Delegação de treino à comissão vigente. Nenhuma compra, venda, escalação
// ou renovação é autorizada implicitamente por esta configuração.
const ativo=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&!t.aposentado;
export function preparadorDelegacaoHistoria(t){
 if(!ativo(t)||t.gestao?.clube!==t.clube||t.gestao.ano!==t.ano)return null;
 return (t.gestao.comissao||[]).find(p=>p.id==='preparador'&&p.ano===t.ano)||null;
}
const vinculo=p=>String(p.profissionalId??p.id);
export function delegacaoTreinoHistoria(t){
 const p=preparadorDelegacaoHistoria(t),d=t?.delegacaoTreinoHistoria;
 return p&&d?.versao===1&&d.clube===t.clube&&d.ano===t.ano&&d.responsavel===vinculo(p)?d:null;
}
export function configurarDelegacaoHistoria(c,modo,contexto={}){
 const t=c?.tecnico;
 if(!podeOperarComissaoHistoria(t)||contexto.clube!==t.clube||contexto.ano!==t.ano)throw Error('A delegação não está disponível nesta etapa.');
 if(!['manual','preparador'].includes(modo))throw Error('Responsabilidade inválida.');
 const p=preparadorDelegacaoHistoria(t);
 if(modo==='preparador'&&!p)throw Error('Contrate um preparador vigente antes de delegar.');
 const delegacaoTreinoHistoria=modo==='manual'?null:{versao:1,clube:t.clube,ano:t.ano,responsavel:vinculo(p)};
 return {...c,tecnico:{...t,delegacaoTreinoHistoria}};
}
// Usa somente dados disponíveis antes do compromisso. Sem amostra de
// condição, treino equilibrado. A delegação não altera o motor de lesões.
export function recomendarTreinoDelegadoHistoria(t,{dias,fadiga=[],lesionados=0,atletas=0}={}){
 if(!delegacaoTreinoHistoria(t))return null;
 const amostra=fadiga.filter(Number.isFinite);
 if(!Number.isFinite(dias)||!amostra.length||!Number.isFinite(atletas)||atletas<=0)return {id:'equilibrado',motivo:'Dados insuficientes para intensificar o treino.'};
 const media=amostra.reduce((n,x)=>n+Math.max(0,Math.min(100,x)),0)/amostra.length;
 if(dias<=2||media>=18||lesionados/atletas>=.2)return {id:'recuperacao',motivo:'Prioridade à recuperação do elenco.'};
 if(dias>=5&&media<=5&&lesionados===0)return {id:'intenso',motivo:'Intervalo amplo e elenco recuperado.'};
 return {id:'equilibrado',motivo:'Equilíbrio entre preparação e descanso.'};
}

// Auxiliar: autorização separada e reversível, limitada à prioridade de
// seleção dentro da formação definida pelo treinador. Não muda OVR efetivo.
export function auxiliarDelegacaoHistoria(t){
 if(!ativo(t)||t.gestao?.clube!==t.clube||t.gestao.ano!==t.ano)return null;
 return (t.gestao.comissao||[]).find(p=>p.id==='auxiliar'&&p.ano===t.ano)||null;
}
export function delegacaoEscalacaoHistoria(t){
 const p=auxiliarDelegacaoHistoria(t),d=t?.delegacaoEscalacaoHistoria;
 return p&&d?.versao===1&&d.clube===t.clube&&d.ano===t.ano&&d.responsavel===vinculo(p)&&d.politica==='rotacao-prudente'?d:null;
}
export function configurarDelegacaoEscalacaoHistoria(c,modo,contexto={}){
 const t=c?.tecnico;
 if(!podeOperarComissaoHistoria(t)||contexto.clube!==t.clube||contexto.ano!==t.ano)throw Error('A escalação não pode ser delegada nesta etapa.');
 if(!['manual','auxiliar'].includes(modo))throw Error('Responsabilidade inválida.');
 const p=auxiliarDelegacaoHistoria(t);
 if(modo==='auxiliar'&&!p)throw Error('Contrate um auxiliar vigente antes de delegar.');
 const delegacaoEscalacaoHistoria=modo==='manual'?null:{versao:1,clube:t.clube,ano:t.ano,responsavel:vinculo(p),politica:'rotacao-prudente'};
 return {...c,tecnico:{...t,delegacaoEscalacaoHistoria}};
}
// Até três pontos exclusivamente na prioridade da escolha. Atletas
// recuperados e titulares muito superiores não são artificialmente rebaixados.
export function ajusteRotacaoAuxiliarHistoria(j){
 if(!Number.isFinite(j?.condicaoHistoria))return 0;
 return j.condicaoHistoria>=85?0:-Math.min(3,(85-j.condicaoHistoria)/5);
}

export function olheiroDelegacaoHistoria(t){
 if(!ativo(t)||t.gestao?.clube!==t.clube||t.gestao.ano!==t.ano)return null;
 return (t.gestao.comissao||[]).find(p=>p.id==='olheiro'&&p.ano===t.ano)||null;
}
export function delegacaoScoutingHistoria(t){
 const p=olheiroDelegacaoHistoria(t),d=t?.delegacaoScoutingHistoria;
 return p&&d?.versao===1&&d.clube===t.clube&&d.ano===t.ano&&d.responsavel===vinculo(p)&&Number.isInteger(d.limite)&&d.limite>=1&&d.limite<=6?d:null;
}
export function podeOperarComissaoHistoria(t){
 return ativo(t)&&['pretemporada','calendario'].includes(t.fase)&&!t.partidaManualHistoria&&!t.resultadoLigaPendente&&!t.copasEmJogo?.pausa&&!t.copasEmJogo?.campeonatos?.some(x=>x?.resultado);
}
export function configurarDelegacaoScoutingHistoria(c,modo,ctx={}){
 const t=c?.tecnico;
 if(!podeOperarComissaoHistoria(t)||ctx.clube!==t.clube||ctx.ano!==t.ano)throw Error('Mandato indisponível nesta etapa.');
 if(!['manual','olheiro'].includes(modo))throw Error('Responsabilidade inválida.');
 const p=olheiroDelegacaoHistoria(t);
 if(modo==='olheiro'&&(!p||!Number.isInteger(ctx.limite)||ctx.limite<1||ctx.limite>6))throw Error('Exige olheiro vigente e limite de 1 a 6 créditos por temporada.');
 const delegacaoScoutingHistoria=modo==='manual'?null:{versao:1,clube:t.clube,ano:t.ano,responsavel:vinculo(p),limite:ctx.limite};
 return {...c,tecnico:{...t,delegacaoScoutingHistoria}};
}

// Mandato independente da escalação inicial. A sessão recebe um snapshot
// do responsável vigente, sem consultar contratos no meio de um jogo.
export function delegacaoTrocasHistoria(t){
 const p=auxiliarDelegacaoHistoria(t),d=t?.delegacaoTrocasHistoria;
 return p&&d?.versao===1&&d.clube===t.clube&&d.ano===t.ano&&d.responsavel===vinculo(p)&&d.politica==='desgaste-prudente'?d:null;
}
export function configurarDelegacaoTrocasHistoria(c,modo,ctx={}){
 const t=c?.tecnico;
 if(!podeOperarComissaoHistoria(t)||ctx.clube!==t.clube||ctx.ano!==t.ano)throw Error('Mandato indisponível nesta etapa.');
 if(!['manual','auxiliar'].includes(modo))throw Error('Responsabilidade inválida.');
 const p=auxiliarDelegacaoHistoria(t);
 if(modo==='auxiliar'&&!p)throw Error('Contrate um auxiliar vigente.');
 return {...c,tecnico:{...t,delegacaoTrocasHistoria:modo==='manual'?null:{versao:1,clube:t.clube,ano:t.ano,responsavel:vinculo(p),politica:'desgaste-prudente'}}};
}
export function aplicarMandatoTrocasSessaoHistoria(t,sessao){
 const d=delegacaoTrocasHistoria(t);
 return d&&sessao?{...sessao,estado:{...sessao.estado,auxiliarTrocasHistoria:{responsavel:d.responsavel,politica:d.politica,ativo:true}}}:sessao;
}

// F7.3 — coletivas pós-jogo delegadas ao auxiliar. Ele responde com prudência
// (assume a responsabilidade em crise; mantém os pés no chão nos demais temas).
export function delegacaoImprensaHistoria(t){
 const p=auxiliarDelegacaoHistoria(t),d=t?.delegacaoImprensaHistoria;
 return p&&d?.versao===1&&d.clube===t.clube&&d.ano===t.ano&&d.responsavel===vinculo(p)&&d.politica==='prudente'?d:null;
}
export function configurarDelegacaoImprensaHistoria(c,modo,ctx={}){
 const t=c?.tecnico;
 if(!podeOperarComissaoHistoria(t)||ctx.clube!==t.clube||ctx.ano!==t.ano)throw Error('Mandato indisponível nesta etapa.');
 if(!['manual','auxiliar'].includes(modo))throw Error('Responsabilidade inválida.');
 const p=auxiliarDelegacaoHistoria(t);
 if(modo==='auxiliar'&&!p)throw Error('Contrate um auxiliar vigente.');
 return {...c,tecnico:{...t,delegacaoImprensaHistoria:modo==='manual'?null:{versao:1,clube:t.clube,ano:t.ano,responsavel:vinculo(p),politica:'prudente'}}};
}

// F7.3 — renovações da base delegadas ao auxiliar. Mandato por clube e
// temporada, com limite de renovações; só renova jovens formados no clube
// em último ano de contrato. Não autoriza compra, venda ou dispensa.
export const LIMITE_RENOVACOES_BASE_F7=5;
export function delegacaoRenovacaoBaseHistoria(t){
 const p=auxiliarDelegacaoHistoria(t),d=t?.delegacaoRenovacaoBaseHistoria;
 return p&&d?.versao===1&&d.clube===t.clube&&d.ano===t.ano&&d.responsavel===vinculo(p)&&Number.isInteger(d.limite)&&d.limite>=1&&d.limite<=LIMITE_RENOVACOES_BASE_F7?d:null;
}
export function elegivelRenovacaoBaseHistoria(j){
 return !!j&&(j.daBase===true||j.origem==='base')&&!j.emprestimo&&Number(j.idade)<=23&&Number(j.contrato)<=1;
}
export function configurarDelegacaoRenovacaoBaseHistoria(c,modo,ctx={}){
 const t=c?.tecnico;
 if(!podeOperarComissaoHistoria(t)||ctx.clube!==t.clube||ctx.ano!==t.ano)throw Error('Mandato indisponível nesta etapa.');
 if(!['manual','auxiliar'].includes(modo))throw Error('Responsabilidade inválida.');
 const p=auxiliarDelegacaoHistoria(t);
 if(modo==='auxiliar'&&(!p||!Number.isInteger(ctx.limite)||ctx.limite<1||ctx.limite>LIMITE_RENOVACOES_BASE_F7))
  throw Error(`Exige auxiliar vigente e limite de 1 a ${LIMITE_RENOVACOES_BASE_F7} renovações por temporada.`);
 const anterior=delegacaoRenovacaoBaseHistoria(t);
 const mandato=modo==='manual'?null:{versao:1,clube:t.clube,ano:t.ano,responsavel:vinculo(p),limite:ctx.limite,
  renovados:anterior?.responsavel===vinculo(p)?(anterior.renovados||[]):[]};
 return {...c,tecnico:{...t,delegacaoRenovacaoBaseHistoria:mandato}};
}
