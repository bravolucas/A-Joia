// Agenda de leitura: usa o relógio e as filas existentes. Nenhum evento aqui
// é executável por si só; avançar continua sendo responsabilidade do motor.
const validaData=d=>Number.isFinite(d);
const id=(...p)=>JSON.stringify(p);
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2;
const round=(n)=>Math.floor(n+1e-9);
export function proximasRodadasMundoHistoria(mundo,ligaUsuario){
 if(!mundo||!Number.isInteger(mundo.ano))return [];
 const equipes=new Map(),contagens=new Map();
 for(const e of mundo.equipes||[])if(e?.nome&&e.liga)equipes.set(e.nome,e.liga);
 for(const liga of equipes.values())contagens.set(liga,(contagens.get(liga)||0)+1);
 const eventos=[];
 for(const [liga,n] of contagens){
  // Série C/D não têm o mesmo calendário de ida e volta. Não fabricar rodadas.
  if(liga===ligaUsuario||liga==='serieC'||liga==='serieD'||n<2)continue;
  const periodo=mundo.periodos?.[liga],e=mundo.ligas?.[liga];
  if(!validaData(periodo?.inicio)||!validaData(periodo?.fim)||periodo.fim<=periodo.inicio)continue;
  if(e?.origem&&e.origem!=='simulacao-global')continue;
  const progresso=e?.progresso??0;
  if(!Number.isFinite(progresso)||progresso<0||progresso>=1)continue;
  const total=2*(n+n%2-1),rodada=round(total*progresso)+1;
  if(rodada>total)continue;
  const data=rodada===total?periodo.fim:periodo.inicio+rodada/total*(periodo.fim-periodo.inicio);
  eventos.push({id:id('mundo',mundo.ano,liga,rodada),tipo:'mundo',ano:mundo.ano,liga,rodada,total,data,status:'previsto'});
 }
 return eventos;
}
export function agendaUniversoHistoria(t,{agenda=[],proximo=null,copa=null}={}){
 if(!habilitado(t))return null;
 const ano=t.ano,clube=t.clube;
 if(!Number.isInteger(ano)||!clube||t.demitido||t.desempregado||t.fase!=='calendario')return {eventos:[],semData:[],ano};
 const m=t.temporadaPausada?.mundo,porId=new Map();
 function inserir(e){if(e&&validaData(e.data))porId.set(e.id,e);}
 function liga(x){if(!Number.isInteger(x?.indice)||!Number.isInteger(x.rodada)||!validaData(x.data))return null;
  return {id:id('liga',ano,clube,t.liga,x.indice),tipo:x.adversario?.folga?'folga':'liga',ano,data:x.data,liga:t.liga,rodada:x.rodada,adversario:x.adversario?.nome??null,status:'previsto'};
 }
 for(const x of agenda)inserir(liga(x));
 const deCopa=x=>x&&validaData(x.data)&&typeof x.campanha?.nome==='string'?{id:id('copa',ano,clube,x.campanha.nome,x.chave??x.campanha.fase??'',x.data),tipo:'copa',ano,data:x.data,competicao:x.campanha.nome,adversario:typeof x.decisao?.adversario==='string'?x.decisao.adversario:null,status:'previsto'}:null;
 let seguinte=null;
 if(proximo?.tipo==='liga')seguinte=liga(proximo);
 if(proximo?.tipo==='copa')seguinte=deCopa(proximo);
 if(proximo?.tipo==='playoff'&&validaData(proximo.data))seguinte={id:id('playoff',ano,clube,proximo.chave??proximo.fase??'',proximo.data),tipo:'playoff',ano,data:proximo.data,competicao:'Playoffs da Série B',adversario:proximo.adversario?.nome??null,status:'previsto'};
 if(proximo?.tipo==='marco'&&validaData(proximo.data))seguinte={id:id('marco',ano,clube,proximo.marco?.id??proximo.chave??'',proximo.data),tipo:'marco',ano,data:proximo.data,competicao:proximo.marco?.titulo??'Etapa da competição',status:'previsto'};
 inserir(deCopa(copa));
 if(seguinte)inserir({...seguinte,status:'proximo'});
 const j=t.janelaIntermediariaHistoria;
 if(j?.clube===clube&&j.ano===ano&&j.versao===1&&['aberta','encerrada'].includes(j.status)&&validaData(j.data))inserir({id:id('mercado',ano,clube),tipo:'mercado',ano,data:j.data,status:j.status});
 for(const e of proximasRodadasMundoHistoria(m,t.liga))if(e.ano===ano)inserir(e);
 const recentes=new Map();
 for(const j of t.calendarioRecentes||[]){
  if(j?.ano!==ano||!j.partidaId||j.agregado||!validaData(j.data)||j.escalacao?.clube!==clube||![j.casa,j.fora].includes(clube)||!Number.isInteger(j.golsCasa)||!Number.isInteger(j.golsFora)||j.golsCasa<0||j.golsFora<0)continue;
  const e={id:id('resultado',ano,j.partidaId),tipo:'resultado',ano,data:j.data,competicao:j.competicao,casa:j.casa,fora:j.fora,golsCasa:j.golsCasa,golsFora:j.golsFora,status:'registrado'};
  const velho=recentes.get(e.id);
  if(velho===null)continue;
  if(velho&&JSON.stringify(velho)!==JSON.stringify(e))recentes.set(e.id,null);else recentes.set(e.id,e);
 }
 for(const e of recentes.values())inserir(e);
 const ordem={resultado:0,mercado:1,liga:2,folga:2,playoff:3,copa:4,marco:5,mundo:6};
 // Em datas idênticas, a indicação de próxima decisão vem do motor real.
 const eventos=[...porId.values()].sort((a,b)=>a.data-b.data||Number(b.status==='proximo')-Number(a.status==='proximo')||ordem[a.tipo]-ordem[b.tipo]||a.id.localeCompare(b.id));
 const semData=[];
 if(m?.equipes?.some(e=>e.liga==='serieC')&&t.liga!=='serieC'&&!m.ligas?.serieC?.edicaoSerieC?.campeao)semData.push('Série C: calendário especial, sem rodadas mundiais datadas neste motor.');
 if(t.copasEmJogo?.campeonatos?.some((x,i)=>i!==t.copasEmJogo.indice&&!t.copasEmJogo.concluidas?.includes(i)))semData.push('Outras fases de copa: datas confirmadas conforme o avanço do sorteio.');
 return {eventos,semData,ano};
}
