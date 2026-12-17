import {perfilAtletaHistoria} from '../simulacao/perfilAtletaHistoria.js';
import {indisponibilidadeMedicaHistoria} from './departamentoMedicoHistoria.js';
import {elencoPainelTecnico} from './painelTecnico.js';
import {normalizarPosicao} from '../simulacao/profundidadeElenco.js';
const pesos={penaltis:{finalizacao:.6,compostura:.4},faltas:{finalizacao:.35,passe:.35,compostura:.3},escanteios:{cruzamento:.55,passe:.3,visao:.15}};
// Índices de design baseados nos atributos disponíveis; não são atributos
// específicos de bola parada, taxas de conversão nem ordem efetiva de jogo.
export function recomendarCobradoresF7(c){
 const t=c?.tecnico||{},g=t.gestao;
 const vazio={estimativa:true,amostra:0,penaltis:[],faltas:[],escanteios:[]};
 if(t.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!t.clube||t.demitido||t.desempregado||g?.clube!==t.clube||g.ano!==t.ano)return vazio;
 const lesoes=indisponibilidadeMedicaHistoria(t),vistos=new Set(),lista=[];
 for(const p of elencoPainelTecnico(c)){
  const chave=p.mundoId??p.id;
  if(chave==null||vistos.has(String(chave))||p.clubeNome!==t.clube||p.aposentado||p.indisponivel||p.suspenso||p.lesao?.jogosRestantes>0||lesoes.has(String(chave))||normalizarPosicao(p.posicao)==='GOL')continue;
  const perfil=perfilAtletaHistoria(p);if(!perfil)continue;
  vistos.add(String(chave));lista.push({id:String(chave),nome:p.nome||'Atleta',posicao:perfil.posicao,atributos:perfil.atributosEscala20});
 }
 const r={...vazio,amostra:lista.length};
 for(const [tipo,campos] of Object.entries(pesos)){
  r[tipo]=lista.filter(p=>Object.keys(campos).every(k=>Number.isFinite(p.atributos[k]))).map(p=>({id:p.id,nome:p.nome,posicao:p.posicao,indice:Math.round(Object.entries(campos).reduce((s,[k,w])=>s+p.atributos[k]*w,0)*10)/10})).sort((a,b)=>b.indice-a.indice||a.id.localeCompare(b.id)).slice(0,3);
 }
 return r;
}
