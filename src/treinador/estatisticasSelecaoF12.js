// Estatísticas internacionais consultivas: apenas fichas registradas da própria seleção.
// Não usa o arquivo de clubes nem preenche ausências com estimativas.
const idValido=id=>Number.isSafeInteger(id)||typeof id==='string'&&!!id.trim();
const inteiro=v=>Number.isSafeInteger(v)&&v>=0;
const tipos=new Set(['copaMundo','continentalSelecao','eliminatorias','amistoso']);
export function estatisticasSelecaoF12(t,anoFiltro=null){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe!=='selecao'||!t.selecao||!t.clube)return null;
 const anoOk=a=>Number.isSafeInteger(a)&&(anoFiltro===null||a===anoFiltro);
 const temporadas=Array.isArray(t.temporadas)?t.temporadas:[];
 const fontes=new Map(),anos=new Set();
 const chave=(ano,cp)=>JSON.stringify([ano,cp.tipo,cp.nome]);
 for(const a of temporadas){
  if(a?.tipoEquipe!=='selecao'||a.clube!==t.clube||!Number.isSafeInteger(a.ano)||!a.convocadosSelecao?.some(p=>p?.nac===t.selecao))continue;
  anos.add(a.ano);if(!anoOk(a.ano))continue;
  for(const cp of a.torneios||[])if(tipos.has(cp.tipo)&&cp.selecao===t.clube){
   const k=chave(a.ano,cp),jogos=cp.jogosUsuario||[];
   fontes.set(k,[...(fontes.get(k)||[]),...jogos]);
  }
 }
 const agenda=t.copasEmJogo;
 if(agenda?.clube===t.clube&&Number.isSafeInteger(agenda.ano)){
  anos.add(agenda.ano);
  if(anoOk(agenda.ano))for(const cp of agenda.campeonatos||[])if(tipos.has(cp.tipo)&&cp.selecao===t.clube&&cp.usuario===t.clube&&cp.ano===agenda.ano){
   const k=chave(agenda.ano,cp);
   // A agenda contém a versão cumulativa mais recente; não somar seu resumo.
   fontes.set(k,cp.jogosUsuario||[]);
  }
 }
 const fichas=new Map(),conflitos=new Set();let semFicha=0;
 for(const jogos of fontes.values())for(const j of jogos){
  if(!j||j.agregado||j.dinamicaHistoria?.encerramento?.antesDoInicio)continue;
  const lado=j.casa===t.clube?0:j.fora===t.clube?1:-1;if(lado<0)continue;
  const f=j.lancesAtletas?.[lado];
  if(!idValido(j.partidaId)||!Array.isArray(f?.ids)||!f.ids.length||!Array.isArray(f.gols)){semFicha++;continue;}
  const id=String(j.partidaId),assinatura=JSON.stringify([j.casa,j.fora,j.golsCasa,j.golsFora,f]);
  if(fichas.has(id)){if(fichas.get(id).assinatura!==assinatura)conflitos.add(id);continue;}
  fichas.set(id,{assinatura,f,j});
 }
 const atletas=new Map();let partidas=0;
 for(const [id,{f,j}] of fichas){
  if(conflitos.has(id))continue;
  const nomes=new Map((j.participantesHistoria||[]).filter(p=>idValido(p?.id)).map(p=>[String(p.id),p.nome]));
  for(const p of [...(j.escalacao?.titulares||[]).map(x=>x.jogador),...(j.escalacao?.banco||[])])if(idValido(p?.id)&&!nomes.has(String(p.id)))nomes.set(String(p.id),p.nome);
  const presentes=new Map();
  f.ids.forEach((p,i)=>{
   if(!idValido(p)||presentes.has(String(p))||f.minutos?.[i]===0)return;
   presentes.set(String(p),i);
  });
  if(!presentes.size){semFicha++;continue;}partidas++;
  for(const [p,i] of presentes){
   const a=atletas.get(p)||{id:p,nome:null,jogos:0,gols:0,assistencias:0,minutos:0,jogosComMinutos:0,defesas:0,jogosComDefesas:0};
   a.nome=nomes.get(p)||a.nome;a.jogos++;
   if(inteiro(f.minutos?.[i])){a.minutos+=f.minutos[i];a.jogosComMinutos++;}
   const gks=Array.isArray(f.goleiros)?f.goleiros:Array.isArray(f.goleiro)?[f.goleiro]:[];
   const gk=gks.find(g=>String(g?.[0])===p&&inteiro(g[1]));
   if(gk){a.defesas+=gk[1];a.jogosComDefesas++;}
   atletas.set(p,a);
  }
  for(const g of f.gols){if(!Array.isArray(g))continue;
   const autor=String(g[0]),assist=String(g[1]);
   if(presentes.has(autor))atletas.get(autor).gols++;
   if(g[1]!=null&&assist!==autor&&presentes.has(autor)&&presentes.has(assist))atletas.get(assist).assistencias++;
  }
 }
 return {anos:[...anos].sort((a,b)=>b-a),partidas,semFicha,divergentes:conflitos.size,
  atletas:[...atletas.values()].map(a=>({...a,minutos:a.jogosComMinutos?a.minutos:null,defesas:a.jogosComDefesas?a.defesas:null})).sort((a,b)=>b.gols-a.gols||b.assistencias-a.assistencias||b.jogos-a.jogos||a.id.localeCompare(b.id))};
}

// Líderes do recorte exibido, não recordes absolutos do mundo.
// Empates são preservados; minutos incompletos não disputam a marca de minutagem.
export function lideresInternacionaisF12(relatorio){
 const atletas=Array.isArray(relatorio?.atletas)?relatorio.atletas:[];
 const metricas=[
  ['jogos','Mais partidas registradas',a=>a.jogos],
  ['gols','Artilharia registrada',a=>a.gols],
  ['assistencias','Mais assistências registradas',a=>a.assistencias],
  ['minutos','Mais minutos (fichas completas)',a=>a.jogos>0&&a.jogosComMinutos===a.jogos?a.minutos:null],
  ['defesas','Mais defesas registradas',a=>a.jogosComDefesas>0?a.defesas:null],
 ];
 return metricas.flatMap(([id,titulo,medir])=>{
  const validos=atletas.map(a=>({id:a.id,nome:a.nome,valor:medir(a),jogos:a.jogos})).filter(a=>Number.isFinite(a.valor)&&a.valor>0);
  if(!validos.length)return [];
  const valor=Math.max(...validos.map(a=>a.valor));
  const lideres=validos.filter(a=>a.valor===valor).sort((a,b)=>String(a.nome||a.id).localeCompare(String(b.nome||b.id),'pt-BR')||String(a.id).localeCompare(String(b.id)));
  return [{id,titulo,valor,lideres}];
 });
}

 // Recorte complementar da passagem do treinador, separado do arquivo geral.
export function perfilInternacionalF12(t,id){
 if(!idValido(id)||t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return [];
 const selecoes=new Map();
 for(const a of t.temporadas||[]){
  if(a?.tipoEquipe!=='selecao'||!a.clube||!Array.isArray(a.convocadosSelecao))continue;
  const nacs=new Set(a.convocadosSelecao.map(p=>p?.nac).filter(Boolean));
  if(nacs.size===1)selecoes.set(JSON.stringify([a.clube,[...nacs][0]]),{clube:a.clube,selecao:[...nacs][0]});
 }
 if(t.tipoEquipe==='selecao'&&t.clube&&t.selecao)selecoes.set(JSON.stringify([t.clube,t.selecao]),{clube:t.clube,selecao:t.selecao});
 return [...selecoes.values()].flatMap(s=>{
  const contexto={...t,...s,tipoEquipe:'selecao'};
  const h=estatisticasSelecaoF12(contexto),atleta=h?.atletas.find(p=>p.id===String(id));
  if(!atleta)return [];
  const temporadas=h.anos.flatMap(ano=>{const p=estatisticasSelecaoF12(contexto,ano)?.atletas.find(p=>p.id===String(id));return p?[{ano,...p}]:[];});
  return [{...s,...atleta,temporadas}];
 });
}
