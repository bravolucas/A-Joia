// F10.3: busca global por atletas, clubes e seleções. O índice é montado uma
// vez por mundo/arquivo; cada busca percorre só esse índice, sem simulação.
// Atletas são identificados por ID (homônimos aparecem separados).
export const normalizarBusca=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
export function indexarEntidades(c={},{clubes=[],selecoes=[]}={}){
 const itens=[],jogadores=new Map();
 const universo=c?.tecnico?.universo||c?.universo;
 const atletasArquivo=universo&&typeof universo.atletas==='object'&&!universo.arquivoSeparado?Object.values(universo.atletas):[];
 for(const p of [...(Array.isArray(c?.mundo?.jogadores)?c.mundo.jogadores:[]),...atletasArquivo]){
  const id=p?.mundoId??p?.id;if(id==null||typeof p.nome!=='string'||!p.nome.trim()||p.voce)continue;
  const k=String(id);if(jogadores.has(k))continue;
  jogadores.set(k,{tipo:'jogador',id:k,nome:p.nome,detalhe:[p.posicao,p.aposentado?'aposentado':p.clubeNome].filter(Boolean).join(' · '),chave:normalizarBusca(p.nome)});
 }
 itens.push(...jogadores.values());
 for(const nome of new Set(clubes.filter(x=>typeof x==='string'&&x.trim())))itens.push({tipo:'clube',id:'',nome,detalhe:'Clube',chave:normalizarBusca(nome)});
 for(const nome of new Set(selecoes.filter(x=>typeof x==='string'&&x.trim())))itens.push({tipo:'selecao',id:'',nome,detalhe:'Seleção',chave:normalizarBusca(nome)});
 return itens;
}
const ORDEM_TIPO={clube:0,selecao:1,jogador:2};
export function buscarNoIndice(indice,termo,limite=8){
 const q=normalizarBusca(termo);if(q.length<2||!Array.isArray(indice))return [];
 const achados=[];
 for(const x of indice){
  const i=x.chave.indexOf(q);if(i<0)continue;
  // Exato, começo do nome, começo de palavra, qualquer trecho.
  const nota=x.chave===q?0:i===0?1:x.chave[i-1]===' '?2:3;
  achados.push([nota,x]);
 }
 achados.sort((a,b)=>a[0]-b[0]||ORDEM_TIPO[a[1].tipo]-ORDEM_TIPO[b[1].tipo]||a[1].nome.length-b[1].nome.length||a[1].nome.localeCompare(b[1].nome,'pt-BR')||a[1].id.localeCompare(b[1].id));
 return achados.slice(0,Math.max(1,Math.min(20,limite))).map(([,x])=>({tipo:x.tipo,id:x.id,nome:x.nome,detalhe:x.detalhe}));
}
