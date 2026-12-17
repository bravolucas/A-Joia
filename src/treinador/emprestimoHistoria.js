// Empréstimos do História: uma temporada completa, sem taxa. Salário contratual
// preservado; percentuais do cessionário de 50% ou 100%, em € mil.
export function avaliarEmprestimoHistoria(q,anterior,percentual=100){
 if(q?.status!=='negociavel')return {aceita:false,motivo:q?.motivo||'Empréstimo indisponível.'};
 if(!anterior||['id','clube','ano','origem','salario','contrato','ateTemporada'].some(k=>q[k]!==anterior[k]))
  return {aceita:false,motivo:'A cotação mudou. Consulte novamente.'};
 if(![50,100].includes(percentual))return {aceita:false,motivo:'Percentual de salário inválido.'};
 const parcelas=dividirSalarioEmprestimo(q.salario,percentual);
 if(!Number.isSafeInteger(q.salario)||q.salario<1||!Number.isFinite(q.espacoSalarial)||parcelas.cessionario>q.espacoSalarial)
  return {aceita:false,motivo:'O empréstimo ultrapassa o teto salarial.'};
 return {aceita:true,percentual,...parcelas};
}
// A nova modalidade exige contrato de pelo menos dois anos antes da cessão.
// Em saves antigos sem marcador, mantém a regra legada.
export function contratoAposEmprestimoHistoria(p){
 if(p?.emprestimo?.historiaV1!==true||!Number.isInteger(p.contrato)||p.contrato<2)return p?.contrato;
 return p.contrato-1;
}

// Arredondamento conservador: o cessionário paga o inteiro superior,
// o proprietário fica com o restante. A soma é sempre o salário original.
export function dividirSalarioEmprestimo(salario,percentual=100){
 const total=Number.isFinite(salario)?Math.max(0,Math.round(salario)):0;
 const cessionario=Math.ceil(total*([50,100].includes(percentual)?percentual:100)/100);
 return {cessionario,proprietario:total-cessionario};
}
export function parcelasSalariaisHistoria(p,salario=p?.salario){
 if(!p||p.aposentado||!p.clubeNome)return [];
 const {cessionario,proprietario}=dividirSalarioEmprestimo(salario,p.emprestimo?.historiaV1===true&&p.emprestimo.dono&&p.emprestimo.dono!==p.clubeNome?p.emprestimo.percentual??100:100);
 return [[p.clubeNome,cessionario],...(proprietario>0?[[p.emprestimo.dono,proprietario]]:[])];
}
export function folhasSalariaisHistoria(jogadores=[],salario=p=>p.salario){
 const folhas=new Map();
 for(const p of Array.isArray(jogadores)?jogadores:[]){
  if(!p||p.aposentado||!p.clubeNome)continue;
  for(const [clube,valor] of parcelasSalariaisHistoria(p,salario(p)))folhas.set(clube,(folhas.get(clube)||0)+valor);
 }
 return folhas;
}

// Direito facultativo, não obrigação. Exercício somente na pré-temporada após retorno.
export function opcaoCompraVigenteHistoria(p,temporada,clube){
 const o=p?.opcaoCompraHistoria;
 return p&&o?.versao===1&&o.comprador===clube&&o.vendedor===p.clubeNome&&!p.aposentado&&!p.emprestimo&&o.temporada===temporada&&Number.isSafeInteger(o.valor)&&o.valor>0?o:null;
}
export function opcaoAposRetornoHistoria(p,temporada){
 const o=p?.emprestimo?.opcaoCompra;
 if(p?.emprestimo?.historiaV1!==true||!o||!Number.isSafeInteger(o.valor)||o.valor<1||!p.clubeNome||!p.emprestimo.dono)return null;
 return {versao:1,comprador:p.clubeNome,vendedor:p.emprestimo.dono,valor:o.valor,temporada};
}
