// Diagnóstico somente leitura: não renova, não contrata e não altera saves.
export function alertaVencimentosF8(elenco){
 if(!Array.isArray(elenco))return null;
 const ativos=[],vistos=new Set();
 for(const p of elenco){
  const id=p?.mundoId??p?.id;
  if(id==null||p.aposentado||vistos.has(String(id)))continue;
  vistos.add(String(id));ativos.push(p);
 }
 const vencem=ativos.filter(p=>!p.emprestimo&&p.contrato===1).length;
 const retornos=ativos.filter(p=>!!p.emprestimo).length;
 const incertos=ativos.filter(p=>!p.emprestimo&&(!Number.isInteger(p.contrato)||p.contrato<=0)).length;
 const garantidos=ativos.length-vencem-retornos-incertos;
 return {total:ativos.length,vencem,retornos,incertos,garantidos,critico:garantidos<11,atencao:garantidos<22};
}
