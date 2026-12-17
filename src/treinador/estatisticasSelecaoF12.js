import {resolverInscricaoF12} from './inscricaoSelecaoF12.js';
// Estatísticas internacionais consultivas: apenas fichas registradas da própria seleção.
// Não usa o arquivo de clubes nem preenche ausências com estimativas.
const idValido=id=>Number.isSafeInteger(id)||typeof id==='string'&&!!id.trim();
const inteiro=v=>Number.isSafeInteger(v)&&v>=0;
const tipos=new Set(['copaMundo','continentalSelecao','eliminatorias','amistoso']);
const novoRelatorio=()=>({partidas:0,semFicha:0,divergentes:0,atletas:new Map()});
const novoAtleta=id=>({id,nome:null,jogos:0,gols:0,assistencias:0,minutos:0,jogosComMinutos:0,defesas:0,jogosComDefesas:0});
const finalizar=(r,anos)=>({anos,partidas:r.partidas,semFicha:r.semFicha,divergentes:r.divergentes,
 atletas:[...r.atletas.values()].map(a=>({...a,minutos:a.jogosComMinutos?a.minutos:null,defesas:a.jogosComDefesas?a.defesas:null})).sort((a,b)=>b.gols-a.gols||b.assistencias-a.assistencias||b.jogos-a.jogos||a.id.localeCompare(b.id))});

// Uma única consolidação resolve duplicidades antes de gerar recortes anuais.
// Assim, uma partida com identidade divergente nunca reaparece ao filtrar um ano.
function consolidarSelecaoF12(t){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe!=='selecao'||!t.selecao||!t.clube)return null;
 const temporadas=Array.isArray(t.temporadas)?t.temporadas:[];
 const fontes=new Map(),anos=new Set();
 // Inscrições F12 novas são a fonte de elegibilidade. Registros legados permanecem consultáveis.
 const jogosElegiveis=(cp,ano)=>{
  const jogos=Array.isArray(cp.jogosUsuario)?cp.jogosUsuario:[];
  if(!cp.inscricaoSelecaoF12)return jogos;
  // Janelas antigas omitiam o ano na própria competição; o arquivo anual
  // e a inscrição ainda precisam concordar. Um ano explicitamente errado não é aceito.
  const lista=(cp.ano??ano)===ano?resolverInscricaoF12(t,{...cp,ano,usuario:t.clube}):null;
  const ids=lista&&new Set(lista.map(p=>String(p.id)));
  return jogos.map(j=>{
   if(!j)return j;
   const lado=j.casa===t.clube?0:j.fora===t.clube?1:-1;
   if(lado<0)return j;
   const f=j.lancesAtletas?.[lado];
   // Não creditar partidas sem inscrição válida ou com participantes de fora da lista.
   return ids&&Array.isArray(f?.ids)&&f.ids.every(id=>ids.has(String(id)))?j:{...j,lancesAtletas:null};
  });
 };
 const chave=(ano,cp)=>JSON.stringify([ano,cp.tipo,cp.nome]);
 for(const a of temporadas){
  if(a?.tipoEquipe!=='selecao'||a.clube!==t.clube||!Number.isSafeInteger(a.ano)||!a.convocadosSelecao?.some(p=>p?.nac===t.selecao))continue;
  anos.add(a.ano);
  for(const cp of a.torneios||[])if(tipos.has(cp.tipo)&&cp.selecao===t.clube){
   const k=chave(a.ano,cp),jogos=jogosElegiveis(cp,a.ano);
   fontes.set(k,{ano:a.ano,jogos:[...(fontes.get(k)?.jogos||[]),...jogos]});
  }
 }
 const agenda=t.copasEmJogo;
 if(agenda?.clube===t.clube&&Number.isSafeInteger(agenda.ano)){
  anos.add(agenda.ano);
  for(const cp of agenda.campeonatos||[])if(tipos.has(cp.tipo)&&cp.selecao===t.clube&&cp.usuario===t.clube&&cp.ano===agenda.ano){
   // A agenda contém a versão cumulativa mais recente; não somar seu resumo.
   fontes.set(chave(agenda.ano,cp),{ano:agenda.ano,jogos:jogosElegiveis(cp,agenda.ano)});
  }
 }
 const geral=novoRelatorio(),porAno=new Map([...anos].map(ano=>[ano,novoRelatorio()]));
 const fichas=new Map(),conflitos=new Map();
 const semFicha=ano=>{geral.semFicha++;porAno.get(ano).semFicha++;};
 for(const {ano,jogos} of fontes.values())for(const j of jogos){
  if(!j||j.agregado||j.dinamicaHistoria?.encerramento?.antesDoInicio||!inteiro(j.golsCasa)||!inteiro(j.golsFora))continue;
  const lado=j.casa===t.clube?0:j.fora===t.clube?1:-1;if(lado<0)continue;
  const f=j.lancesAtletas?.[lado];
  if(!idValido(j.partidaId)||!Array.isArray(f?.ids)||!f.ids.length||!Array.isArray(f.gols)){semFicha(ano);continue;}
  const id=String(j.partidaId),assinatura=JSON.stringify([ano,j.casa,j.fora,j.golsCasa,j.golsFora,f]);
  const anterior=fichas.get(id);
  if(anterior){
   if(anterior.assinatura!==assinatura){
    const afetados=conflitos.get(id)||new Set([anterior.ano]);afetados.add(ano);conflitos.set(id,afetados);
   }
   continue;
  }
  fichas.set(id,{assinatura,f,j,ano});
 }
 geral.divergentes=conflitos.size;
 for(const afetados of conflitos.values())for(const ano of afetados)porAno.get(ano).divergentes++;
 for(const [id,{f,j,ano}] of fichas){
  if(conflitos.has(id))continue;
  const nomes=new Map((j.participantesHistoria||[]).filter(p=>idValido(p?.id)).map(p=>[String(p.id),p.nome]));
  for(const p of [...(j.escalacao?.titulares||[]).map(x=>x.jogador),...(j.escalacao?.banco||[])])if(idValido(p?.id)&&!nomes.has(String(p.id)))nomes.set(String(p.id),p.nome);
  const presentes=new Map();
  f.ids.forEach((p,i)=>{
   if(!idValido(p)||presentes.has(String(p))||f.minutos?.[i]===0)return;
   presentes.set(String(p),i);
  });
  if(!presentes.size){semFicha(ano);continue;}
  const gks=Array.isArray(f.goleiros)?f.goleiros:Array.isArray(f.goleiro)?[f.goleiro]:[];
  const gols=new Map(),assistencias=new Map();
  for(const g of f.gols){
   if(!Array.isArray(g))continue;
   const autor=String(g[0]),assist=String(g[1]);
   if(presentes.has(autor))gols.set(autor,(gols.get(autor)||0)+1);
   if(g[1]!=null&&assist!==autor&&presentes.has(autor)&&presentes.has(assist))assistencias.set(assist,(assistencias.get(assist)||0)+1);
  }
  for(const r of [geral,porAno.get(ano)]){
   r.partidas++;
   for(const [p,i] of presentes){
    const a=r.atletas.get(p)||novoAtleta(p);
    a.nome=nomes.get(p)||a.nome;a.jogos++;
    a.gols+=gols.get(p)||0;a.assistencias+=assistencias.get(p)||0;
    if(inteiro(f.minutos?.[i])){a.minutos+=f.minutos[i];a.jogosComMinutos++;}
    const gk=gks.find(g=>String(g?.[0])===p&&inteiro(g[1]));
    if(gk){a.defesas+=gk[1];a.jogosComDefesas++;}
    r.atletas.set(p,a);
   }
  }
 }
 const ordem=[...anos].sort((a,b)=>b-a);
 return {geral:finalizar(geral,ordem),porAno:new Map([...porAno].map(([ano,r])=>[ano,finalizar(r,ordem)]))};
}

export function estatisticasSelecaoF12(t,anoFiltro=null){
 const h=consolidarSelecaoF12(t);
 if(!h)return null;
 return anoFiltro===null?h.geral:h.porAno.get(anoFiltro)||finalizar(novoRelatorio(),h.geral.anos);
}

// Recortes anuais consistentes com a consolidação geral, sem recalcular cada ano.
export function estatisticasAnuaisSelecaoF12(t){
 const h=consolidarSelecaoF12(t);
 return h?h.geral.anos.map(ano=>({ano,...h.porAno.get(ano)})):[];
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
  const h=consolidarSelecaoF12(contexto),atleta=h?.geral.atletas.find(p=>p.id===String(id));
  if(!atleta)return [];
  const temporadas=h.geral.anos.flatMap(ano=>{const p=h.porAno.get(ano)?.atletas.find(p=>p.id===String(id));return p?[{ano,...p}]:[];});
  return [{...s,...atleta,temporadas}];
 });
}
