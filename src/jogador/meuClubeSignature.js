import {posicaoNova} from '../dados/data.js';
import {jogouPeloClube,numerosPeloClube,trocouNoMeio} from './passagensTemporada.js';
// Projeção somente de leitura. A lista de camisas não é um elenco real.
export function jogadoresDoClube(c,nome=c.emprestimo?.destino||c.clubeNome){
 if(!nome)return [];
 const vistos=new Set();
 return Object.values(c.mundo?.jogadores||{}).filter(p=>{
  if(p?.id==null||typeof p.nome!=='string'||p.clubeNome!==nome||p.aposentado||p.voce||String(p.id)===String(c.mundoId)||vistos.has(String(p.id)))return false;
  vistos.add(String(p.id));return true;
 }).sort((a,b)=>(b.ovr??b.qualidade??0)-(a.ovr??a.qualidade??0)||a.nome.localeCompare(b.nome,'pt-BR'));
}
export function dadosMeuClube(c){
 const nome=c.emprestimo?.destino||c.clubeNome;
 const tecnico=c.universo?.tecnicos?.[nome];
 return {nome,elenco:jogadoresDoClube(c,nome),tecnico:tecnico?.clube===nome?tecnico:null,
  temporadas:(c.temporadas||[]).filter(t=>jogouPeloClube(t,nome)).map(t=>trocouNoMeio(t)?{...t,...numerosPeloClube(t,nome)}:t).sort((a,b)=>b.ano-a.ano),
  confianca:c.jornada?.espacoClubes?.[nome]?.confianca,torcida:c.torcida?.[nome]};
}

// Inclui cada atleta uma vez, apenas em posições registradas no save.
export function opcoesDaPosicao(atletas,pos){
 return atletas.filter(p=>posicaoNova(p.posicao)===pos||
  (Array.isArray(p.posicoesSecundarias)&&p.posicoesSecundarias.some(s=>s?.apto===true&&posicaoNova(s.posicao)===pos)));
}
