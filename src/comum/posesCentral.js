import {CALIBRACAO_CENTRAL} from './calibracaoCentral.js';
import {marcasCentral} from './marcasCentral.js';
import {normalizarAparencia} from './aparenciaCinematica.js';
import {grauGrisalho} from './cabeloCinematico.js';
import {calibrarPersonalizacaoCentral,permitePersonalizacaoCentral} from './personalizacaoCentral.js';

export const POSES_CENTRAL=Object.freeze([
 'bracos-cruzados','maos-na-cintura','sorriso','pensativo','punho-no-peito','decepcao',
 'munhequeira','bola','capitao','sobre-o-ombro','treinamento','contrato'
].map(p=>'central-'+p));

// Eventos chegam tipados, nunca inferidos do texto exibido.
const POR_EVENTO=Object.freeze({
 contrato:'central-contrato',preJogo:'central-munhequeira',capitania:'central-capitao',
 destaque:'central-bola',conquista:'central-punho-no-peito',derrota:'central-decepcao',
 moralAlta:'central-sorriso',moralBaixa:'central-decepcao',apresentacao:'central-sobre-o-ombro',
 recuperacao:'central-treinamento',partida:'central-maos-na-cintura',
 aguardando:'central-maos-na-cintura',evolucao:'central-punho-no-peito',retrocesso:'central-decepcao'
});
// IDs de EVENTOS em rapido.js. Não considera a oferta de capitania como aceita.
const CONTRATOS=new Set(['propostas','renovacao','fimContrato','clausula','livre','emprestimo','forcarSaida','traicao','voltarCasa','fortuna','impasse','janela-h8']);
export function eventoRealCentral({eventoId,eventoAberto=false,moral,capitaoClube,clubeAtual,desafioResultado,desafioRevelado=false,simulando=false}={}){
 if(eventoAberto){
  if(CONTRATOS.has(eventoId))return 'contrato';
  if(eventoId==='lesaoPre')return 'recuperacao';
  if(eventoId==='classico')return 'preJogo';
  if(eventoId==='golDePlaca')return 'destaque';
 }
 // O visual não deve revelar o resultado antes da animação oficial.
 if(!eventoAberto&&desafioResultado){
  if(!desafioRevelado||!Number.isFinite(desafioResultado.d))return 'aguardando';
  return desafioResultado.d>0?'evolucao':desafioResultado.d<0?'retrocesso':'aguardando';
 }
 if(!eventoAberto&&simulando)return 'aguardando';
 if(Number.isFinite(moral)&&moral<38)return 'moralBaixa';
 if(clubeAtual&&capitaoClube===clubeAtual)return 'capitania';
 if(Number.isFinite(moral)&&moral>=78)return 'moralAlta';
 return undefined;
}
export function poseContextualCentral({perfil=false,encerrando=false,treino=false,pendente=false,pendencias=0,evento}={}){
 if(perfil||encerrando)return null;
 if(['contrato','recuperacao','preJogo','destaque'].includes(evento))return POR_EVENTO[evento];
 if(pendente||pendencias>0)return 'central-pensativo';
 if(treino)return 'central-treinamento';
 return Object.hasOwn(POR_EVENTO,evento)?POR_EVENTO[evento]:'central-bracos-cruzados';
}
export function selecionarPoseCentral(arquivos,{aparencia,idade,pose}={}){
 const visual=normalizarAparencia(aparencia);
 if(!POSES_CENTRAL.includes(pose))return null;
 const cal=CALIBRACAO_CENTRAL[visual.modelo]?.[pose];
 if(!cal?.permitida)return null;
 const regiao=calibrarPersonalizacaoCentral(visual.modelo,pose,cal);
 if(!permitePersonalizacaoCentral(visual,idade,regiao))return null;
 const imagem=arquivos?.[visual.modelo]?.[pose];
 if(typeof imagem!=='string'||!imagem)return null;
 return {modelo:visual.modelo,pose,imagem,visual,grau:grauGrisalho(idade),regiao,calibracao:{...cal,...marcasCentral(visual.modelo,pose),modelo:visual.modelo}};
}
export function catalogarPosesCentral(glob){
 const resultado={};
 for(const [caminho,url] of Object.entries(glob||{})){
  const match=caminho.match(/\/central-identidades\/(modelo-(?:0[1-9]|10))\/(central-[a-z-]+)\.webp$/);
  if(match&&POSES_CENTRAL.includes(match[2])&&typeof url==='string') (resultado[match[1]]??={})[match[2]]=url;
 }
 return resultado;
}
