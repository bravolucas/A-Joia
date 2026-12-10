// F9.1 — projeção de caixa de 12 meses, somente leitura.
// Premissas explícitas: receitas recorrentes (TV, bilheteria, patrocínio) e
// operação do último balanço confirmado, folha mensal vigente e juros de 4% a.a.
// sobre a dívida registrada. Premiações, vendas e compras não são presumidas.
// Dado ausente torna a projeção indisponível; nunca é tratado como zero.
const valido=n=>Number.isFinite(n)&&n>=0;
export function projecaoCaixaF9({saldo,folhaMensal,divida,balanco},meses=12){
 if(!valido(saldo)||!valido(folhaMensal)||!balanco||!Number.isInteger(meses)||meses<1||meses>36)return null;
 const {receitaTV,bilheteria,patrocinio,operacao}=balanco;
 if(![receitaTV,bilheteria,patrocinio,operacao].every(valido))return null;
 const dividaBase=valido(divida)?divida:valido(balanco.divida)?balanco.divida:null;
 if(dividaBase===null)return null;
 const receita=Math.round((receitaTV+bilheteria+patrocinio)/12);
 const custos=Math.round(folhaMensal+operacao/12+dividaBase*.04/12);
 const fluxo=receita-custos,saldos=[];
 let s=saldo,primeiroNegativo=null;
 for(let m=1;m<=meses;m++){s+=fluxo;saldos.push(s);if(s<0&&primeiroNegativo===null)primeiroNegativo=m;}
 return {versao:1,meses,anoBalanco:Number.isInteger(balanco.ano)?balanco.ano:null,
  mensal:{receita,folha:Math.round(folhaMensal),operacao:Math.round(operacao/12),juros:Math.round(dividaBase*.04/12),fluxo},
  saldoInicial:saldo,saldoFinal:s,menorSaldo:Math.min(saldo,...saldos),saldos,primeiroMesNegativo:primeiroNegativo,
  excluidos:['premiacoes','transferencias','bonus-e-clausulas']};
}
