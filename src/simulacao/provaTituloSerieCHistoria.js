// A Série C não termina na classificação regular. Validar apenas a decisão
// já persistida; não completar confrontos, sortear pênaltis ou alterar placares.
export const historiaV2Titulo=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
export const nomeSerieCHistoria=nome=>typeof nome==='string'&&/^((campeonato )?brasileir[aã]o )?s[eé]rie\s+c$/i.test(nome.trim());
export function provaTituloSerieCHistoria(edicao){
 const final=edicao?.final,campeao=final?.campeao,vice=final?.vice,jogos=final?.jogos;
 if(typeof campeao!=='string'||!campeao||typeof vice!=='string'||!vice||campeao===vice||final.finalPendente||!Array.isArray(jogos)||jogos.length!==2)return null;
 const [ida,volta]=jogos;
 if(ida?.fase!=='ida'||volta?.fase!=='volta'||ida.casa!==volta.fora||ida.fora!==volta.casa||![campeao,vice].includes(ida.casa)||![campeao,vice].includes(ida.fora)||ida.casa===ida.fora)return null;
 if(!jogos.every(j=>!j.finalPendente&&Number.isInteger(j.golsCasa)&&j.golsCasa>=0&&Number.isInteger(j.golsFora)&&j.golsFora>=0))return null;
 const gols=nome=>jogos.reduce((n,j)=>n+(j.casa===nome?j.golsCasa:j.golsFora),0),gp=gols(campeao),gc=gols(vice);
 if(final.agregado?.[campeao]!==gp||final.agregado?.[vice]!==gc||gp<gc||final.criterio!==(gp===gc?'penaltis':'saldo-agregado'))return null;
 if(edicao.campeao!=null&&edicao.campeao!==campeao)return null;
 if(edicao.vice!=null&&edicao.vice!==vice)return null;
 return {campeao,vice,criterio:final.criterio,agregado:{[campeao]:gp,[vice]:gc}};
}
export function campeaoLigaArquivoHistoria(liga,t){
 if(liga==='serieC')return provaTituloSerieCHistoria(t?.edicaoSerieC)?.campeao??null;
 return t?.classificacao?.[0]?.nome??null;
}
