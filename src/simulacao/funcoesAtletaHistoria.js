// F1-C: comparação informativa por função; não altera escalação ou placares.
import {atributosExpandidosHistoria} from './atributosExpandidosHistoria.js';
import {perfilAtletaHistoria} from './perfilAtletaHistoria.js';
import {perdaPosicionalHistoria} from '../treinador/improvisacaoHistoria.js';
import {normalizarPosicao} from './profundidadeElenco.js';
const congelar=(nome,posicoes,pesos,funcao=null)=>Object.freeze({nome,posicoes:Object.freeze(posicoes),pesos:Object.freeze(pesos),funcao});
export const FUNCOES_HISTORIA=Object.freeze({
 goleiro:congelar('Goleiro tradicional',['GOL'],{reflexos:4,encaixe:4,umContraUm:3,posicionamento:3,concentracao:2,comandoArea:2}),
 goleiroApoio:congelar('Goleiro de apoio',['GOL'],{reflexos:3,encaixe:3,saidasGol:4,reposicaoPe:4,decisao:3,passe:2}),
 lateral:congelar('Lateral de amplitude',['LD','LE'],{cruzamento:4,velocidade:3,resistencia:3,desarme:3,marcacao:2,decisao:2},'amplitude'),
 zagueiro:congelar('Zagueiro defensivo',['ZAG'],{desarme:4,marcacao:4,posicionamento:4,cabecamento:3,forca:2,concentracao:3}),
 zagueiroConstrutor:congelar('Zagueiro construtor',['ZAG'],{passe:4,primeiroToque:3,desarme:3,marcacao:3,visao:3,compostura:3}),
 volante:congelar('Volante de proteção',['VOL','MC'],{desarme:4,posicionamento:4,marcacao:3,antecipacao:3,trabalhoEquipe:2,resistencia:2}),
 armador:congelar('Armador',['MC','MEI','VOL'],{passe:4,visao:4,decisao:3,tecnica:3,criatividade:3,primeiroToque:2}),
 ponta:congelar('Ponta de amplitude',['PD','PE'],{cruzamento:4,drible:4,velocidade:3,aceleracao:3,movimentoSemBola:2,decisao:2},'amplitude'),
 pontaInvertido:congelar('Ponta invertido',['PD','PE'],{drible:4,finalizacao:4,aceleracao:3,tecnica:3,movimentoSemBola:3,compostura:2},'cortar-dentro'),
 atacante:congelar('Finalizador',['ATA'],{finalizacao:4,movimentoSemBola:4,compostura:3,antecipacao:3,aceleracao:2,primeiroToque:2}),
 atacanteApoio:congelar('Atacante de apoio',['ATA','MEI'],{passe:3,primeiroToque:4,forca:3,visao:3,trabalhoEquipe:3,finalizacao:2})
});
export function avaliarFuncaoHistoria(p,funcaoId,vaga){
 const funcao=FUNCOES_HISTORIA[funcaoId],posicao=normalizarPosicao(vaga);
 if(!funcao?.posicoes.includes(posicao))return null;
 const perfil=perfilAtletaHistoria(p);
 if(!perfil)return null;
 // Goleiros e jogadores de linha possuem conjuntos diferentes.
 if((perfil.posicao==='GOL')!==(posicao==='GOL'))return null;
 const {atributos}=atributosExpandidosHistoria(p,perfil);
 let soma=0,total=0;const principais=[];
 for(const [k,peso] of Object.entries(funcao.pesos)){
  if(!Number.isFinite(atributos[k]))return null;
  soma+=atributos[k]*peso;total+=peso;principais.push({atributo:k,valor:atributos[k],peso});
 }
 const perda=perdaPosicionalHistoria(p,posicao,funcao.funcao);
 const tecnico=soma/total,nota=Math.round(tecnico/20*100*(1-perda));
 return {funcao:funcaoId,posicao,nota,tecnico:Math.round(tecnico*10)/10,penalidade:perda,principais,origem:'projecao-simulada'};
}
export function compararFuncaoHistoria(a,b,funcao,vaga){
 const primeiro=avaliarFuncaoHistoria(a,funcao,vaga),segundo=avaliarFuncaoHistoria(b,funcao,vaga);
 if(!primeiro||!segundo)return null;
 return {primeiro,segundo,diferenca:primeiro.nota-segundo.nota};
}
