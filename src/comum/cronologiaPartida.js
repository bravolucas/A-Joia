// The quick engine decides the score and individual contribution first.
// Generate the other goals using a separate deterministic stream; never change
// the score, the existing individual events, or the season's statistics.
const hash=s=>[...String(s)].reduce((h,c)=>Math.imul(h^c.codePointAt(0),16777619)>>>0,2166136261);
function rngDaChave(s){let n=hash(s)||1;return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296;};}
const quantidade=n=>Number.isInteger(n)&&n>=0?n:0;
const valido=(j)=>!!j?.casa&&!!j?.fora&&j.casa!==j.fora&&Number.isInteger(j.golsCasa)&&j.golsCasa>=0&&Number.isInteger(j.golsFora)&&j.golsFora>=0;
const minutoValido=m=>Number.isInteger(m)&&m>=1&&m<=130;
export function criarCronologiaPartida(j,usuario,lances,chave){
 if(!valido(j))return null;
 const rng=rngDaChave(`cronologia-v1|${chave}|${j.casa}|${j.fora}|${j.golsCasa}|${j.golsFora}`);
 const eventos=[],usados=new Set(),ladoUsuario=j.casa===usuario?'casa':j.fora===usuario?'fora':null;
 const cont={casa:0,fora:0},limite={casa:j.golsCasa,fora:j.golsFora};
 const duracao=j.prorrogacao?120:90;
 const inserir=(lado,minuto,participacao=null)=>{eventos.push({tipo:'gol',lado,time:j[lado],minuto,participacao});cont[lado]++;usados.add(minuto);};
 if(ladoUsuario&&lances?.jogou)for(const e of lances.eventos||[]){
  if(!['gol','assistencia'].includes(e.tipo)||!minutoValido(e.minuto)||cont[ladoUsuario]>=limite[ladoUsuario])continue;
  inserir(ladoUsuario,e.minuto,e.tipo);
 }
 for(const lado of ['casa','fora'])while(cont[lado]<limite[lado]){
  const disponiveis=Array.from({length:duracao},(_,i)=>i+1).filter(m=>!usados.has(m));
  const minuto=disponiveis.length?disponiveis[Math.floor(rng()*disponiveis.length)]:1+Math.floor(rng()*duracao);
  inserir(lado,minuto);
 }
 if(lances?.jogou&&!lances.titular&&lances.minutos>0&&lances.minutos<90&&ladoUsuario)
  eventos.push({tipo:'entrada',lado:ladoUsuario,time:usuario,minuto:91-lances.minutos,participacao:'entrada'});
 eventos.sort((a,b)=>a.minuto-b.minuto||(a.tipo==='entrada'?-1:b.tipo==='entrada'?1:0));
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
 const c=lances?.cronologia;
 if(Array.isArray(c)&&c.filter(x=>x.tipo==='gol'&&x.lado==='casa').length===j.golsCasa&&c.filter(x=>x.tipo==='gol'&&x.lado==='fora').length===j.golsFora)
  return {eventos:c,completo:true};
 const lado=j.casa===usuario?'casa':j.fora===usuario?'fora':null;
 const eventos=lado?(lances?.eventos||[]).filter(e=>['gol','assistencia'].includes(e.tipo)&&minutoValido(e.minuto)).slice(0,j[lado==='casa'?'golsCasa':'golsFora']).map(e=>({tipo:'gol',lado,time:usuario,minuto:e.minuto,participacao:e.tipo})):[];
 const semMinuto=['casa','fora'].map(l=>({time:j[l],quantidade:j[l==='casa'?'golsCasa':'golsFora']-eventos.filter(e=>e.lado===l).length})).filter(x=>x.quantidade>0);
 eventos.sort((a,b)=>a.minuto-b.minuto);
 if(semMinuto.length===0){let golsCasa=0,golsFora=0;return {eventos:eventos.map(e=>{if(e.lado==='casa')golsCasa++;else golsFora++;return {...e,golsCasa,golsFora};}),completo:true};}
 return {eventos,semMinuto,completo:false};
}
