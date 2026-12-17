// Políticas de jogo v1, provisórias: não constituem reprodução de regulamentos oficiais.
// O saldo é derivado das súmulas canônicas da edição; nenhuma leitura altera o save.
export function regraDisciplinaHistoria(competicao,tipo='liga'){
 const limiar=tipo==='liga'&&['inglaterra','inglaterra2','espanha','espanha2','italia','italia2','alemanha','alemanha2','franca','franca2'].includes(competicao)?5:3;
 return {versao:1,limiar,vermelhoDireto:1,segundoAmarelo:1};
}
export function partidasDisciplinaHistoria(registros=[]){
 const vistas=new Set(),partidas=[];
 function visitar(j){
  if(!j)return;
  if(j.agregado||Array.isArray(j.partidas)){for(const p of j.partidas||[])visitar(p);return;}
  if(!j.partidaId||vistas.has(j.partidaId))return;
  vistas.add(j.partidaId);partidas.push(j);
 }
 for(const j of registros)visitar(j?.registroPartida??j);
 return partidas;
}
export function saldoDisciplinaHistoria(registros,clube,regra){
 const saldo=new Map();
 const obter=id=>{if(!saldo.has(id))saldo.set(id,{amarelos:0,suspensao:0});return saldo.get(id);};
 for(const j of partidasDisciplinaHistoria(registros)){
  if(j.casa!==clube&&j.fora!==clube)continue;
  // Uma suspensão prévia é cumprida no próximo compromisso desta competição.
  for(const s of saldo.values())s.suspensao=Math.max(0,s.suspensao-1);
  const eventos=j.dinamicaHistoria?.disciplina??j.cronologia??[];
  const porAtleta=new Map();
  for(const e of eventos){
   if(e.time!==clube||e.atleta?.id==null||!['amarelo','vermelho'].includes(e.tipo))continue;
   const id=String(e.atleta.id),a=porAtleta.get(id)||{amarelos:0,vermelho:null};
   if(e.tipo==='amarelo')a.amarelos++;
   else a.vermelho=e;
   porAtleta.set(id,a);
  }
  for(const [id,a] of porAtleta){
   const s=obter(id);
   // Os dois amarelos que causam expulsão não entram novamente no saldo cumulativo.
   s.amarelos+=a.vermelho?.segundoAmarelo?Math.max(0,a.amarelos-2):a.amarelos;
   while(s.amarelos>=regra.limiar){s.amarelos-=regra.limiar;s.suspensao++;}
   if(a.vermelho)s.suspensao+=a.vermelho.segundoAmarelo?regra.segundoAmarelo:regra.vermelhoDireto;
  }
 }
 return saldo;
}
export function registrosLigaDisciplinaHistoria(t){
 const p=t?.temporadaPausada??t?.andamento;
 if(p&&((p.ano??t.ano)===t.ano)&&((p.clube??t.clube)===t.clube))return p.confrontos||[];
 return [];
}
export function registrosCopaDisciplinaHistoria(campanha){
 return [...(campanha?.jogosUsuario||[]),campanha?.pernaIda,campanha?.resultado?.jogo].filter(Boolean);
}
export function disponibilidadeDisciplinaHistoria(t,contexto={}){
 if(t?.motorTecnicoVersao!==2||t.modalidade!=='historia')return new Map();
 const tipo=contexto.tipo??'liga',competicao=contexto.competicao??t.liga;
 const registros=contexto.registros??(tipo==='liga'?registrosLigaDisciplinaHistoria(t):[]);
 return saldoDisciplinaHistoria(registros,t.clube,regraDisciplinaHistoria(competicao,tipo));
}
