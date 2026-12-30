// Cadastro compacto de profissionais fictícios. Um posto por clube e um clube por técnico.
import {prestigioClubeMercado} from './mercadoProfissionalV2.js';
import {perfilInstitucionalClube} from './perfilInstitucional.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hash=s=>[...String(s)].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
const sorte=(seed)=>hash(seed)/4294967296;
const USUARIO='usuario';
const nomes=['Alex','Daniel','Marco','Rafael','André','Gabriel','Bruno','Hugo','Victor','Matteo','Martin','David','Nicolas','Luis','Paulo','Thomas'];
const sobrenomes=['Costa','Silva','Martin','Ferreira','Moreau','Rossi','Santos','Alves','Mendes','García','Pereira','Lopes','Schmidt','Ramos','Cruz','Torres'];
const lista=clubes=>[...new Map(clubes.filter(c=>c.nome&&!['fora-piramide','serieD'].includes(c.liga)).map(c=>[c.nome,c])).values()].sort((a,b)=>a.nome.localeCompare(b.nome));
function novoTecnico(m,c,ano,seed){
 const id='ia-'+m.sequencia++,h=hash(seed+'|'+id),p=prestigioClubeMercado(c);
 const t={id,nome:nomes[h%nomes.length]+' '+sobrenomes[(h>>>8)%sobrenomes.length],idade:38+((h>>>16)%24),reputacao:clamp(Math.round(p-12+(h%17)),15,95),clube:null,temporadas:0,titulos:0,passagens:[],ultima:null,aposentado:false};
 m.tecnicos[id]=t;return t;
}
function evento(m,ano,tipo,clube,id,extra={}){m.eventos.push({ano,tipo,clube,tecnicoId:id,...extra});}
function contratar(m,c,t,ano,motivo='contratacao'){
 t.clube=c.nome;t.passagens.push({clube:c.nome,inicio:ano,fim:null,temporadas:0,titulos:0});
 m.postos[c.nome]={tecnicoId:t.id,desde:ano};evento(m,ano,motivo,c.nome,t.id);
}
function liberar(m,nome,ano,motivo){
 const p=m.postos[nome];if(!p)return;
 const t=m.tecnicos[p.tecnicoId];
 if(t){t.clube=null;const passagem=t.passagens.at(-1);if(passagem)passagem.fim=ano;if(motivo==='aposentadoria')t.aposentado=true;}
 m.postos[nome]={tecnicoId:null,desde:ano,motivoVaga:motivo,anterior:p.tecnicoId};evento(m,ano,motivo,nome,p.tecnicoId);
}
// Mérito recente desempata perfis compatíveis; não cria campanhas fictícias.
export function notaCandidatoLivreIA(t,nivel,ano){
 const distancia=Math.abs(t.reputacao+5-nivel);
 const ultima=t.ultima,recente=ultima&&Number.isInteger(ultima.ano)&&ultima.ano<ano&&ano-ultima.ano<=3;
 const merito=recente?clamp((Number.isFinite(ultima.delta)?ultima.delta:0)*.5+(ultima.campeao?3:0),-4,5)/(ano-ultima.ano):0;
 return -distancia+merito+Math.min(2,Math.max(0,t.temporadas||0)*.2);
}
function ocuparVaga(m,c,ano,seed){
 const p=m.postos[c.nome];if(!p||p.tecnicoId!==null)return;
 const nivel=prestigioClubeMercado(c);
 const livres=Object.values(m.tecnicos).filter(t=>!t.clube&&!t.aposentado&&t.id!==p.anterior&&t.idade<75&&Math.abs(t.reputacao+5-nivel)<=18&&(!t.atletaId||t.temporadas>0||nivel<=Math.min(72,t.reputacao+12)))
 .sort((a,b)=>notaCandidatoLivreIA(b,nivel,ano)-notaCandidatoLivreIA(a,nivel,ano)||a.id.localeCompare(b.id));
 contratar(m,c,livres[0]||novoTecnico(m,c,ano,seed),ano);
}
function finalizar(m){m.eventos=m.eventos.slice(-180);return m;}
export function criarMercadoTecnicosIA({clubes,ano,seed='mercado',clubeUsuario=null,janelaInicial=false}){
 const m={versao:1,sequencia:1,ultimoAno:null,postos:{},tecnicos:{},eventos:[]};
 const cs=lista(clubes),ligas=new Set();
 // A vaga mínima de cada liga nasce no projeto de menor prestígio disponível.
 // A ordem alfabética não deve bloquear o primeiro emprego de um iniciante.
 const ordem=janelaInicial?cs.slice().sort((a,b)=>prestigioClubeMercado(a)-prestigioClubeMercado(b)||a.nome.localeCompare(b.nome)):cs;
 for(const c of ordem){
  if(c.nome===clubeUsuario){m.postos[c.nome]={tecnicoId:USUARIO,desde:ano};continue;}
  const t=novoTecnico(m,c,ano,seed);t.clube=c.nome;t.passagens.push({clube:c.nome,inicio:ano,fim:null,temporadas:0,titulos:0});
  m.postos[c.nome]={tecnicoId:t.id,desde:ano};
  // Estado inicial fictício: contratos já terminados, não resultados inventados.
  if(janelaInicial&&(!ligas.has(c.liga)||sorte(seed+'|vaga|'+c.nome)<.16)){liberar(m,c.nome,ano,'fim-contrato');ligas.add(c.liga);}
 }
 return finalizar(m);
}
export const vagasMercadoTecnicosIA=m=>new Set(Object.entries(m?.postos||{}).filter(([,p])=>p.tecnicoId===null).map(([n])=>n));
export function trocarClubeMercadoIA(m,clubes,clube,ano,seed='mercado',{permitirInicial=false}={}){
 if(!m)return m;
 const n=structuredClone(m),cs=lista(clubes),destino=cs.find(c=>c.nome===clube);
 if(clube&&(!destino||(!permitirInicial&&n.postos[clube]?.tecnicoId!==null&&n.postos[clube]?.tecnicoId!==USUARIO)))return m;
 for(const [nome,p] of Object.entries(n.postos))if(p.tecnicoId===USUARIO&&nome!==clube)liberar(n,nome,ano,'saida-usuario');
 if(destino&&n.postos[clube]?.tecnicoId!==USUARIO){
  if(n.postos[clube]?.tecnicoId)liberar(n,clube,ano,'fim-contrato');
  n.postos[clube]={tecnicoId:USUARIO,desde:ano};evento(n,ano,'contratacao-usuario',clube,USUARIO);
 }
 return finalizar(n);
}
export function fecharJanelaMercadoIA(m,clubes,ano,seed='mercado'){
 if(!m)return m;const n=structuredClone(m);
 for(const c of lista(clubes))ocuparVaga(n,c,ano,seed);
 return finalizar(n);
}
export function rankingMercadoIA(classificacoes={}){
 return Object.fromEntries(Object.entries(classificacoes||{}).map(([liga,t])=>[liga,(Array.isArray(t)?t:t?.classificacao||t?.tabela||[]).map(x=>typeof x==='string'?x:x.nome||x.clube).filter(Boolean)]));
}
// Continuidade institucional: campanhas sucessivas influenciam o risco de saída.
export function riscoContinuidadeIA(instituicao,campanhas=[]){
 const recentes=(Array.isArray(campanhas)?campanhas:[]).slice(-3).filter(x=>Number.isFinite(x?.delta));
 const media=recentes.length?recentes.reduce((s,x)=>s+clamp(x.delta,-10,10)+(x.campeao?3:0),0)/recentes.length:0;
 return clamp(instituicao.riscoSaida-media*.018,.04,.55);
}
export function avancarMercadoTecnicosIA({mercado,clubes,ranking={},ano,seed='mercado',clubeUsuario=null,demitido=false,titulosPorClube={},transicoes=null,confianca=[]}){
 if(mercado?.ultimoAno!=null&&mercado.ultimoAno>=ano)return mercado;
 const cs=lista(clubes),mapa=new Map(cs.map(c=>[c.nome,c]));
 let m=mercado?structuredClone(mercado):criarMercadoTecnicosIA({clubes:cs,ano,seed,clubeUsuario});
 for(const c of cs)if(!m.postos[c.nome]){m.postos[c.nome]={tecnicoId:null,desde:ano,motivoVaga:'novo-clube'};ocuparVaga(m,c,ano,seed);}
 for(const nome of Object.keys(m.postos))if(!mapa.has(nome)){liberar(m,nome,ano,'fora-catalogo');delete m.postos[nome];}
 m=trocarClubeMercadoIA(m,cs,clubeUsuario,ano,seed,{permitirInicial:true});
 m=fecharJanelaMercadoIA(m,cs,ano,seed);
 // Snapshot dos ocupantes antes das decisões de fim de temporada.
 m.comandoAno={ano,postos:Object.fromEntries(Object.entries(m.postos).map(([nome,p])=>[nome,p.tecnicoId]))};
 const resultados=new Map();
 for(const [liga,nomesBrutos] of Object.entries(ranking)){
  const nomesLiga=Array.isArray(nomesBrutos)?[...new Set(nomesBrutos.filter(n=>mapa.has(n)))]:[];
  if(nomesLiga.length<2)continue;
  const ordem=nomesLiga.filter(n=>mapa.has(n)).slice().sort((a,b)=>prestigioClubeMercado({...mapa.get(b),liga})-prestigioClubeMercado({...mapa.get(a),liga})||a.localeCompare(b));
  nomesLiga.forEach((nome,i)=>{if(mapa.has(nome))resultados.set(nome,{liga,posicao:i+1,esperado:ordem.indexOf(nome)+1,total:nomesLiga.length});});
 }
 for(const t of Object.values(m.tecnicos)){
  if(t.aposentado)continue;t.idade++;
  if(!t.clube){if(t.idade>=75)t.aposentado=true;continue;}
  const c=mapa.get(t.clube),r=resultados.get(t.clube);if(!c)continue;
  const p=m.postos[c.nome];if(!r){if(t.idade>=75)liberar(m,c.nome,ano+1,'aposentadoria');continue;} // ausência de tabela não cria campanha ou demissão fictícia
  const delta=r.esperado-r.posicao,campeao=r.posicao===1;
  t.temporadas++;t.titulos+=campeao?1:0;t.ultima={ano,...r,delta,campeao};
  const conquistas=[...new Set(titulosPorClube[c.nome]||[])];
  t.conquistas=[...(t.conquistas||[]),...conquistas.map(nome=>({nome,ano,clube:c.nome}))];
  const passagem=t.passagens.at(-1);if(passagem){passagem.temporadas++;passagem.titulos+=campeao?1:0;passagem.campanhas=[...(Array.isArray(passagem.campanhas)?passagem.campanhas:[]).filter(x=>x?.ano<ano),{ano,delta,campeao}].slice(-3);}
  t.reputacao=clamp(Math.round(t.reputacao+clamp(delta*.6+(campeao?4:0),-6,7)),10,99);
  if(t.idade>=75){liberar(m,c.nome,ano+1,'aposentadoria');continue;}
  const instituicao=perfilInstitucionalClube(c.nome);
  if(delta<=-Math.max(3,Math.ceil(r.total*.22*instituicao.paciencia))&&r.posicao>r.total*.5)liberar(m,c.nome,ano+1,'demissao-desempenho');
  else if(ano-p.desde>=instituicao.contrato-1&&sorte(seed+'|fim|'+ano+'|'+c.nome)<riscoContinuidadeIA(instituicao,passagem?.campanhas))liberar(m,c.nome,ano+1,'fim-contrato');
 }
 if(demitido&&clubeUsuario&&m.postos[clubeUsuario]?.tecnicoId===USUARIO)liberar(m,clubeUsuario,ano+1,'demissao-usuario');
 // Clubes com vaga podem contratar profissionais valorizados de outros clubes,
 // liberando o posto de origem. Cada profissional se movimenta no máximo uma vez.
 const movidos=new Set();
 const abertas=cs.filter(c=>m.postos[c.nome]?.tecnicoId===null).sort((a,b)=>prestigioClubeMercado(b)-prestigioClubeMercado(a));
 for(const c of abertas){
  if(m.postos[c.nome]?.tecnicoId!==null||sorte(seed+'|movimento|'+ano+'|'+c.nome)>=.4)continue;
  const nivel=prestigioClubeMercado(c),candidatos=Object.values(m.tecnicos).filter(t=>t.clube&&!t.aposentado&&!movidos.has(t.id)&&t.ultima?.ano===ano&&(t.ultima.delta>=3||t.ultima.campeao)&&Math.abs(nivel-t.reputacao-5)<=16&&nivel>=prestigioClubeMercado(mapa.get(t.clube))+4).sort((a,b)=>b.reputacao-a.reputacao||a.id.localeCompare(b.id));
  const t=candidatos[0];if(!t)continue;const origem=t.clube;liberar(m,origem,ano+1,'contratado-outro-clube');contratar(m,c,t,ano+1,'contratacao-externa');movidos.add(t.id);
 }
 // Ingressantes começam na edição seguinte, sem idade ou campanha técnica
 // creditada antes da primeira contratação. Identidade do atleta preservada.
 if(Array.isArray(transicoes)){
  // Profissionais da lista de confiança do usuário seguem na ativa até os 70 anos.
  const fieis=new Set(confianca),fiel=p=>fieis.has(String(p.id))&&!(p.idade>=70);
  const equipe=(m.candidatosComissaoHistoria||[]).filter(p=>p.anoEntrada>=ano-3||fiel(p)).map(p=>({...p,idade:p.idade+1}));
  const usados=new Set([...Object.values(m.tecnicos).map(p=>String(p.atletaId??'')),...equipe.map(p=>String(p.atletaId))]);
  for(const p of transicoes){
   if(p?.atletaId==null||p.anoEntrada!==ano+1||usados.has(String(p.atletaId)))continue;
   usados.add(String(p.atletaId));
   if(p.cargo==='treinador'){
    if(Object.hasOwn(m.tecnicos,p.id))continue;
    m.tecnicos[p.id]={...p,clube:null,temporadas:0,titulos:0,passagens:[],ultima:null,aposentado:false};
    evento(m,ano+1,'transicao-atleta',p.ultimoClube,p.id);
   }else equipe.push(p);
  }
  const mantidos=equipe.filter(fiel);
  m.candidatosComissaoHistoria=[...equipe.filter(p=>!fiel(p)).slice(mantidos.length-64),...mantidos];
 }
 // Parte das vagas fica aberta durante a janela do usuário; as demais são preenchidas pela IA.
 const vagas=cs.filter(c=>m.postos[c.nome]?.tecnicoId===null);
 for(let i=0;i<vagas.length;i++){const c=vagas[i];if(i>0&&sorte(seed+'|preencher|'+ano+'|'+c.nome)<.45)ocuparVaga(m,c,ano+1,seed);}
 m.ultimoAno=ano;return finalizar(m);
}

// Projeção para os painéis antigos: não cria novos treinadores nem sorteia vínculos.
export function projetarTecnicosMundoV2(m){
 const converter=t=>({id:t.id,nome:t.nome,idade:t.idade,qualidade:t.reputacao,clube:t.clube,desde:t.passagens.at(-1)?.inicio,titulos:t.conquistas||[],passagens:t.passagens.map(p=>({clube:p.clube,desde:p.inicio,ate:p.fim,temporadas:p.temporadas})),aposentado:t.aposentado});
 const tecnicos={},temporada={},livres=[];
 for(const [nome,p] of Object.entries(m?.postos||{}))if(m.tecnicos[p.tecnicoId])tecnicos[nome]=converter(m.tecnicos[p.tecnicoId]);
 for(const [nome,id] of Object.entries(m?.comandoAno?.postos||{}))if(m.tecnicos[id])temporada[nome]=converter(m.tecnicos[id]);
 for(const t of Object.values(m?.tecnicos||{}))if(!t.clube&&!t.aposentado)livres.push(converter(t));
 return {tecnicos,temporada,livres};
}
