// Meses decimais do calendário do jogo: negativos pertencem ao ano anterior.
// Dados compactos por mês/atleta; não persiste cópias de elenco nem altera OVR.
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&Number.isInteger(t.ano);
const valido=n=>Number.isInteger(n)&&n>=0;
const identidade=p=>String(p?.mundoId??p?.id);
export function registrarAcompanhamentoMensalF2(t,j){
 if(!habilitado(t)||j?.ano!==t.ano||j.escalacao?.clube!==t.clube||typeof j.partidaId!=='string'||!j.partidaId||!Number.isFinite(j.data)||j.agregado||j.finalPendente||![j.casa,j.fora].includes(t.clube)||!valido(j.golsCasa)||!valido(j.golsFora))return t;
 if(j.data< -12||j.data>=14)return t;
 const anterior=t.acompanhamentoMensalF2;
 const base=anterior?.versao===1&&anterior.clube===t.clube&&anterior.ano===t.ano?anterior:{versao:1,clube:t.clube,ano:t.ano,meses:{},partidas:[],treinos:[]};
 if(base.partidas.includes(j.partidaId)||base.partidas.length>=256)return t;
 const mes=Math.floor(j.data),m=base.meses[mes]||{jogos:0,observados:0,minutosPossiveis:0,minutos:{},treinos:0,diasTreino:0,planos:{}};
 const duracao=j.prorrogacao||j.cargaFisicaHistoria?.some?.(x=>Array.isArray(x)&&x[1]>90)?120:90;
 const pares=j.cargaFisicaHistoria,ids=new Set();
 let soma=0,comFicha=Array.isArray(pares)&&pares.length>0;
 if(comFicha)for(const x of pares){
  if(!Array.isArray(x)||x[0]==null||ids.has(String(x[0]))||!valido(x[1])||x[1]>duracao){comFicha=false;break;}
  ids.add(String(x[0]));soma+=x[1];
 }
 comFicha=comFicha&&soma>=7*duracao&&soma<=11*duracao&&!j.dinamicaHistoria?.encerramento&&!j.wo;
 const minutos={...m.minutos};
 if(comFicha)for(const [id,n] of pares){const k=String(id);minutos[k]=(Object.hasOwn(minutos,k)?minutos[k]:0)+n;}
 const meses={...base.meses,[mes]:{...m,jogos:m.jogos+1,observados:m.observados+Number(comFicha),minutosPossiveis:m.minutosPossiveis+(comFicha?duracao:0),minutos}};
 // O treino pertence à sua própria data, não ao mês da partida seguinte.
 const treino=j.escalacao?.treinoHistoria,treinos=[...base.treinos];
 if(treino?.clube===t.clube&&treino.ano===t.ano&&typeof treino.chave==='string'&&!treinos.includes(treino.chave)&&treinos.length<256&&Number.isFinite(treino.dataTreino)&&treino.dataTreino>=-12&&treino.dataTreino<14&&Number.isInteger(treino.dias)&&treino.dias>=1&&treino.dias<=7&&['recuperacao','equilibrado','intenso'].includes(treino.plano)){
  const k=Math.floor(treino.dataTreino),v=meses[k]||{jogos:0,observados:0,minutosPossiveis:0,minutos:{},treinos:0,diasTreino:0,planos:{}};
  meses[k]={...v,treinos:v.treinos+1,diasTreino:v.diasTreino+treino.dias,planos:{...v.planos,[treino.plano]:(v.planos[treino.plano]||0)+1}};treinos.push(treino.chave);
 }
 return {...t,acompanhamentoMensalF2:{...base,meses,partidas:[...base.partidas,j.partidaId],treinos}};
}
export function consultarAcompanhamentoMensalF2(t,p){
 const a=t?.acompanhamentoMensalF2;
 if(!habilitado(t)||a?.versao!==1||a.ano!==t.ano||a.clube!==t.clube||!p||(p.mundoId??p.id)==null)return [];
 const id=identidade(p);
 return Object.entries(a.meses).sort((a,b)=>Number(a[0])-Number(b[0])).map(([mes,m])=>({
  mes:Number(mes),ano:t.ano,jogos:m.jogos,fichas:m.observados,treinos:m.treinos,diasTreino:m.diasTreino,
  minutos:Object.hasOwn(m.minutos,id)?m.minutos[id]:null,
  cobertura:m.jogos?m.observados/m.jogos:null
 }));
}
