// F9: projeção consultiva, não reserva dinheiro nem altera teto ou save.
const inteiro=n=>Number.isSafeInteger(n)&&n>=0;
export function projetarReservaContratacaoF9(d,q,termos={}){
 const p=d?.projecao12m,m=p?.mensal;
 if(q?.status!=='negociavel'||!d||d.clube!==q.clube||d.ano!==q.ano||!p||p.meses!==12||
    !inteiro(q.saldo)||q.saldo!==p.saldoInicial||!Number.isSafeInteger(q.espacoSalarial)||
    ![m?.receita,m?.folha,m?.operacao,m?.juros].every(inteiro)||!Number.isSafeInteger(m?.fluxo))return null;
 const {valor,salario,luvas=0,anos=3}=termos;
 if(!inteiro(valor)||!inteiro(salario)||salario<1||!inteiro(luvas)||!Number.isInteger(anos)||anos<1||anos>5||(q.agenteLivre?valor!==0:valor<1))return null;
 const inicial=q.saldo-valor-luvas,fluxo=m.fluxo-salario,margem=q.espacoSalarial-salario;
 const custos=m.folha+m.operacao+m.juros+salario;
 if(![inicial,fluxo,margem,custos,custos*3,inicial+12*fluxo,q.saldo+12*m.fluxo].every(Number.isSafeInteger))return null;
 const calcular=(saldo,delta)=>{
  const saldos=Array.from({length:13},(_,i)=>saldo+i*delta);
  const negativo=saldos.findIndex(v=>v<0);
  return {saldoFinal:saldos[12],menorSaldo:Math.min(...saldos),primeiroNegativo:negativo===-1?null:negativo};
 };
 const antes=calcular(q.saldo,m.fluxo),depois=calcular(inicial,fluxo),reservaIndicativa=custos*3;
 return {caixaImediato:inicial,margemSalarial:margem,antes,depois,reservaIndicativa,abaixoReserva:depois.menorSaldo<reservaIndicativa};
}
