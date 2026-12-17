import {setorJogador} from '../simulacao/forcaEquipe.js';
import {notaConvocacaoV2,disponivelConvocacaoV2} from './selecoesDinamicasV2.js';
// Consulta ao cadastro atual. Não altera a seleção, a convocação nem o mundo.
const texto=x=>typeof x==='string'&&x.trim()?x:null;
const numero=x=>Number.isFinite(x)?x:null;
const identidade=x=>typeof x==='string'&&x.trim()||Number.isSafeInteger(x);
export function poolElegiveisF12(c){
 const t=c?.tecnico;if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe!=='selecao'||!texto(t.selecao))return null;
 const jogadores=Array.isArray(c.mundo?.jogadores)?c.mundo.jogadores:[],ids=new Map(),duplicados=new Set();
 for(const p of jogadores){if(!identidade(p?.id))continue;const k=String(p.id);if(ids.has(k))duplicados.add(k);else ids.set(k,p);}
 const snapshot=t.selecoesV2?.selecoes?.[t.selecao],convocados=new Set((Array.isArray(snapshot?.convocados)?snapshot.convocados:[]).filter(p=>identidade(p?.id)).map(p=>String(p.id)));
 const atletas=[];
 for(const [id,p] of ids){
  if(duplicados.has(id)||p.nac!==t.selecao||p.aposentado)continue;
  const motivos=[];
  if(!texto(p.clubeNome))motivos.push('Sem clube');
  if(p.indisponivel)motivos.push('Indisponível');
  if(p.suspenso)motivos.push('Suspenso');
  if(p.lesao?.jogosRestantes>0)motivos.push('Lesionado');
  atletas.push({id,nome:texto(p.nome),nac:p.nac,posicao:texto(p.posicao),setor:setorJogador(p),clube:texto(p.clubeNome),idade:numero(p.idade),ovr:numero(p.ovr),forma:numero(p.forma),jogos:numero(p.jogos),nota:numero(p.nota),provisoria:p.nacOrigem==='provisoria',apto:Boolean(disponivelConvocacaoV2(p)),convocado:convocados.has(id),motivos,criterio:notaConvocacaoV2(p)});
 }
 atletas.sort((a,b)=>b.criterio-a.criterio||a.id.localeCompare(b.id));
 return {nac:t.selecao,ano:Number.isSafeInteger(snapshot?.ano)?snapshot.ano:null,atletas,aptos:atletas.filter(a=>a.apto).length,provisorios:atletas.filter(a=>a.provisoria).length,duplicados:duplicados.size};
}
export function filtrarPoolF12(atletas,{busca='',setor='',situacao='',idadeMax='',ordem='criterio'}={}){
 const q=String(busca).trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const normalizar=x=>String(x??'').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const max=idadeMax===''?null:Number(idadeMax);
 const linhas=atletas.filter(a=>(!q||normalizar(a.nome+' '+(a.clube??'')).includes(q))&&(!setor||a.setor===setor)&&(!situacao||situacao==='apto'&&a.apto||situacao==='indisponivel'&&!a.apto||situacao==='convocado'&&a.convocado||situacao==='provisorio'&&a.provisoria)&&(max===null||Number.isFinite(max)&&a.idade!==null&&a.idade<=max));
 if(['ovr','forma','jogos','nota','idade'].includes(ordem))linhas.sort((a,b)=>a[ordem]===null?b[ordem]===null?a.id.localeCompare(b.id):1:b[ordem]===null?-1:(ordem==='idade'?a[ordem]-b[ordem]:b[ordem]-a[ordem])||a.id.localeCompare(b.id));
 return linhas;
}
