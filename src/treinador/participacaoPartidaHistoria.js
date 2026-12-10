import {overEmCampoHistoria,desgasteAdicionalHistoria} from './condicaoFisicaHistoria.js';
import {geradorTecnico} from './momentosTecnico.js';
import {podeAtuarNaVaga} from '../simulacao/escalacaoApta.js';

// Gestão automática conservadora: até três trocas, nas vagas de origem,
// somente com aptidão documentada. Sem substituir goleiro ou quem já entrou.
export function participacaoPartidaHistoria(jogo,titulares) {
 const duracao=jogo.prorrogacao?120:90;
 if(jogo.dinamicaHistoria)return {participantes:jogo.dinamicaHistoria.participantes,substituicoes:jogo.dinamicaHistoria.substituicoes.map(e=>({...e,lado:e.time===jogo.casa?'casa':'fora'})),duracao};
 const participantes=titulares.map(p=>({...p,inicio:1,fim:duracao,titular:true}));
 const substituicoes=[];
 if(!Array.isArray(jogo.finalizacoes))return {participantes,substituicoes,duracao};
 const usados=new Set(titulares.map(p=>p.id));
 const banco=(jogo.escalacao?.banco||[]).filter(p=>p?.id!=null&&!usados.has(String(p.id)))
  .map(p=>({...p,id:String(p.id)}));
 const rng=geradorTecnico(`banco-historia-v1|${jogo.partidaId}`);
 for(const base of [58,68,78]){
  const candidatos=participantes.filter(p=>p.titular&&p.fim===duracao&&p.vaga!=='GOL').flatMap(sai=>
   banco.filter(entra=>!usados.has(entra.id)&&entra.posicao!=='GOL'&&podeAtuarNaVaga(entra,sai.vaga))
    .map(entra=>({sai,entra,ganho:overEmCampoHistoria(entra)-overEmCampoHistoria(sai)+desgasteAdicionalHistoria(sai,base)/10})))
    .sort((a,b)=>b.ganho-a.ganho||a.entra.id.localeCompare(b.entra.id)||a.sai.id.localeCompare(b.sai.id));
  const troca=candidatos[0];if(!troca)break;
  const minuto=base+Math.floor(rng()*5);
  troca.sai.fim=minuto-1;
  const entra={...troca.entra,vaga:troca.sai.vaga,inicio:minuto,fim:duracao,titular:false};
  participantes.push(entra);usados.add(entra.id);
  substituicoes.push({tipo:'substituicao',time:jogo.escalacao.clube,lado:jogo.escalacao.clube===jogo.casa?'casa':'fora',minuto,
   sai:{id:troca.sai.id,nome:troca.sai.nome},entra:{id:entra.id,nome:entra.nome},
   descricao:`Entra ${entra.nome} · Sai ${troca.sai.nome}`});
 }
 return {participantes,substituicoes,duracao};
}
