// Valores em milhares de euros; salário mensal. Regras de design, não previsão de agentes reais.
export function avaliarContratoScoutingHistoria(q,termos={}){
 const falha=(status,motivo,extra={})=>({status,motivo,...extra});
 if(q?.status!=='negociavel')return falha('indisponivel',q?.motivo||'Negociação indisponível.');
 const livre=q.agenteLivre===true&&q.origem===null&&q.pedido===0&&q.piso===0;
 const {valor=livre?0:undefined,salario=q.salario,anos=3,luvas=0}=termos;
 if(!Number.isSafeInteger(anos)||anos<1||anos>5)return falha('invalido','Escolha de 1 a 5 anos de contrato.');
 if(!Number.isSafeInteger(salario)||salario<1||!Number.isSafeInteger(luvas)||luvas<0||
    !Number.isSafeInteger(valor)||(livre?valor!==0:valor<1||(!q.ofertaAberta&&valor>q.pedido)))
  return falha('invalido','Informe valores inteiros válidos em milhares de euros.');
 if(!Number.isSafeInteger(q.piso)||q.piso<0||!Number.isSafeInteger(q.pedido)||q.pedido<0||!Number.isFinite(q.salario)||q.salario<1||!Number.isFinite(q.salarioExigido??q.salario)||(q.salarioExigido??q.salario)<1||!Number.isFinite(q.saldo)||!Number.isFinite(q.espacoSalarial))
  return falha('indisponivel','Dados financeiros incompletos.');
 if(valor<q.piso)return falha('vendedor','Proposta recusada pelo vendedor. Faça uma nova oferta.'+(q.ofertaAberta?' O clube exige '+q.piso+' mil euros.':''),q.ofertaAberta?{contraproposta:{valor:q.piso,salario:q.salarioExigido??q.salario,anos,luvas}}:{});
 const custoInicial=valor+luvas,custoTotal=custoInicial+salario*12*anos;
 if(!Number.isSafeInteger(custoTotal))return falha('invalido','Valores contratuais fora dos limites.');
 if(custoInicial>q.saldo)return falha('orcamento','Orçamento insuficiente para a transferência e as luvas.');
 if(salario>q.espacoSalarial)return falha('salario','A contratação ultrapassa o teto salarial.');
 // Prazo de um ano exige prêmio mensal; outros prazos usam salário de referência.
 // Luvas compensam no máximo 10% da exigência salarial ao longo do contrato.
 const baseSalario=q.salarioExigido??q.salario;
 const referencia=anos===1?Math.ceil(baseSalario*110/100):baseSalario;
 const minimo=Math.ceil(referencia*90/100);
 const equivalente=salario+Math.min(referencia*.10,luvas/(12*anos));
 const exigido=Math.max(minimo,Math.ceil(referencia-Math.min(referencia*.10,luvas/(12*anos))));
 if(salario<minimo||equivalente+1e-8<referencia)
  return falha('agente','O agente recusou as condições. Salário mensal solicitado: '+exigido+' mil euros.',{contraproposta:{valor,salario:exigido,anos,luvas},custoInicial,custoTotal});
 return {status:'aceita',valor,salario,anos,luvas,custoInicial,custoTotal,motivo:'Condições aceitas.'};
}
