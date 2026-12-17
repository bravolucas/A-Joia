// Prêmio interno do A JOIA: mérito comparado na liga, não uma votação oficial.
export function premiacaoTecnicoExpress({ano,clubes,ranking,campeoes,mercado,nomeUsuario}){
 const mapa=new Map(clubes.map(c=>[c.nome,c])),postos=mercado?.comandoAno?.ano===ano?mercado.comandoAno.postos:{};
 const edicoes={};
 for(const [liga,nomes] of Object.entries(ranking||{})){
  if(nomes.length<4)continue;
  const equipes=nomes.filter(n=>mapa.has(n)),prevista=equipes.slice().sort((a,b)=>mapa.get(b).forca-mapa.get(a).forca||a.localeCompare(b));
  const candidatos=equipes.map((clube,i)=>{
   const id=postos[clube],tecnico=id==='usuario'?{nome:nomeUsuario}:mercado?.tecnicos?.[id];if(!tecnico?.nome)return null;
   const esperado=prevista.indexOf(clube)+1,pos=i+1;
   const titulos=(campeoes||[]).filter(t=>t.clube===clube);
   const peso=titulos.reduce((s,t)=>s+(t.tipo==='continental'?8:t.tipo==='copa'?4:0),0);
   const pontos=Math.round((100*(equipes.length-pos)/(equipes.length-1)*.52+(esperado-pos)*3+(pos===1?18:0)+peso)*10)/10;
   return {id,nome:tecnico.nome,clube,posicaoLiga:pos,esperado,pontos};
  }).filter(Boolean).sort((a,b)=>b.pontos-a.pontos||a.posicaoLiga-b.posicaoLiga||a.clube.localeCompare(b.clube));
  if(candidatos.length>=3)edicoes[liga]={ano,liga,top3:candidatos.slice(0,3),vencedor:candidatos[0].id};
 }
 return edicoes;
}
export function premioPessoalTecnicoExpress(edicoes,liga){
 const e=edicoes?.[liga];if(!e)return null;
 const i=e.top3.findIndex(x=>x.id==='usuario');
 return i<0?null:{...e,posicao:i+1};
}
export function mudancaTecnicoExpress(t,destino,ano){
 const anterior=t.clube||t.selecao||null;
 if(anterior===destino)return null;
 return {ano,de:anterior,para:destino,tipo:anterior?'transferencia':t.temporadas?.length?'retorno':'estreia'};
}
