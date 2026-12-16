import {resolverInscricaoF12} from './inscricaoSelecaoF12.js';
import {escalarOnzePosicionalTecnico} from './escalacaoPosicionalTecnico.js';
import {pesosAutoriaHistoria} from '../simulacao/atributosAutoriaHistoria.js';
import {atributosBolasParadasF46} from './atributosBolasParadasF46.js';
// Usa a convocação congelada da campanha, não o clube atual do atleta.
// Sem onze comprovável, mantém o caminho de placar agregado existente.
export function escalacaoSelecaoF12(t,campanha){
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe!=='selecao'||!t.selecao||campanha?.selecao!==t.clube||campanha.usuario!==t.clube||!Number.isSafeInteger(campanha.ano))return null;
 const inscricao=resolverInscricaoF12(t,campanha);
 const snapshot=t.selecoesV2?.selecoes?.[t.selecao];
 if(inscricao===null||inscricao===undefined&&(snapshot?.ano!==campanha.ano||!Array.isArray(snapshot.convocados)))return null;
 const lista=(inscricao??snapshot.convocados).filter(p=>p?.nac===t.selecao&&(Number.isSafeInteger(p.id)||typeof p.id==='string'&&p.id.trim()));
 const contagem=new Map();for(const p of lista){const id=String(p.id);contagem.set(id,(contagem.get(id)||0)+1);}
 const elenco=lista.filter(p=>contagem.get(String(p.id))===1);
 const onze=escalarOnzePosicionalTecnico(elenco,t.formacao,{emergencia:true});
 if(onze.vagasAbertas||onze.titulares.some(x=>!x.jogador))return null;
 const resumir=p=>({id:String(p.id),nome:p.nome||'Atleta sem nome',posicao:p.posicao||'—',ovr:Number.isFinite(p.ovr)?p.ovr:null,
  ...(Number.isFinite(p.ovrEfetivoHistoria)?{ovrEfetivoHistoria:p.ovrEfetivoHistoria}:{}),
  ...(p.improvisado?{improvisado:true,penalidadePosicionalHistoria:p.penalidadePosicionalHistoria}:{}),
  ...(p.secundaria?{secundaria:true}:{}),
  pesosAutoriaHistoria:pesosAutoriaHistoria(p),atributosF46:atributosBolasParadasF46(p)});
 return {versao:1,clube:t.clube,formacao:onze.formacao,titulares:onze.titulares.map(x=>({vaga:x.posicao,jogador:resumir(x.jogador)})),banco:onze.banco.map(resumir),vagasAbertas:0,emergenciaPosicionalHistoria:true};
}
