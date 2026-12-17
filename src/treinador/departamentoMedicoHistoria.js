// Relógio fictício do calendário: 12 meses de 28 dias. Datas negativas são
// válidas em temporadas europeias (início no ano civil anterior).
export const diaMedicoHistoria=(ano,data)=>Number.isInteger(ano)&&Number.isFinite(data)?Math.round(ano*336+(data-1)*28):null;
export function classificarLesaoHistoria(sorteio){
 const n=Math.min(1,Math.max(0,Number(sorteio)||0));
 return n<.65?{gravidade:'leve',dias:4+Math.floor(n/.65*4)}:n<.95?{gravidade:'moderada',dias:10+Math.floor((n-.65)/.30*19)}:{gravidade:'grave',dias:35+Math.floor((n-.95)/.05*50)};
}
// O registro canônico é a fonte. Nunca sorteia nova duração ao abrir o painel.
export function lesoesDaPartidaHistoria(jogo,clube){
 if(!jogo?.partidaId||jogo.escalacao?.clube!==clube)return [];
 const eventos=jogo.dinamicaHistoria?.emergencias??jogo.cronologia??[];
 return eventos.filter(e=>e.tipo==='lesao'&&e.time===clube&&e.atleta?.id!=null&&Number.isInteger(e.recuperacao?.dias)&&e.recuperacao.dias>0&&e.recuperacao.dias<=90).map(e=>({id:String(e.atleta.id),nome:e.atleta.nome||'Atleta',gravidade:e.recuperacao.gravidade,dias:e.recuperacao.dias,...(Number.isInteger(e.minuto)?{minuto:e.minuto}:{}),...(e.origem?{origem:e.origem}:{})}));
}
// Estado compacto separado das últimas oito partidas. Conserva apenas afastamentos
// ainda relevantes no último dia confirmado e nunca retrocede ao receber replay.
export function registrarLesoesHistoria(t,jogo){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||!jogo?.partidaId)return t;
 const dia=diaMedicoHistoria(jogo.ano,jogo.data);
 if(dia===null)return t;
 const anterior=t.medicoHistoria;
 if(Number.isFinite(anterior?.dia)&&dia<anterior.dia)return t;
 const ativos=new Map((anterior?.ativos||[]).filter(x=>x.retorno+7>dia).map(x=>[x.id,x]));
 const clube=jogo.escalacao?.clube;
 for(const e of lesoesDaPartidaHistoria(jogo,clube)){
  const velho=ativos.get(e.id),retorno=dia+e.dias;
  if(velho?.partidaId===jogo.partidaId||velho?.retorno>=retorno)continue;
  ativos.set(e.id,{...e,clube,partidaId:jogo.partidaId,inicio:dia,retorno});
 }
 const lista=[...ativos.values()].sort((a,b)=>a.id.localeCompare(b.id));
 return {...t,medicoHistoria:{versao:1,dia,ativos:lista}};
}
export function indisponibilidadeMedicaHistoria(t,{data,ano=t?.ano}={}){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return new Map();
 const dia=diaMedicoHistoria(ano,data);
 if(dia===null)return new Map();
 return new Map((t.medicoHistoria?.ativos||[]).filter(e=>e.inicio<=dia&&e.retorno>dia).map(e=>[e.id,{...e,diasRestantes:e.retorno-dia}]));
}
export function painelMedicoHistoria(t,elenco,contexto){
 const indisponiveis=indisponibilidadeMedicaHistoria(t,contexto);
 return (elenco||[]).flatMap(j=>{const e=indisponiveis.get(String(j.mundoId??j.id));return e?[{...e,nome:j.nome||e.nome,posicao:j.posicao||'—'}]:[];}).sort((a,b)=>b.diasRestantes-a.diasRestantes||a.nome.localeCompare(b.nome));
}

// O atleta está liberado no dia de retorno, mas recupera ritmo gradualmente.
export function reabilitacaoHistoria(t,{data,ano=t?.ano}={}){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2)return new Map();
 const dia=diaMedicoHistoria(ano,data);if(dia===null)return new Map();
 return new Map((t.medicoHistoria?.ativos||[]).filter(e=>e.retorno<=dia&&dia<e.retorno+7).map(e=>[e.id,{...e,diasRestantes:e.retorno+7-dia,penalidade:Math.ceil((e.gravidade==='grave'?20:e.gravidade==='moderada'?14:8)*(e.retorno+7-dia)/7)}]));
}
