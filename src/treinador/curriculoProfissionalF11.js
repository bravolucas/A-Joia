// F11.1/F11.6 — currículo consultivo derivado das campanhas registradas.
// Não é classificação por OVR; valores ausentes continuam desconhecidos.
const inteiro=n=>Number.isSafeInteger(n)&&n>=0?n:null;
const texto=x=>typeof x==='string'&&x.trim()?x:null;
export function curriculoProfissionalF11(t,{clubes=[],titulos=null}={}){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return null;
 const campanhas=[],vistos=new Set(),clubesConhecidos=new Set(clubes.map(x=>x.nome));
 const titulosPorCampanha=new Map();
 for(const x of Array.isArray(titulos)?titulos:[]){if(!Number.isSafeInteger(x?.ano)||!texto(x.clube)||!texto(x.nome))continue;const k=JSON.stringify([x.ano,x.clube]);if(!titulosPorCampanha.has(k))titulosPorCampanha.set(k,new Set());titulosPorCampanha.get(k).add(x.nome);}
 for(const a of t.temporadas||[]){
  if(!Number.isSafeInteger(a?.ano)||!texto(a.clube))continue;
  const tipoEquipe=['clube','selecao'].includes(a.tipoEquipe)?a.tipoEquipe:a.selecaoNome===a.clube||a.liga?.startsWith?.('selecao:')?'selecao':clubesConhecidos.has(a.clube)?'clube':null;
  const chave=JSON.stringify([a.ano,a.clube,tipoEquipe]);
  if(vistos.has(chave))continue;vistos.add(chave);
  const vitorias=inteiro(a.vitorias),empates=inteiro(a.empates),derrotas=inteiro(a.derrotas);
  const contagemCompleta=[vitorias,empates,derrotas].every(x=>x!==null);
  const soma=contagemCompleta?vitorias+empates+derrotas:null;
  const jogos=inteiro(a.jogos)??soma;
  const aproveitamento=contagemCompleta&&jogos>0&&soma===jogos?Math.round(100*(3*vitorias+empates)/(3*jogos)):null;
  const situacao=a.pediuDemissao?'saida-voluntaria':a.demitido&&!a.avaliacaoDiretoria?.pendente?'demissao':a.interrompida?'interrompida':a.avaliacaoDiretoria?.pendente?'avaliacao-pendente':'registrada';
  campanhas.push({chave,ano:a.ano,clube:a.clube,tipoEquipe,liga:texto(a.liga),competicao:texto(a.competicao),jogos,vitorias,empates,derrotas,aproveitamento,posicao:Number.isSafeInteger(a.posicao)&&a.posicao>0?a.posicao:null,promovido:a.acesso===true||!!(texto(a.acesso?.de)&&texto(a.acesso?.para)&&a.acesso.de!==a.acesso.para)||a.promovido===true,rebaixado:a.rebaixado===true||!!(texto(a.rebaixado?.de)&&texto(a.rebaixado?.para)&&a.rebaixado.de!==a.rebaixado.para),titulos:Array.isArray(titulos)?[...(titulosPorCampanha.get(JSON.stringify([a.ano,a.clube]))||[])]:null,situacao});
 }
 campanhas.sort((a,b)=>b.ano-a.ano||a.clube.localeCompare(b.clube,'pt-BR'));
 const status=t.aposentado?'encerrado':t.demitido||t.desempregado?'sem-clube':!t.clube||t.clubeInicialEscolhido===false?'inicio':'empregado';
 return {status,equipeAtual:status==='empregado'?texto(t.clube):null,tipoEquipeAtual:status==='empregado'&&['clube','selecao'].includes(t.tipoEquipe)?t.tipoEquipe:null,estilo:texto(t.estilo),origem:texto(t.origem),campanhas,anosRegistrados:new Set(campanhas.map(x=>x.ano)).size,equipesRegistradas:new Set(campanhas.map(x=>JSON.stringify([x.clube,x.tipoEquipe]))).size};
}
