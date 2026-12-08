// Empréstimos do História: uma temporada completa, salário integral pago pelo
// cessionário. Não há taxa, opção de compra, parcelamento ou divisão salarial.
export function avaliarEmprestimoHistoria(q,anterior){
 if(q?.status!=='negociavel')return {aceita:false,motivo:q?.motivo||'Empréstimo indisponível.'};
 if(!anterior||['id','clube','ano','origem','salario','contrato','ateTemporada'].some(k=>q[k]!==anterior[k]))
  return {aceita:false,motivo:'A cotação mudou. Consulte novamente.'};
 if(!Number.isSafeInteger(q.salario)||q.salario<1||!Number.isFinite(q.espacoSalarial)||q.salario>q.espacoSalarial)
  return {aceita:false,motivo:'O empréstimo ultrapassa o teto salarial.'};
 return {aceita:true};
}
// A nova modalidade exige contrato de pelo menos dois anos antes da cessão.
// Em saves antigos sem marcador, mantém a regra legada.
export function contratoAposEmprestimoHistoria(p){
 if(p?.emprestimo?.historiaV1!==true||!Number.isInteger(p.contrato)||p.contrato<2)return p.contrato;
 return p.contrato-1;
}
