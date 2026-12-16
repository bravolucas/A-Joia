// F8: separa carência herdada do antigo treinador de perda causada pela IA.
// Consome fotografias completas da auditoria de mercado; não altera saves.
export function diagnosticarTransicoesF8(relatorio){
 const fotos=relatorio?.fotografias;
 if(!Array.isArray(fotos))throw Error('Fotografias de mercado ausentes');
 const eventos=[],lacunas=[];
 const encontrar=(f,nome)=>f?.clubes?.find(x=>x.clube===nome);
 for(let i=1;i<fotos.length;i++){
  const antes=fotos[i-1],depois=fotos[i];
  if(depois.etapa!=='pretemporada')continue;
  if(!['fechamento','fechamento-desempregado'].includes(antes.etapa)||depois.ano!==antes.ano+1)continue;
  for(const origem of (antes.clubes||[]).filter(x=>x.controlado)){
   const atual=encontrar(depois,origem.clube);
   if(!atual){lacunas.push({clube:origem.clube,ano:depois.ano,motivo:'sem-fotografia-destino'});continue;}
   if(atual.controlado)continue;
   const fechamento=fotos[i+1]?.ano===depois.ano&&fotos[i+1]?.etapa==='fechamento'?fotos[i+1]:null;
   const fim=encontrar(fechamento,origem.clube);
   const causas={};
   for(const s of antes.rastreio||[])if(s.de===origem.clube)causas[s.causa]=(causas[s.causa]||0)+1;
   eventos.push({clube:origem.clube,ano:depois.ano,profissionaisHerdados:origem.profissionais,profissionaisPre:atual.profissionais,profissionaisFim:fim&&!fim.controlado?fim.profissionais:null,baseAptaPre:atual.baseApta??null,margemPre:atual.margem??null,causasSaidasFechamentoAnterior:causas,criticoHerdado:origem.profissionais<11,criticoPre:atual.profissionais<11,recuperouAteFim:fim&&!fim.controlado&&atual.profissionais<11?fim.profissionais>=11:null});
  }
 }
 const criticos=eventos.filter(x=>x.criticoPre);
 return {origem:relatorio.origem??null,politica:relatorio.politica??null,concluido:relatorio.concluido===true,total:eventos.length,criticosHerdados:eventos.filter(x=>x.criticoHerdado).length,criticosPre:criticos.length,recuperados:criticos.filter(x=>x.recuperouAteFim===true).length,semDesfecho:criticos.filter(x=>x.recuperouAteFim===null).length,eventos,lacunas};
}
