// F11.1/F11.6 — currículo consultivo derivado das campanhas registradas.
// Não é classificação por OVR; valores ausentes continuam desconhecidos.
const inteiro=n=>Number.isSafeInteger(n)&&n>=0?n:null;
const texto=x=>typeof x==='string'&&x.trim()?x:null;
export function curriculoProfissionalF11(t,{clubes=[],selecoes=[],titulos=null}={}){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return null;
 const campanhas=[],vistos=new Set(),clubesConhecidos=new Set(clubes.map(x=>x.nome));
 const catalogoClubes=new Map(clubes.map(x=>[x.nome,x])),catalogoSelecoes=new Map(selecoes.map(x=>[x.nome,x]));
 const titulosPorCampanha=new Map();
 for(const x of Array.isArray(titulos)?titulos:[]){if(!Number.isSafeInteger(x?.ano)||!texto(x.clube)||!texto(x.nome))continue;const k=JSON.stringify([x.ano,x.clube]);if(!titulosPorCampanha.has(k))titulosPorCampanha.set(k,new Set());titulosPorCampanha.get(k).add(x.nome);}
 for(const a of t.temporadas||[]){
  if(!Number.isSafeInteger(a?.ano)||!texto(a.clube))continue;
  const tipoEquipe=['clube','selecao'].includes(a.tipoEquipe)?a.tipoEquipe:a.selecaoNome===a.clube||a.liga?.startsWith?.('selecao:')?'selecao':clubesConhecidos.has(a.clube)?'clube':catalogoSelecoes.has(a.clube)?'selecao':null;
  const chave=JSON.stringify([a.ano,a.clube,tipoEquipe]);
  if(vistos.has(chave))continue;vistos.add(chave);
  const vitorias=inteiro(a.vitorias),empates=inteiro(a.empates),derrotas=inteiro(a.derrotas);
  const contagemCompleta=[vitorias,empates,derrotas].every(x=>x!==null);
  const soma=contagemCompleta?vitorias+empates+derrotas:null;
  const jogos=inteiro(a.jogos)??soma;
  const aproveitamento=contagemCompleta&&jogos>0&&soma===jogos?Math.round(100*(3*vitorias+empates)/(3*jogos)):null;
  const situacao=a.pediuDemissao?'saida-voluntaria':a.demitido&&!a.avaliacaoDiretoria?.pendente?'demissao':a.interrompida?'interrompida':a.avaliacaoDiretoria?.pendente?'avaliacao-pendente':'registrada';
  const mercado=tipoEquipe==='clube'?catalogoClubes.get(a.clube):tipoEquipe==='selecao'?catalogoSelecoes.get(a.clube):null;
  campanhas.push({chave,objetivoCumprido:typeof a.cumpriuObjetivo==='boolean'?a.cumpriuObjetivo:null,avaliacaoPendente:!!(a.avaliacaoDiretoria?.pendente||a.avaliacaoSelecaoPendente),interrompida:!!(a.interrompida||a.pediuDemissao),ano:a.ano,clube:a.clube,tipoEquipe,mercado:texto(mercado?.pais),liga:texto(a.liga),competicao:texto(a.competicao),jogos,vitorias,empates,derrotas,aproveitamento,posicao:Number.isSafeInteger(a.posicao)&&a.posicao>0?a.posicao:null,promovido:a.acesso===true||!!(texto(a.acesso?.de)&&texto(a.acesso?.para)&&a.acesso.de!==a.acesso.para)||a.promovido===true,rebaixado:a.rebaixado===true||!!(texto(a.rebaixado?.de)&&texto(a.rebaixado?.para)&&a.rebaixado.de!==a.rebaixado.para),titulos:Array.isArray(titulos)?[...(titulosPorCampanha.get(JSON.stringify([a.ano,a.clube]))||[])]:null,situacao});
 }
 campanhas.sort((a,b)=>b.ano-a.ano||a.clube.localeCompare(b.clube,'pt-BR'));
 // Experiência territorial comprovada por campanhas, não reputação presumida.
 const mercados=new Map(),ligas=new Map();
 const acumular=(mapa,chave,a)=>{if(!chave)return;let x=mapa.get(chave);if(!x){x={nome:chave,campanhas:0,anos:new Set(),clubes:new Set(),jogos:0,comJogos:0,titulos:0,comTitulos:0};mapa.set(chave,x);}x.campanhas++;x.anos.add(a.ano);x.clubes.add(a.clube);if(a.jogos!==null){x.jogos+=a.jogos;x.comJogos++;}if(a.titulos!==null){x.titulos+=a.titulos.length;x.comTitulos++;}};
 for(const a of campanhas){acumular(mercados,a.mercado,a);acumular(ligas,a.liga,a);}
 const resumir=mapa=>[...mapa.values()].map(x=>({...x,anos:x.anos.size,clubes:x.clubes.size,jogos:x.comJogos===x.campanhas?x.jogos:null,titulos:x.comTitulos===x.campanhas?x.titulos:null})).sort((a,b)=>b.campanhas-a.campanhas||a.nome.localeCompare(b.nome,'pt-BR'));
 // A loja registra cursos/mentoria, não certificações oficiais. Não atribuir
 // níveis de licença ou idioma com base em país, OVR ou bônus formacaoLoja.
 const formacao=[],registros=new Set();
 const incluir=(tipo,ano,clube=null)=>{if(!Number.isSafeInteger(ano))return;const chave=JSON.stringify([tipo,ano]);if(registros.has(chave))return;registros.add(chave);formacao.push({tipo,ano,clube:texto(clube)});};
 for(const x of t.carteiraTecnico?.compras||[]){if(x?.id==='licenca')incluir('curso',x.ano,x.clube);else if(x?.id==='mentoria')incluir('mentoria',x.ano,x.clube);}
 for(const x of t.anoSabatico||[])if(x?.escolha==='curso')incluir('curso-sabatico',x.ano);
 formacao.sort((a,b)=>b.ano-a.ano||a.tipo.localeCompare(b.tipo));
 const status=t.aposentado?'encerrado':t.demitido||t.desempregado?'sem-clube':!t.clube||t.clubeInicialEscolhido===false?'inicio':'empregado';
 return {status,equipeAtual:status==='empregado'?texto(t.clube):null,tipoEquipeAtual:status==='empregado'&&['clube','selecao'].includes(t.tipoEquipe)?t.tipoEquipe:null,estilo:texto(t.estilo),origem:texto(t.origem),campanhas,mercados:resumir(mercados),ligas:resumir(ligas),campanhasSemMercado:campanhas.filter(a=>!a.mercado).length,formacao,anosRegistrados:new Set(campanhas.map(x=>x.ano)).size,equipesRegistradas:new Set(campanhas.map(x=>JSON.stringify([x.clube,x.tipoEquipe]))).size};
}
