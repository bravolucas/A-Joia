// H5 — diagnóstico, não escalação. Consulta somente elenco e técnico existentes.
const texto=x=>typeof x==='string'&&x.trim()?x:null;
const nivel=x=>Number.isFinite(x)&&x>=1&&x<=99?x:null;
export function diagnosticarTitularidadeH5(c,ovr){
 const clube=texto(c?.emprestimo?.destino)||texto(c?.clubeNome);
 if(!clube||!texto(c.posicao)||nivel(ovr)===null||c.tecnico||c.aposentado)return null;
 const tecnico=c.universo?.tecnicos?.[clube];
 const treinador=tecnico&&tecnico.clube===clube&&texto(tecnico.id)&&texto(tecnico.nome)?{id:tecnico.id,nome:tecnico.nome,desde:Number.isInteger(tecnico.desde)?tecnico.desde:null}:null;
 const elenco=Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:null;
 const ids=new Set(),concorrentes=[];
 for(const p of elenco||[]){
  if(!p||p.clubeNome!==clube||p.aposentado||p.voce||p.id===c.mundoId||p.id==null||ids.has(String(p.id)))continue;
  const natural=p.posicao===c.posicao,secundaria=Array.isArray(p.posicoesSecundarias)&&p.posicoesSecundarias.some(s=>s?.posicao===c.posicao&&s.apto===true);
  const qualidade=nivel(p.ovr??p.qualidade);
  if((!natural&&!secundaria)||qualidade===null)continue;
  ids.add(String(p.id));concorrentes.push({id:String(p.id),nome:texto(p.nome),ovr:qualidade,natural,disponivel:!(p.indisponivel||p.suspenso||p.lesao?.jogosRestantes>0)});
 }
 concorrentes.sort((a,b)=>b.ovr-a.ovr||a.id.localeCompare(b.id));
 const aptos=concorrentes.filter(p=>p.disponivel),acima=aptos.filter(p=>p.ovr>ovr).length;
 const contrato=c.contrato?.clube===clube?texto(c.contrato.papel):null;
 return {clube,treinador,contrato,confiancaProjeto:Number.isFinite(c.jornada?.espacoClubes?.[clube]?.confianca)?c.jornada.espacoClubes[clube].confianca:null,
 concorrencia:elenco===null?'desconhecida':!aptos.length?'sem-referencia':aptos[0].ovr>=ovr+3?'alta':aptos[0].ovr>=ovr-2?'disputada':'favoravel',
 candidatosAptos:elenco===null?null:aptos.length,acima:elenco===null?null:acima,concorrentes:concorrentes.slice(0,10),aviso:'Comparação de OVR, não previsão de escalação. Formação, minutos e instruções do técnico ainda dependem de H6.'};
}
export function compararTecnicoH5(anterior,atual){
 if(!anterior?.treinador?.id||!atual?.treinador?.id||anterior.clube!==atual.clube)return null;
 return {mudou:anterior.treinador.id!==atual.treinador.id,anterior:anterior.treinador.nome,atual:atual.treinador.nome};
}
