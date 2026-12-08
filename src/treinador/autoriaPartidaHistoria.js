import {geradorTecnico} from './momentosTecnico.js';
import {setorJogador} from '../simulacao/forcaEquipe.js';

// Usa somente os titulares da folha salva e um sorteio próprio: não interfere
// no placar, nos minutos nem na sequência aleatória da temporada.
export function atribuirAutoriaHistoria(jogo) {
 const folha=jogo.escalacao;
 const lado=folha?.clube===jogo.casa?0:folha?.clube===jogo.fora?1:null;
 if(lado===null||!Array.isArray(jogo.cronologia))return jogo;
 const titulares=[...new Map((folha.titulares||[]).filter(x=>x.jogador?.id!=null)
  .map(x=>[String(x.jogador.id),{...x.jogador,id:String(x.jogador.id),vaga:x.vaga}])).values()];
 const campo=titulares.filter(p=>setorJogador({posicao:p.vaga})!=='GOL'&&p.posicao!=='GOL');
 if(!campo.length)return jogo;
 const rng=geradorTecnico(`autoria-historia-v1|${jogo.partidaId}`);
 const escolher=(lista,pesos)=>{
  const peso=p=>(pesos[setorJogador({posicao:p.vaga})]||1)*Math.max(1,(p.ovr??50)-30);
  let n=rng()*lista.reduce((s,p)=>s+peso(p),0);
  return lista.find(p=>(n-=peso(p))<0)||lista.at(-1);
 };
 const identidade=p=>({id:p.id,nome:p.nome});
 const gols=[];
 const cronologia=jogo.cronologia.map(e=>{
  if(e.tipo!=='gol'||e.time!==folha.clube)return e;
  const autor=escolher(campo,{ATA:7,MEI:3,DEF:1});
  const parceiros=campo.filter(p=>p.id!==autor.id);
  const assistencia=parceiros.length&&rng()<.72?escolher(parceiros,{ATA:3,MEI:6,DEF:2}):null;
  gols.push([autor.id,assistencia?.id??null,e.minuto]);
  return {...e,autor:identidade(autor),assistencia:assistencia?identidade(assistencia):null};
 });
 const lancesAtletas=[...(jogo.lancesAtletas||[null,null])];
 lancesAtletas[lado]={ids:titulares.map(p=>p.id),gols,goleiro:null};
 return {...jogo,cronologia,lancesAtletas};
}

// Resultados do calendário e registros do técnico representam a mesma partida.
// O registro persistido tem prioridade, sem duplicar partidas na temporada.
export function jogosLigaComRegistrosHistoria(jogos=[],confrontos=[]) {
 const chave=j=>JSON.stringify([j.rodada,j.casa,j.fora]);
 const mapa=new Map(jogos.map(j=>[chave(j),j]));
 confrontos.forEach((c,i)=>{
  if(!c.registroPartida?.partidaId)return;
  const j={...c.registroPartida,rodada:c.rodada??i+1};
  const anterior=mapa.get(chave(j));
  if(anterior&&(anterior.golsCasa!==j.golsCasa||anterior.golsFora!==j.golsFora))return;
  mapa.set(chave(j),{...anterior,...j});
 });
 return [...mapa.values()];
}
