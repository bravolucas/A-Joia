import {provaTituloSerieCHistoria,nomeSerieCHistoria} from './provaTituloSerieCHistoria.js';
// Projeção somente de leitura. Notícias não são fonte de resultados nem alteram o save.
const texto=v=>typeof v==='string'&&v.trim().length>0;
const anoValido=v=>Number.isInteger(v)&&v>0;
const placar=v=>Number.isInteger(v)&&v>=0;
const chave=(...partes)=>JSON.stringify(partes);
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
export function feedHistoria(c={}){
 const t=c.tecnico;
 if(!habilitado(t))return null;
 const u=t.universo||c.universo||{},mapa=new Map(),conflitos=new Set();
 const adicionar=(id,noticia)=>{
  if(conflitos.has(id))return;
  const anterior=mapa.get(id);
  if(anterior){if(JSON.stringify(anterior)!==JSON.stringify(noticia)){mapa.delete(id);conflitos.add(id);}return;}
  mapa.set(id,noticia);
 };
 // Edição e placar são fontes distintas. Não inferir um título pela primeira
 // posição de uma tabela, por um rumor ou por uma fase ainda pendente.
 for(const e of u.edicoes||[]){
  if(!anoValido(e?.ano)||!texto(e.nome)||e.finalPendente||
    ['eliminatorias','amistoso'].includes(e.tipo))continue;
  // Série C tem fase classificatória, quadrangulares e final; o legado pode
  // preencher campeão provisório com o líder. Não noticiar sem prova explícita.
  const serieC=!!e.serieC||nomeSerieCHistoria(e.nome);
  const prova=serieC?provaTituloSerieCHistoria(e.serieC):null;
  const campeao=serieC?prova?.campeao:e.campeao;
  if(!texto(campeao))continue;
  const id=chave('edicao',e.ano,e.nome);
  adicionar(id,{id,ano:e.ano,tipo:serieC||e.tipo==='liga'?'liga':'titulo',clube:campeao,
   texto:campeao+' é campeão · '+e.nome,fonte:{tipo:'edicao',ano:e.ano,nome:e.nome,campeao,...(prova?{vice:prova.vice,criterio:prova.criterio,agregado:prova.agregado}:{})}});
 }
 // A central legada conserva recordes, não o universo de todas as negociações.
 // Uma maior compra ou venda comprovada não deve ser apresentada como "maior do ano".
 for(const [clube,reg] of Object.entries(u.mercadoClubes||{})){
  for(const [tipo,m] of [['compra',reg?.maiorCompra],['venda',reg?.maiorVenda]]){
   if(!texto(clube)||!anoValido(m?.ano)||!texto(m.nome)||!Number.isFinite(m.valor)||m.valor<=0||!texto(m.clube)||m.clube===clube)continue;
   const de=tipo==='compra'?m.clube:clube,para=tipo==='compra'?clube:m.clube;
   const id=chave('recorde',m.ano,String(m.id??m.nome),de,para,m.valor);
   adicionar(id,{id,ano:m.ano,tipo:'mercado',clube:para,
    texto:'Negócio registrado: '+m.nome+' · '+de+' → '+para+' · € '+m.valor.toLocaleString('pt-BR'),
    fonte:{tipo:'recorde',ano:m.ano,atleta:String(m.id??m.nome),de,para,valor:m.valor}});
  }
 }
 // Somente partidas concluídas com identificador canônico, não agregado ou prévia.
 for(const j of t.calendarioRecentes||[]){
  if(!anoValido(j?.ano)||!texto(j.partidaId)||j.agregado||j.finalPendente||!texto(j.competicao)||
    !texto(j.casa)||!texto(j.fora)||j.casa===j.fora||!placar(j.golsCasa)||!placar(j.golsFora))continue;
  if(j.escalacao?.clube!==t.clube||![j.casa,j.fora].includes(t.clube))continue;
  const id=chave('partida',j.ano,j.partidaId);
  adicionar(id,{id,ano:j.ano,tipo:'partida',clube:t.clube,
   texto:j.casa+' '+j.golsCasa+' × '+j.golsFora+' '+j.fora+' · '+j.competicao,
   fonte:{tipo:'partida',ano:j.ano,partidaId:j.partidaId,nome:j.competicao,casa:j.casa,fora:j.fora,golsCasa:j.golsCasa,golsFora:j.golsFora}});
 }
 // F13: mudanças profissionais registradas pelo mercado canônico.
 // Excluir inicializações sem nome recuperável, rumores e estados inferidos.
 const mercado=t.mercadoTecnicosIA;
 const rotulos={'contratacao':'Contratação','contratacao-externa':'Contratação','contratacao-usuario':'Contratação','demissao-desempenho':'Demissão','demissao-usuario':'Demissão','fim-contrato':'Fim de contrato','saida-usuario':'Saída','contratado-outro-clube':'Saída para outro clube','aposentadoria':'Aposentadoria'};
 for(const e of mercado?.eventos||[]){
  if(!anoValido(e?.ano)||!texto(e.clube)||!texto(e.tecnicoId)||!Object.hasOwn(rotulos,e.tipo))continue;
  const nome=e.tecnicoId==='usuario'?c.nome:mercado.tecnicos?.[e.tecnicoId]?.nome;
  if(!texto(nome))continue;
  const id=chave('tecnico',e.ano,e.clube,e.tecnicoId,e.tipo);
  adicionar(id,{id,ano:e.ano,tipo:'tecnico',clube:e.clube,texto:rotulos[e.tipo]+' · '+nome+' · '+e.clube,
   fonte:{tipo:'evento-profissional',ano:e.ano,clube:e.clube,tecnicoId:e.tecnicoId,evento:e.tipo}});
 }
 const ordem={partida:0,titulo:1,liga:2,mercado:3,tecnico:4};
 const fatos=[...mapa.values()].sort((a,b)=>b.ano-a.ano||ordem[a.tipo]-ordem[b.tipo]||a.id.localeCompare(b.id));
 // Textos antigos seguem acessíveis em uma categoria separada, sem selo de referência.
 const legados=(u.noticias||[]).filter(n=>anoValido(n?.ano)&&texto(n.texto)).map((n,i)=>({...n,id:chave('legado',n.ano,i),fonte:null}));
 return {fatos,legados,anos:[...new Set([...fatos,...legados].map(n=>n.ano))].sort((a,b)=>b-a)};
}
export function selecionarFeedHistoria(feed,{ano,tipo='todos',limite=0}={}){
 if(!feed)return [];
 const atual=feed.anos.includes(ano)?ano:feed.anos[0];
 const lista=tipo==='legado'?feed.legados:feed.fatos;
 const itens=lista.filter(n=>n.ano===atual&&(tipo==='todos'||tipo==='legado'||n.tipo===tipo));
 return limite>0?itens.slice(0,limite):itens;
}
