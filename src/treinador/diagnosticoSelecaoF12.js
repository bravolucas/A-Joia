import {setorJogador} from '../simulacao/forcaEquipe.js';
import {notaConvocacaoV2,disponivelConvocacaoV2} from './selecoesDinamicasV2.js';
// Consulta da convocação registrada, sem reescrever listas ou trocar nacionalidades.
export function diagnosticoSelecaoF12(c){
 const t=c?.tecnico;if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe!=='selecao'||!t.selecao)return null;
 const snapshot=t.selecoesV2?.selecoes?.[t.selecao];if(!Array.isArray(snapshot?.convocados))return null;
 const mundo=new Map((c.mundo?.jogadores||[]).filter(j=>j?.id!=null).map(j=>[String(j.id),j]));
 const vistos=new Set(),contagem={GOL:0,DEF:0,MEI:0,ATA:0},aptos={GOL:0,DEF:0,MEI:0,ATA:0},alertas=[];
 for(const p of snapshot.convocados){
  if(p?.id==null){alertas.push({id:null,tipo:'sem-identidade'});continue;}
  const id=String(p.id);if(vistos.has(id)){alertas.push({id,tipo:'duplicado'});continue;}vistos.add(id);
  const j=mundo.get(id),setor=setorJogador(p);
  if(Object.hasOwn(contagem,setor))contagem[setor]++;
  if(!j)alertas.push({id,tipo:'cadastro-ausente'});
  else if(j.nac!==t.selecao||p.nac!==t.selecao)alertas.push({id,tipo:'nacionalidade-divergente'});
  else if(j.aposentado||j.indisponivel||j.suspenso||j.lesao?.jogosRestantes>0)alertas.push({id,tipo:'indisponibilidade-atual'});
  if(j&&j.nac===t.selecao&&p.nac===t.selecao&&disponivelConvocacaoV2(j)){const atual=setorJogador(j);if(Object.hasOwn(aptos,atual))aptos[atual]++;}
  if(j?.nacOrigem==='provisoria')alertas.push({id,tipo:'nacionalidade-provisoria'});
 }
 // F12.3: sugestão de reposição para quem está indisponível agora, mesmo setor,
 // mesma nacionalidade e mesmo critério da convocação. Não reescreve a lista.
 const usados=new Set(vistos),reposicoes=[];
 const candidatos=[...mundo.values()].filter(j=>j.nac===t.selecao&&disponivelConvocacaoV2(j)&&!vistos.has(String(j.id))).sort((a,b)=>notaConvocacaoV2(b)-notaConvocacaoV2(a)||String(a.id).localeCompare(String(b.id)));
 for(const a of alertas.filter(a=>a.tipo==='indisponibilidade-atual')){
  const sai=mundo.get(a.id),setor=setorJogador(sai);
  const entra=candidatos.find(j=>setorJogador(j)===setor&&!usados.has(String(j.id)));
  if(entra)usados.add(String(entra.id));
  reposicoes.push({sai:{id:a.id,nome:sai?.nome??null,posicao:sai?.posicao??null},entra:entra?{id:entra.id,nome:entra.nome,posicao:entra.posicao,ovr:entra.ovr,clubeNome:entra.clubeNome}:null,setor});
 }
 return {versao:1,nac:t.selecao,ano:Number.isInteger(snapshot.ano)?snapshot.ano:null,total:vistos.size,contagem,alertas,reposicoes,
  aptos,totalAptos:Object.values(aptos).reduce((a,b)=>a+b,0),goleirosAptosInsuficientes:aptos.GOL<3,
  acimaLimite:vistos.size>26,goleirosInsuficientes:contagem.GOL<3};
}
