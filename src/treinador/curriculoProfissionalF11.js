// F11.1/F11.6 — currículo consultivo derivado das campanhas registradas.
// Não é classificação por OVR; valores ausentes continuam desconhecidos.
const inteiro=n=>Number.isSafeInteger(n)&&n>=0?n:null;
const texto=x=>typeof x==='string'&&x.trim()?x:null;
export function curriculoProfissionalF11(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return null;
 const campanhas=[],vistos=new Set();
 for(const a of t.temporadas||[]){
  if(!Number.isSafeInteger(a?.ano)||!texto(a.clube))continue;
  const tipoEquipe=['clube','selecao'].includes(a.tipoEquipe)?a.tipoEquipe:null;
  const chave=JSON.stringify([a.ano,a.clube,tipoEquipe]);
  if(vistos.has(chave))continue;vistos.add(chave);
  const vitorias=inteiro(a.vitorias),empates=inteiro(a.empates),derrotas=inteiro(a.derrotas);
  const contagemCompleta=[vitorias,empates,derrotas].every(x=>x!==null);
  const soma=contagemCompleta?vitorias+empates+derrotas:null;
  const jogos=inteiro(a.jogos)??soma;
  const aproveitamento=contagemCompleta&&jogos>0&&soma===jogos?Math.round(100*(3*vitorias+empates)/(3*jogos)):null;
  const situacao=a.pediuDemissao?'saida-voluntaria':a.demitido&&!a.avaliacaoDiretoria?.pendente?'demissao':a.interrompida?'interrompida':a.avaliacaoDiretoria?.pendente?'avaliacao-pendente':'registrada';
  campanhas.push({chave,ano:a.ano,clube:a.clube,tipoEquipe,liga:texto(a.liga),jogos,vitorias,empates,derrotas,aproveitamento,posicao:Number.isSafeInteger(a.posicao)&&a.posicao>0?a.posicao:null,promovido:a.promovido===true,rebaixado:a.rebaixado===true,situacao});
 }
 campanhas.sort((a,b)=>b.ano-a.ano||a.clube.localeCompare(b.clube,'pt-BR'));
 const status=t.aposentado?'encerrado':t.demitido||t.desempregado?'sem-clube':!t.clube||t.clubeInicialEscolhido===false?'inicio':'empregado';
 return {status,equipeAtual:status==='empregado'?texto(t.clube):null,tipoEquipeAtual:status==='empregado'&&['clube','selecao'].includes(t.tipoEquipe)?t.tipoEquipe:null,estilo:texto(t.estilo),origem:texto(t.origem),campanhas,anosRegistrados:new Set(campanhas.map(x=>x.ano)).size,equipesRegistradas:new Set(campanhas.map(x=>JSON.stringify([x.clube,x.tipoEquipe]))).size};
}
