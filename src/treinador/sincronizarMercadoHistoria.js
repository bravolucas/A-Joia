// Infraestrutura de janela intermediária, ainda sem autorizar transações.
// Sincroniza apenas projeções futuras, sem reprocessar partidas, tabelas,
// sementes, notícias ou decisões. Copas usam política provisória de inscrição.
import {rotaIntermediariaHistoria,dataOperacaoMercadoHistoria} from './rotasMercadoIntermediarioHistoria.js';
import {registrarAjusteSalarialHistoria} from './ajustesSalariaisHistoria.js';
import {elencosParaLigasRapidas} from '../jogador/escalacoesLigasRapido.js';
import {sincronizarCopasMercadoHistoria,verificarSaidaDisponibilidadeHistoria,verificarEntradaMemoriaHistoria} from './inscricoesMercadoHistoria.js';
import {avaliarClubeNoMundo} from '../simulacao/forcaEquipe.js';
const id=p=>String(p.id);
const ids=lista=>lista.map(id).sort();
const igual=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export function verificarSincroniaMercadoHistoria(antes,depois){
 const t=antes?.tecnico,novo=depois?.tecnico,p=t?.temporadaPausada;
 const falha=motivo=>({ok:false,motivo});
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||t.fase!=='calendario'||!t.clube||t.demitido||t.desempregado||t.partidaManualHistoria||t.resultadoLigaPendente||p?.tipo!=='calendario'||p.playoffSerieBPendente)return falha('Calendário indisponível para atualização.');
 if(novo?.clube!==t.clube||novo.ano!==t.ano||novo.temporadaPausada!==p)return falha('A operação alterou o calendário de origem.');
 if(!Array.isArray(antes.mundo?.jogadores)||!Array.isArray(depois.mundo?.jogadores)||!Array.isArray(p.calendario)||!Array.isArray(p.mundo?.equipes))return falha('Projeção mundial indisponível.');
 if(p.mundo.mercadoCanonicoHistoria!==true)return falha('Calendário legado: sincronização não habilitada.');
 const a=new Map(),b=new Map();
 for(const [lista,mapa] of [[antes.mundo.jogadores,a],[depois.mundo.jogadores,b]])for(const atleta of lista){if(atleta.id==null||mapa.has(id(atleta)))return falha('Identidade duplicada ou ausente.');mapa.set(id(atleta),atleta);}
 if(a.size!==b.size||[...a.keys()].some(k=>!b.has(k)))return falha('A operação não pode criar ou apagar identidades.');
 const mudancas=[],transferencias=[],clubes=new Set();
 for(const [k,x] of a){const y=b.get(k);if(x.clubeNome===y.clubeNome&&x.ovr===y.ovr&&x.aposentado===y.aposentado)continue;
  if(x.aposentado!==y.aposentado)return falha('Aposentadoria não é uma operação de janela.');
  if(x.clubeNome!==y.clubeNome){const rota=rotaIntermediariaHistoria(t,x,y);if(!rota.ok)return rota;}
  // Compra com memória já recuperada não exige tradução de estado ativo.
  // Na saída ainda não há conversão bidirecional: manter bloqueio.
  if(x.clubeNome!==y.clubeNome&&p.mundo.memoria?.[k]){
   if(y.clubeNome===t.clube&&x.clubeNome){const entrada=verificarEntradaMemoriaHistoria(t,x);if(!entrada.ok)return entrada;}
   else if(x.clubeNome===t.clube||y.clubeNome===t.clube)return falha('Atleta possui memória externa: exige conciliação disciplinar e física.');
  }
  if(x.clubeNome!==y.clubeNome){
   if(x.clubeNome===t.clube){const data=dataOperacaoMercadoHistoria(t);const v=verificarSaidaDisponibilidadeHistoria(t,k,data);if(!v.ok)return v;}
   transferencias.push({id:k,de:x.clubeNome,para:y.clubeNome});
  }
  mudancas.push(k);for(const nome of [x.clubeNome,y.clubeNome])if(nome)clubes.add(nome);
 }
 const atual=elencosParaLigasRapidas(antes.mundo.jogadores),futuro=elencosParaLigasRapidas(depois.mundo.jogadores);
 const externas=new Set(p.mundo.equipes.map(e=>e.nome));
 for(const nome of clubes)if(externas.has(nome)&&!igual(ids(p.mundo.elencos?.[nome]||[]),ids(atual[nome]||[])))return falha('Projeção externa diverge do cadastro canônico.');
 return {ok:true,mudancas,transferencias,clubes:[...clubes],futuro};
}
export function sincronizarProjecoesMercadoHistoria(antes,depois,{diaFiscal}={}){
 const v=verificarSincroniaMercadoHistoria(antes,depois);if(!v.ok)return v;
 const t=depois.tecnico,p=t.temporadaPausada,afetados=new Set(v.clubes);
 let ajustesSalariaisHistoria;
 try{ajustesSalariaisHistoria=registrarAjusteSalarialHistoria(antes.mundo,depois.mundo,{ano:t.ano,diaFiscal});}catch(e){return {ok:false,motivo:e.message};}
 const elencos={...p.mundo.elencos},forcas={...t.forcasMundo};
 const equipes=p.mundo.equipes.map(e=>{
  if(!afetados.has(e.nome))return e;
  elencos[e.nome]=v.futuro[e.nome]||[];
  const f=avaliarClubeNoMundo(depois,{nome:e.nome,forca:e.elenco});
  forcas[e.nome]=f.forca;
  return {...e,elenco:f.forca,ataque:f.ataque,defesa:f.defesa};
 });
 for(const nome of afetados)if(!equipes.some(e=>e.nome===nome)){const f=avaliarClubeNoMundo(depois,{nome,forca:forcas[nome]??50});forcas[nome]=f.forca;}
 const copas=v.transferencias.length?sincronizarCopasMercadoHistoria(t.copasEmJogo,v.transferencias,forcas,t.clube):{ok:true,agenda:t.copasEmJogo};if(!copas.ok)return copas;
 const calendario=p.calendario.map((e,i)=>i<p.indice||!afetados.has(e.nome)||!Number.isFinite(forcas[e.nome])?e:{...e,forca:forcas[e.nome]});
 return {ok:true,mudancas:v.mudancas,estado:{...depois,mundo:{...depois.mundo,ajustesSalariaisHistoria},tecnico:{...t,forcasMundo:forcas,...(copas.agenda?{copasEmJogo:copas.agenda}:{}),temporadaPausada:{...p,calendario,mundo:{...p.mundo,equipes,elencos}}}}};
}
