// Projeção informativa, não previsão de aposentadoria, contratação ou renovação.
export function alertaVencimentosF8(c){
 const t=c?.tecnico;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||!t.clube||t.tipoEquipe==='selecao'||t.demitido||t.desempregado||!Array.isArray(c.mundo?.jogadores))return null;
 const ids=new Set(),elenco=[];
 for(const p of c.mundo.jogadores){if(!p||p.aposentado||p.clubeNome!==t.clube||p.id==null||ids.has(String(p.id)))continue;ids.add(String(p.id));elenco.push(p);}
 const emprestados=elenco.filter(p=>p.emprestimo&&(p.emprestimo.ateTemporada??Infinity)<=(c.mundo.temporada||0)+1);
 const vencem=elenco.filter(p=>!p.emprestimo&&Number.isInteger(p.contrato)&&p.contrato<=1);
 const incertos=elenco.filter(p=>!p.emprestimo&&!Number.isInteger(p.contrato));
 const restantes=elenco.length-vencem.length-emprestados.length;
 return {atual:elenco.length,vencimentos:vencem.length,retornos:emprestados.length,incertos:incertos.length,restantes,risco:restantes<11?'critico':restantes<22?'atencao':'normal',nomes:vencem.map(p=>({id:String(p.id),nome:p.nome,posicao:p.posicao}))};
}
