import {historicoAtleta} from './mundoVivo.js';
const num=x=>Number.isFinite(x)&&x>=0?x:0;
const ordenar=campo=>(a,b)=>b[campo]-a[campo]||a.jogos-b.jogos||a.nome.localeCompare(b.nome,'pt-BR');
// F15.4 — recordes individuais de uma competição dentro do universo da carreira.
// Usa somente as linhas por competição registradas no arquivo. Temporadas com
// duas linhas divergentes para o mesmo ano são excluídas, não somadas.
export function recordesAtletasCompeticaoF15(atletas,nome,{limite=10}={}){
 if(!nome)return null;
 const totais=[],temporadas=[];let conflitos=0;
 for(const p of Object.values(atletas||{})){
  if(p?.id==null||!Array.isArray(p.historico))continue;
  const porAno=new Map(),anosConflito=new Set();
  for(const linha of historicoAtleta(p)){
   if(!Number.isInteger(linha?.ano))continue;
   const t=(linha.porCompeticao||[]).find(x=>x?.nome===nome);if(!t)continue;
   const atual={ano:linha.ano,clube:linha.clube||null,jogos:num(t.jogos),gols:num(t.gols),assist:num(t.assist),defesas:num(t.defesas)};
   if(anosConflito.has(linha.ano))continue;
   const antes=porAno.get(linha.ano);
   if(antes){
    if(antes.jogos!==atual.jogos||antes.gols!==atual.gols||antes.assist!==atual.assist){porAno.delete(linha.ano);anosConflito.add(linha.ano);}
    continue;
   }
   porAno.set(linha.ano,atual);
  }
  conflitos+=anosConflito.size;
  if(!porAno.size)continue;
  const base={id:String(p.id),nome:p.nome||'Atleta sem nome',posicao:p.posicao||null};
  const r={...base,temporadas:porAno.size,jogos:0,gols:0,assist:0,defesas:0};
  for(const s of porAno.values()){
   r.jogos+=s.jogos;r.gols+=s.gols;r.assist+=s.assist;r.defesas+=s.defesas;
   if(s.gols>0)temporadas.push({...base,...s});
  }
  if(r.jogos>0)totais.push(r);
 }
 const top=(lista,campo)=>lista.filter(x=>x[campo]>0).sort(ordenar(campo)).slice(0,limite);
 return {versao:1,competicao:nome,atletasComDados:totais.length,temporadasConflitantes:conflitos,
  artilheiros:top(totais,'gols'),assistencias:top(totais,'assist'),jogos:top(totais,'jogos'),
  defesas:top(totais.filter(x=>x.posicao==='GOL'),'defesas'),
  melhoresTemporadas:top(temporadas,'gols')};
}
