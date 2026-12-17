// Fluxo documentado de operações confirmadas, em milhares de euros.
 // Não é lucro contábil, retorno sobre investimento nem saldo de caixa do clube.
const historia=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const dinheiro=n=>Number.isSafeInteger(n)&&n>=0;
const valido=x=>Number.isSafeInteger(x?.ano)&&typeof x.clube==='string'&&x.clube.trim()&&['compra','venda','renovacao','dispensa','investimento-base','comissao'].includes(x.tipo)&&Number.isSafeInteger(x.total)&&x.total>0&&dinheiro(x.documentadas)&&x.documentadas<=x.total&&dinheiro(x.valor);
function registros(t){
 const mapa=new Map();
 for(const x of Array.isArray(t?.financasAtividadesF11)?t.financasAtividadesF11:[])if(valido(x)){
  const k=JSON.stringify([x.ano,x.clube,x.tipo]);if(!mapa.has(k))mapa.set(k,{...x});
 }
 return mapa;
}
export function registrarFluxoF11(t,novos){
 if(!historia(t))return [];
 const mapa=registros(t);
 for(const x of novos){
  if(!['compra','venda','renovacao','dispensa','investimento-base','comissao'].includes(x.tipo))continue;
  const k=JSON.stringify([t.ano,t.clube,x.tipo]),r=mapa.get(k)||{ano:t.ano,clube:t.clube,tipo:x.tipo,total:0,documentadas:0,valor:0};
  // A compra comum debita custoInicial (taxa + luvas); opção de compra
  // debita valor. Não somar custoTotal, que inclui salários futuros.
  const valor=x.tipo==='compra'?(x.opcaoCompra===true?x.valor:x.custoInicial):x.valor;
  const confirmado=x.moeda==='EUR'&&dinheiro(valor)&&Number.isSafeInteger(r.valor+valor);
  mapa.set(k,{...r,total:r.total+1,documentadas:r.documentadas+Number(confirmado),valor:r.valor+(confirmado?valor:0)});
 }
 return [...mapa.values()];
}
export function relatorioFluxoF11(t){
 if(!historia(t))return null;
 const linhas=[...registros(t).values()],mapa=new Map();
 for(const r of linhas){
  const k=JSON.stringify([r.ano,r.clube]),x=mapa.get(k)||{ano:r.ano,clube:r.clube,compras:0,vendas:0,outros:0,total:0,documentadas:0};
  x.total+=r.total;x.documentadas+=r.documentadas;
  if(r.tipo==='compra')x.compras+=r.valor;else if(r.tipo==='venda')x.vendas+=r.valor;else x.outros+=r.valor;
  mapa.set(k,x);
 }
 const porCampanha=[...mapa.values()].sort((a,b)=>b.ano-a.ano||a.clube.localeCompare(b.clube)).map(x=>({...x,saldoDocumentado:x.vendas-x.compras-x.outros}));
 return {porCampanha,total:linhas.reduce((n,x)=>n+x.total,0),documentadas:linhas.reduce((n,x)=>n+x.documentadas,0)};
}
