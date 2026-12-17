// The quick engine decides the score and individual contribution first.
// Generate the other goals using a separate deterministic stream; never change
// the score, the existing individual events, or the season's statistics.
import {periodosPlacar} from './periodosPartida.js';
const hash=s=>[...String(s)].reduce((h,c)=>Math.imul(h^c.codePointAt(0),16777619)>>>0,2166136261);
function rngDaChave(s){let n=hash(s)||1;return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296;};}
const quantidade=n=>Number.isInteger(n)&&n>=0?n:0;
const valido=(j)=>!!j?.casa&&!!j?.fora&&j.casa!==j.fora&&Number.isInteger(j.golsCasa)&&j.golsCasa>=0&&Number.isInteger(j.golsFora)&&j.golsFora>=0;
const minutoValido=m=>Number.isInteger(m)&&m>=1&&m<=130;
export function criarCronologiaPartida(j,usuario,lances,chave,duracao=j?.prorrogacao?120:90){
 if(!valido(j))return null;
 const rng=rngDaChave(`cronologia-v1|${chave}|${j.casa}|${j.fora}|${j.golsCasa}|${j.golsFora}`);
 const eventos=[],usados=new Set(),ladoUsuario=j.casa===usuario?'casa':j.fora===usuario?'fora':null;
 const cont={casa:0,fora:0},limite={casa:j.golsCasa,fora:j.golsFora};
 const inserir=(lado,minuto,participacao=null)=>{eventos.push({tipo:'gol',lado,time:j[lado],minuto,participacao});cont[lado]++;usados.add(minuto);};
 if(ladoUsuario&&lances?.jogou)for(const e of lances.eventos||[]){
  if(!['gol','assistencia'].includes(e.tipo)||!minutoValido(e.minuto)||cont[ladoUsuario]>=limite[ladoUsuario])continue;
  if(lances.periodosH6===true&&e.minuto>duracao)return null;
  inserir(ladoUsuario,e.minuto,e.tipo);
 }
 const periodos=lances?.periodosH6===true?periodosPlacar(j):null;
 if(periodos){
  for(const fase of periodos)for(const lado of ['casa','fora']){
   const total=fase[lado==='casa'?'golsCasa':'golsFora'];
   let atual=eventos.filter(e=>e.lado===lado&&e.minuto>=fase.inicio&&e.minuto<=fase.fim).length;
   if(atual>total)return null;
   while(atual<total){
    const livres=Array.from({length:fase.fim-fase.inicio+1},(_,i)=>fase.inicio+i).filter(m=>!usados.has(m));
    inserir(lado,livres.length?livres[Math.floor(rng()*livres.length)]:fase.inicio+Math.floor(rng()*(fase.fim-fase.inicio+1)));atual++;
   }
  }
 }else for(const lado of ['casa','fora'])while(cont[lado]<limite[lado]){
  const disponiveis=Array.from({length:duracao},(_,i)=>i+1).filter(m=>!usados.has(m));
  const minuto=disponiveis.length?disponiveis[Math.floor(rng()*disponiveis.length)]:1+Math.floor(rng()*duracao);
  inserir(lado,minuto);
 }
 const entradaExplicita=lances?.duracaoParticipacao===duracao&&Number.isInteger(lances.entrada)&&lances.entrada===duracao+1-lances.minutos?lances.entrada:null;
 if(lances?.jogou&&!lances.titular&&lances.minutos>0&&(entradaExplicita!==null||lances.minutos<90)&&ladoUsuario)
  eventos.push({tipo:'entrada',lado:ladoUsuario,time:usuario,minuto:entradaExplicita??91-lances.minutos,participacao:'entrada'});
 if(lances?.jogou&&lances.titular===true&&Number.isInteger(lances.saida)&&lances.saida===lances.minutos&&lances.saida<duracao&&ladoUsuario)eventos.push({tipo:'substituicao',lado:ladoUsuario,time:usuario,minuto:lances.saida,participacao:'substituicao',descricao:'Você saiu de campo'});
 eventos.sort((a,b)=>a.minuto-b.minuto||(a.tipo==='entrada'?-1:b.tipo==='entrada'?1:a.tipo==='substituicao'?1:b.tipo==='substituicao'?-1:0));
 let golsCasa=0,golsFora=0;
 return eventos.map(e=>{if(e.tipo==='gol'){if(e.lado==='casa')golsCasa++;else golsFora++;}return {...e,golsCasa,golsFora};});
}
export function comCronologiaPartida(j,usuario,lances,chave){
 if(!lances)return lances;
 return {...lances,cronologia:criarCronologiaPartida(j,usuario,lances,chave)};
}
// Older saves lack minutes for other players' goals. Do not invent historical
// times: show the recorded contributions plus the unrecorded goal counts.
export function resumoPartida(j,usuario,lances){
 if(!valido(j))return null;
 const c=j.partidaId&&Array.isArray(j.cronologia)?j.cronologia:lances?.cronologia;
 if(j.dinamicaHistoria?.encerramento&&Array.isArray(c))return {eventos:c,completo:true};
 if(Array.isArray(c)&&c.filter(x=>x.tipo==='gol'&&x.lado==='casa').length===j.golsCasa&&c.filter(x=>x.tipo==='gol'&&x.lado==='fora').length===j.golsFora)
  return {eventos:c,completo:true};
 const lado=j.casa===usuario?'casa':j.fora===usuario?'fora':null;
 const eventos=Array.isArray(c)?c.filter(e=>e.tipo!=='gol'||['casa','fora'].includes(e.lado)):lado?(lances?.eventos||[]).filter(e=>['gol','assistencia'].includes(e.tipo)&&minutoValido(e.minuto)).slice(0,j[lado==='casa'?'golsCasa':'golsFora']).map(e=>({tipo:'gol',lado,time:usuario,minuto:e.minuto,participacao:e.tipo})):[];
 const semMinuto=['casa','fora'].map(l=>({time:j[l],quantidade:j[l==='casa'?'golsCasa':'golsFora']-eventos.filter(e=>e.tipo==='gol'&&e.lado===l).length})).filter(x=>x.quantidade>0);
 eventos.sort((a,b)=>a.minuto-b.minuto);
 if(semMinuto.length===0){let golsCasa=0,golsFora=0;return {eventos:eventos.map(e=>{if(e.tipo==='gol'){if(e.lado==='casa')golsCasa++;else golsFora++;}return {...e,golsCasa,golsFora};}),completo:true};}
 return {eventos,semMinuto,completo:false};
}

// Full career: use the actual engine feed, including non-scoring events. An
// annulled goal is never counted. Cards attached to an opponent's goal have
// their own row and belong to the user's team.
export function cronologiaAoVivo(j,usuario,feed=[]){
 if(!valido(j)||![j.casa,j.fora].includes(usuario))return null;
 const meu=j.casa===usuario?'casa':'fora',adv=meu==='casa'?'fora':'casa';
 const lista=[];
 const incluir=(e,tipo,lado,participacao=null,descricao=null)=>lista.push({tipo,lado,time:lado?j[lado]:null,minuto:e.minuto,participacao,descricao});
 for(const e of feed){
  if(!minutoValido(e?.minuto))continue;
  const lado=e.meuTime===true?meu:e.meuTime===false?adv:e.meu||e.assist?meu:null;
  if(e.tipo==='gol'&&lado)incluir(e,'gol',lado,lado===meu?(e.meu?'gol':e.assist?'assistencia':null):null);
  else if(e.tipo==='var')incluir(e,'var',lado,e.meu||e.assist?'var':null,'Gol anulado pelo VAR');
  else if(e.tipo==='substituicao')incluir(e,'substituicao',e.meu?meu:lado,e.meu?'substituicao':null,e.meu?'Você saiu de campo':'Substituição');
  else if(e.tipo==='lesao')incluir(e,'lesao',e.meu?meu:lado,e.meu?'lesao':null,e.texto||'Lesão');
  else if(e.tipo==='defesa')incluir(e,'defesa',e.meu?meu:lado,e.meu?'defesa':null,e.texto||'Defesa');
  else if(['chance','chute','falta','lance'].includes(e.tipo))incluir(e,e.tipo,lado,e.meu?'lance':null,e.texto||e.tipo);
  if(e.cartao||e.tipo==='cartao')incluir(e,e.vermelho?'vermelho':'amarelo',meu,'cartao',e.segundoAmarelo?'Segundo amarelo · expulsão':e.vermelho?'Seu cartão vermelho':'Seu cartão amarelo');
 }
 lista.sort((a,b)=>a.minuto-b.minuto);
 let golsCasa=0,golsFora=0;
 return lista.map(e=>{if(e.tipo==='gol'){if(e.lado==='casa')golsCasa++;else golsFora++;}return {...e,golsCasa,golsFora};});
}
export function fichaAoVivo(j,usuario,feed,estatisticas={}){
 const cronologia=cronologiaAoVivo(j,usuario,feed);
 if(!cronologia)return null;
 return {...estatisticas,cronologia,eventos:cronologia.filter(e=>e.tipo==='gol'&&['gol','assistencia'].includes(e.participacao)).map(e=>({tipo:e.participacao,minuto:e.minuto}))};
}
export function resumoFichaCompleta(j,usuario){
 if(!j||!usuario||!j.adversario)return null;
 const casa=j.casa!==false;
 const jogo={casa:casa?usuario:j.adversario,fora:casa?j.adversario:usuario,golsCasa:casa?j.golsMeu:j.golsAdv,golsFora:casa?j.golsAdv:j.golsMeu};
 if(!valido(jogo))return null;
 const lances=j.lances|| (Array.isArray(j.eventos)&&j.eventos.length?fichaAoVivo(jogo,usuario,j.eventos,{jogou:!j.suspenso,gols:j.golsMinha||0,assist:j.assistMinha||0,minutos:j.minutos,titular:j.titular}):null);
 return {jogo,usuario,lances};
}
