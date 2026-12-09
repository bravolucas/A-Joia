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
 if(!ativo(t)||!['pretemporada','calendario'].includes(t.fase)||t.partidaManualHistoria||t.copasEmJogo?.pausa||contexto.clube!==t.clube||contexto.ano!==t.ano)throw Error('A delegação não está disponível nesta etapa.');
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
