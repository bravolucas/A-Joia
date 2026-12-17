// H9/H10/H11: projeções de fatos do save, sem sorteio ou efeitos paralelos.
const lista=x=>Array.isArray(x)?x:[];
const txt=x=>typeof x==='string'&&x.trim()?x:null;
const num=x=>Number.isFinite(x)?x:null;
const anoValido=x=>Number.isInteger(x);
const atual=c=>c?.emprestimo?.destino||c?.clubeNome;
const limite=(x,a,b)=>Math.max(a,Math.min(b,x));
const eixoRotulo={vinculo:'Vínculo',preparo:'Preparação',pressao:'Pressão',trajetoria:'Trajetória'};
export function diarioEscolhasH9(c){
 if(!c||!anoValido(c.ano))return [];
 const j=c?.jornada||{},mem=lista(j.memorias),ecos=lista(j.ecos);
 const vistos=new Set(),itens=[];
 for(const m of mem){
  if(m?.tipo!=='escolha'||!txt(m.id)||!anoValido(m.ano)||m.ano>c.ano||vistos.has(m.id))continue;
  vistos.add(m.id);
  const pendente=ecos.find(e=>e?.id===m.id&&anoValido(e.ano)&&e.ano>=m.ano&&txt(e.escolha));
  const resolvido=mem.find(e=>e?.id==='eco:'+m.id&&anoValido(e.ano)&&e.ano>=m.ano&&e.ano<=c.ano);
  const detalhe=m.decisao?.versao===1?m.decisao:null;
  itens.push({id:m.id,ano:m.ano,clube:txt(m.clube),titulo:txt(m.titulo),escolha:txt(detalhe?.escolha)??txt(pendente?.escolha),resultado:txt(m.texto),
   eixo:eixoRotulo[pendente?.eixo]??null,eco:resolvido?{estado:'registrado',ano:resolvido.ano,texto:txt(resolvido.texto)}:pendente?{estado:'previsto',ano:pendente.ano,texto:null}:null,
   efeitos:lista(detalhe?.efeitos).filter(x=>txt(x?.campo)&&num(x.antes)!==null&&num(x.depois)!==null).map(x=>({campo:x.campo,antes:x.antes,depois:x.depois}))});
 }
 return itens.sort((a,b)=>b.ano-a.ano||b.id.localeCompare(a.id)).slice(0,24);
}
// Extensão opcional da memória canônica (já registrada pelo resolverEvento).
// Não gera novo evento nem modifica moral/atributos. Só usa diferenças reais.
export function detalharEscolhaH9(antes,depois,evento,opcao,{optIn=false}={}){
 if(optIn!==true||!antes||!depois||antes===depois||antes.tecnico||depois.tecnico||!txt(evento?.id)||!txt(opcao?.id)||!txt(opcao.label)||!anoValido(antes.ano))return depois;
 const mem=depois.jornada?.memorias,id='escolha:'+antes.ano+':'+evento.id;
 if(!Array.isArray(mem)||lista(antes.jornada?.memorias).some(m=>m?.id===id))return depois;
 const idx=mem.findIndex(m=>m?.id===id&&m.tipo==='escolha');
 if(idx<0||Object.hasOwn(mem[idx],'decisao'))return depois;
 const efeitos=[];
 const add=(campo,a,b)=>{if(num(a)!==null&&num(b)!==null&&a!==b)efeitos.push({campo,antes:a,depois:b});};
 for(const k of ['moral','fama','patrimonio'])add(k,antes[k],depois[k]);
 for(const k of ['velocidade','drible','finalizacao','passe','defesa','fisico'])add(k,antes.attrs?.[k],depois.attrs?.[k]);
 const clube=atual(antes);if(clube&&clube===atual(depois))add('torcida',antes.torcida?.[clube],depois.torcida?.[clube]);
 const novo=[...mem];novo[idx]={...mem[idx],decisao:{versao:1,escolha:opcao.label,opcaoId:opcao.id,efeitos}};
 return {...depois,jornada:{...depois.jornada,memorias:novo}};
}
export function imprensaH10(c,noticiasTemporada){
 if(!c||!anoValido(c.ano))return [];
 const itens=[],vistos=new Set();
 const add=(id,ano,tipo,titulo,detalhe,clube)=>{
  if(!anoValido(ano)||ano>c.ano||!txt(titulo)||vistos.has(id))return;
  vistos.add(id);itens.push({id,ano,tipo,titulo,detalhe:txt(detalhe),clube:txt(clube),origem:'carreira simulada'});
 };
 const temporadas=lista(c.temporadas).filter(t=>anoValido(t?.ano)&&t.ano<c.ano).sort((a,b)=>b.ano-a.ano).slice(0,3);
 for(const t of temporadas){
  const noticias=typeof noticiasTemporada==='function'?lista(noticiasTemporada(c,t)):lista(t.jornada?.noticias);
  for(const n of noticias)if(txt(n?.titulo))add(JSON.stringify(['temporada',t.ano,n.tipo,n.titulo]),t.ano,txt(n.tipo)||'temporada',n.titulo,n.detalhe,t.clube);
  for(const titulo of lista(t.titulos))if(txt(titulo?.nome))add(JSON.stringify(['titulo',t.ano,titulo.tipo,titulo.nome]),t.ano,'conquista',titulo.nome,'Conquista registrada na temporada '+t.ano+'.',t.clube);
 }
 for(const m of lista(c.jornada?.memorias))if(['primeiro','transferencia','eco','capitao','dupla','recorde-observado','marca-historica','mentor'].includes(m?.tipo)&&txt(m.id))add('mem:'+m.id,m.ano,m.tipo,m.titulo,m.texto,m.clube);
 return itens.sort((a,b)=>b.ano-a.ano||a.id.localeCompare(b.id)).slice(0,30);
}
export function relacoesH11(c){
 if(!c)return null;
 const clube=atual(c),j=c.jornada||{};
 const torcidas=Object.entries(c.torcida||{}).filter(([n,v])=>txt(n)&&num(v)!==null).map(([n,v])=>({clube:n,pontos:limite(v,0,100),atual:n===clube,temporadas:lista(c.temporadas).filter(t=>t?.clube===n).length})).sort((a,b)=>Number(b.atual)-Number(a.atual)||b.pontos-a.pontos).slice(0,12);
 const parceiros=lista(j.duplas).filter(d=>txt(d?.id)&&txt(d.nome)).map(d=>({id:d.id,nome:d.nome,clube:txt(d.clube),temporadas:num(d.temporadas),conexao:num(d.conexao),reencontros:num(d.reencontros),aposentado:d.aposentado===true,ficticio:d.ficticio===true}));
 const rival=c.rival&&txt(c.rival.nome)?{nome:c.rival.nome,clube:txt(c.rival.clube),historico:lista(j.rivalMemorias).filter(m=>anoValido(m?.ano)&&m.ano<=c.ano).map(m=>({ano:m.ano,clube:txt(m.clube),confronto:m.confronto===true,acertou:typeof m.acertou==='boolean'?m.acertou:null,premio:num(m.premio),gols:num(m.gols),assistencias:num(m.assist)})).slice(-8)}:null;
 const elenco=Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:null,vistos=new Set(),companheiros=[];
 if(clube)for(const p of elenco||[]){
  if(p?.clubeNome!==clube||p.aposentado||p.voce||p.id==null||(c.mundoId!=null&&String(p.id)===String(c.mundoId))||vistos.has(String(p.id))||!txt(p.nome))continue;
  vistos.add(String(p.id));companheiros.push({id:String(p.id),nome:p.nome,posicao:txt(p.posicao),ovr:num(p.ovr??p.qualidade)});
 }
 companheiros.sort((a,b)=>(b.ovr??-1)-(a.ovr??-1)||a.id.localeCompare(b.id));
 return {torcidas,parceiros,rival,capitao:j.capitao?.clube===clube&&clube?{clube,desde:num(j.capitao.desde)}:null,
  mentor:txt(j.mentor?.nome)?{nome:j.mentor.nome,clube:txt(j.mentor.clubeAtual||j.mentor.clube),ficticio:j.mentor.ficticio===true}:null,
  elencoConhecido:elenco!==null&&!!clube,companheiros:companheiros.slice(0,12),totalCompanheiros:companheiros.length};
}
