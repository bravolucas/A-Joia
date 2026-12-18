import {progressoDesenvolvimentoF2} from '../simulacao/desenvolvimentoAtletaHistoria.js';
import {capacidadeHistoria} from '../simulacao/perfilAtletaHistoria.js';
import {creditoAplicadoValidoF2,atletaBaseCreditoF2} from '../simulacao/creditoPermanenteF2.js';
const habilitado=t=>t?.modalidade==='historia'&&t.motorTecnicoVersao===2&&t.tipoEquipe!=='selecao'&&!!t.clube&&!t.demitido&&!t.desempregado&&Number.isInteger(t.ano);
const id=p=>String(p.id);
const elegivel=(p,t)=>p&&p.id!=null&&p.clubeNome===t.clube&&!p.aposentado&&!p.voce&&!p.emprestimo&&!p.chegadaIntermediariaHistoria&&Number.isFinite(p.idade)&&capacidadeHistoria(p)?.potencial!=null;
function estado(t){
 const x=t?.saldoMensalF2;
 return x?.versao===1&&x.clube===t.clube&&x.ano===t.ano&&Number.isInteger(x.mesAberto)&&Array.isArray(x.idsAbertos)&&Array.isArray(x.mesesFechados)&&Array.isArray(x.atletas)?x:null;
}
const baseAtleta=p=>({id:id(p),idade:p.idade+1,posicao:p.posicao,ovr:capacidadeHistoria(p).atual,potencial:capacidadeHistoria(p).potencial,picoIdade:p.picoIdade??null});
const mesmaBase=(a,b)=>['idade','posicao','ovr','potencial','picoIdade'].every(k=>a[k]===b[k]);
// Livro-sombra: apenas créditos fracionários de meses encerrados com fichas.
// Não escreve no cadastro do atleta, nem é consumido na evolução anual ainda.
export function registrarSaldoMensalF2(c,t,j){
 const antes=c?.tecnico,a=t?.acompanhamentoMensalF2,ant=antes?.acompanhamentoMensalF2;
 if(!habilitado(antes)||!habilitado(t)||antes.clube!==t.clube||antes.ano!==t.ano||
   j?.ano!==t.ano||j.escalacao?.clube!==t.clube||!Number.isFinite(j.data)||j.data< -12||j.data>=14||
   j.agregado||j.finalPendente||j.wo||!j.partidaId||a?.clube!==t.clube||a.ano!==t.ano||
   !a.partidas?.includes(j.partidaId)||(ant?.clube===t.clube&&ant.ano===t.ano&&ant.partidas?.includes(j.partidaId)))return t;
 const mes=Math.floor(j.data),velho=estado(antes);
 if(velho&&mes<=velho.mesAberto)return t;
 const elenco=(c.mundo?.jogadores||[]).filter(p=>elegivel(p,t));
 const ids=[...new Set(elenco.map(id))].sort();
 if(ids.length>60)return t; // limite de armazenamento; não truncar arbitrariamente.
 const abrir={versao:1,clube:t.clube,ano:t.ano,mesAberto:mes,idsAbertos:ids,mesesFechados:[],atletas:[]};
 if(!velho)return {...t,saldoMensalF2:abrir};
 const anteriores=new Set(velho.idsAbertos),atuais=new Set(ids),m=a.meses?.[velho.mesAberto];
 const mesesFechados=[...velho.mesesFechados],registros=new Map(velho.atletas.filter(x=>atuais.has(x.id)).map(x=>[x.id,x]));
 // Não imputar meses ausentes. Só fechar a janela efetivamente acompanhada.
 if(mesesFechados.length<12&&m&&Number.isInteger(m.jogos)&&m.jogos>=2&&Number.isInteger(m.observados)&&m.observados>=2&&m.observados<=m.jogos&&m.observados/m.jogos>=.5&&Number.isInteger(m.minutosPossiveis)&&m.minutosPossiveis>0&&m.minutosPossiveis<=120*m.observados){
  const q=c.mundo?.academiasV2?.[t.clube]?.estrutura,estrutura=Number.isFinite(q)?Math.max(0,Math.min(100,q)):55;
  const treino=t.gestao?.clube===t.clube&&t.gestao.cadastroUnificado&&t.gestao.comissao?.some(x=>x.id==='preparador'&&x.ano===t.ano)?1:0;
  mesesFechados.push(velho.mesAberto);
  for(const p of elenco){
   const chave=id(p);if(!anteriores.has(chave))continue;
   const credito=creditoAplicadoValidoF2(p,{ano:t.ano,temporada:(c.mundo.temporada||0)+1});
   if(p.creditoMensalAplicadoF2&&!credito)continue;
   const inicial=atletaBaseCreditoF2(p,credito),b=baseAtleta(inicial),prev=registros.get(chave);
   // Sem a série original, não reiniciar crédito de um atleta que já evoluiu.
   if(credito&&!prev)continue;
   if(prev&&(!prev.base||!Array.isArray(prev.utilizacoes)||prev.utilizacoes.length>=12||!mesmaBase(prev.base,b))){registros.delete(chave);continue;}
   const minutos=Object.hasOwn(m.minutos||{},chave)?m.minutos[chave]:0;
   if(!Number.isInteger(minutos)||minutos<0||minutos>m.minutosPossiveis)continue;
   const uso=minutos/m.minutosPossiveis,utilizacoes=[...(prev?.utilizacoes||[]),uso];
   const contexto=prev?.contexto||{estrutura,treino};
   const serie=[...utilizacoes,...Array(12-utilizacoes.length).fill(.5)];
   const resultado=progressoDesenvolvimentoF2({...inicial,...b},{...contexto,meses:utilizacoes.length,utilizacoesMensais:serie});
   if(resultado&&Number.isFinite(resultado.ganho))registros.set(chave,{id:chave,base:b,contexto,utilizacoes,ganho:resultado.ganho});
  }
 }
 return {...t,saldoMensalF2:{...abrir,mesesFechados,atletas:[...registros.values()].sort((a,b)=>a.id.localeCompare(b.id))}};
}
export function consultarSaldoMensalF2(t,p,temporada=null){
 if(!habilitado(t)||!p||p.clubeNome!==t.clube||p.emprestimo||p.chegadaIntermediariaHistoria)return null;
 const x=estado(t),r=x?.atletas.find(a=>a.id===String(p.mundoId??p.id));
 const canonico={...p,id:p.mundoId??p.id};
 const credito=temporada===null?null:creditoAplicadoValidoF2(canonico,{ano:t.ano,temporada});
 if(!r||!r.base||!Array.isArray(r.utilizacoes)||!elegivel(canonico,t)||!mesmaBase(r.base,baseAtleta(atletaBaseCreditoF2(canonico,credito))))return null;
 return {meses:r.utilizacoes.length,ganho:r.ganho,inteiros:Math.floor(r.ganho),ovrInicial:r.base.ovr,...(credito?{aplicado:credito.aplicado}:{})};
}
