import {setorJogador} from '../simulacao/forcaEquipe.js';
// Consulta da convocação registrada, sem reescrever listas ou trocar nacionalidades.
export function diagnosticoSelecaoF12(c){
 const t=c?.tecnico;if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe!=='selecao'||!t.selecao)return null;
 const snapshot=t.selecoesV2?.selecoes?.[t.selecao];if(!Array.isArray(snapshot?.convocados))return null;
 const mundo=new Map((c.mundo?.jogadores||[]).filter(j=>j?.id!=null).map(j=>[String(j.id),j]));
 const vistos=new Set(),contagem={GOL:0,DEF:0,MEI:0,ATA:0},alertas=[];
 for(const p of snapshot.convocados){
  if(p?.id==null){alertas.push({id:null,tipo:'sem-identidade'});continue;}
  const id=String(p.id);if(vistos.has(id)){alertas.push({id,tipo:'duplicado'});continue;}vistos.add(id);
  const j=mundo.get(id),setor=setorJogador(p);
  if(Object.hasOwn(contagem,setor))contagem[setor]++;
  if(!j)alertas.push({id,tipo:'cadastro-ausente'});
  else if(j.nac!==t.selecao||p.nac!==t.selecao)alertas.push({id,tipo:'nacionalidade-divergente'});
  else if(j.aposentado||j.indisponivel||j.suspenso||j.lesao?.jogosRestantes>0)alertas.push({id,tipo:'indisponibilidade-atual'});
  if(j?.nacOrigem==='provisoria')alertas.push({id,tipo:'nacionalidade-provisoria'});
 }
 return {versao:1,nac:t.selecao,ano:Number.isInteger(snapshot.ano)?snapshot.ano:null,total:vistos.size,contagem,alertas,
  acimaLimite:vistos.size>26,goleirosInsuficientes:contagem.GOL<3};
}
