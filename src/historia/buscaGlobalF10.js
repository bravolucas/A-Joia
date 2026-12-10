import {CLUBES,NACIONALIDADES} from '../dados/data.js';
import {competicoesDisponiveis} from './competicoesHistoricas.js';
// F10.3 — busca global somente leitura. Cada resultado abre a ficha que já
// existe (LinkEntidade); atletas são identificados pelo ID, nunca pelo nome.
export const MINIMO_BUSCA_F10=2;
const norm=s=>String(s??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const pontuar=(nome,q)=>{const n=norm(nome);if(n===q)return 0;if(n.startsWith(q))return 1;if(n.split(/[\s-]+/).some(p=>p.startsWith(q)))return 2;return n.includes(q)?3:-1;};
function filtrar(itens,q,limite){
 return itens.map(x=>({...x,p:pontuar(x.nome,q)})).filter(x=>x.p>=0)
  .sort((a,b)=>a.p-b.p||a.nome.localeCompare(b.nome,'pt-BR')).slice(0,limite).map(({p,...x})=>x);
}
export function buscaGlobalF10(c,termo,{limite=8}={}){
 const q=norm(termo);
 if(q.length<MINIMO_BUSCA_F10)return null;
 const atletas=new Map();
 for(const j of c?.mundo?.jogadores||[])if(j?.id!=null&&j.nome&&!j.voce)atletas.set(String(j.id),{tipo:'jogador',id:String(j.id),nome:j.nome,detalhe:[j.posicao,j.clubeNome].filter(Boolean).join(' · ')});
 const arquivo=c?.tecnico?.universo||c?.universo;
 for(const [id,a] of Object.entries(arquivo?.atletas||{}))if(a?.nome&&!atletas.has(String(id))&&String(id)!=='voce')atletas.set(String(id),{tipo:'jogador',id:String(id),nome:a.nome,detalhe:[a.posicao,a.aposentado?'aposentado':null].filter(Boolean).join(' · ')});
 const clubes=[...new Set(CLUBES.map(x=>x.nome))].map(nome=>({tipo:'clube',nome}));
 const selecoes=[...new Set(NACIONALIDADES.map(x=>x.label).filter(Boolean))].map(nome=>({tipo:'selecao',nome}));
 const competicoes=[...new Set(competicoesDisponiveis(c||{},c?.temporadas))].map(nome=>({tipo:'competicao',nome}));
 const grupos={atletas:filtrar([...atletas.values()],q,limite),clubes:filtrar(clubes,q,limite),selecoes:filtrar(selecoes,q,limite),competicoes:filtrar(competicoes,q,limite)};
 return {termo:q,grupos,total:Object.values(grupos).reduce((s,g)=>s+g.length,0)};
}
